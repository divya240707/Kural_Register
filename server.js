"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PORT = Number(process.env.PORT || 8080);
const TOKEN = process.env.KURAL_DEMO_TOKEN || "";
const enabled = TOKEN.length >= 24;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "data", "kural-demo.db");
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec("CREATE TABLE IF NOT EXISTS demo_entries (id TEXT PRIMARY KEY, age INTEGER NOT NULL, weight REAL NOT NULL, height REAL NOT NULL, screening TEXT NOT NULL, date TEXT NOT NULL)");
const upsert = db.prepare("INSERT INTO demo_entries VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET age=excluded.age,weight=excluded.weight,height=excluded.height,screening=excluded.screening,date=excluded.date");
const list = db.prepare("SELECT * FROM demo_entries ORDER BY date DESC, id DESC LIMIT 500");
const STATIC = new Set(["index.html","style.css","parser.js","growth.js","who-tables.js","app.js","offline.js","manifest.json","icon-192.png","icon-512.png","due.js","due-voice.js","sw.js","sync.js","supervisor.html"]);
const MIME = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".png":"image/png"};
const STATES = new Set(["severe","moderate","review","incomplete","none"]);
const fields = ["id","age","weight","height","screening","date","fictional"];
function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, {"Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer", "X-Frame-Options":"DENY"});
  res.end(Buffer.isBuffer(body) || typeof body === "string" ? body : JSON.stringify(body));
}
function authorized(req) {
  const b = Buffer.from(req.headers.authorization || "");
  const a = Buffer.from("Bearer " + TOKEN);
  return enabled && a.length === b.length && crypto.timingSafeEqual(a,b);
}
function valid(r) {
  return r && typeof r === "object" && !Array.isArray(r) &&
    Object.keys(r).length === fields.length && fields.every(k=>Object.hasOwn(r,k)) &&
    r.fictional === true && typeof r.id === "string" &&
    /^[a-f0-9-]{36}$/.test(r.id) &&
    Number.isInteger(r.age) && r.age>=0 && r.age<=60 &&
    Number.isFinite(r.weight) && r.weight>0 && r.weight<=50 &&
    Number.isFinite(r.height) && r.height>0 && r.height<=150 &&
    STATES.has(r.screening) && typeof r.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
    Number.isFinite(Date.parse(r.date)) && new Date(r.date).toISOString().slice(0,10) === r.date;
}
async function readBody(req) {
  let bytes = 0, chunks = [];
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 4096) throw new Error("Invalid body");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url,"http://localhost");
    const p = url.pathname;
    if (p==="/api/health" && req.method==="GET")
      return send(res,200,{ok:true,service:"kural-demo-v1",enabled});
    if (p.startsWith("/api/")) {
      if (!enabled) return send(res,503,{error:"Demo access is not configured"});
      if (!authorized(req)) return send(res,401,{error:"Access code required"});
      if (p==="/api/entries" && req.method==="GET")
        return send(res,200,{records:list.all()});
      if (p==="/api/entries" && req.method==="POST") {
        if (!(req.headers["content-type"]||"").startsWith("application/json")) return send(res,415,{error:"JSON required"});
        let r;
        try {r=await readBody(req);} catch {return send(res,400,{error:"Invalid demo record"});}
        if (!valid(r)) return send(res,400,{error:"Only validated fictional demo fields are accepted"});
        upsert.run(r.id,r.age,r.weight,r.height,r.screening,r.date);
        return send(res,200,{ok:true,id:r.id});
      }
      return send(res,404,{error:"Not found"});
    }
    if (req.method!=="GET") return send(res,405,"Method not allowed","text/plain");
    const file = p==="/" ? "index.html" : p==="/supervisor" ? "supervisor.html" : p.slice(1);
    if (!STATIC.has(file)) return send(res,404,"Not found","text/plain");
    try {return send(res,200,fs.readFileSync(path.join(__dirname,file)),MIME[path.extname(file)]);}
    catch {return send(res,404,"Not found","text/plain");}
  } catch {if(!res.headersSent) send(res,500,{error:"Server error"});else res.end();}
});
server.listen(PORT,"0.0.0.0",()=>console.log("Kural Register demo server listening on port "+PORT+(enabled?"":" (cloud upload disabled: configure KURAL_DEMO_TOKEN)")));
