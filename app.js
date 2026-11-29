const $ = id => document.getElementById(id);
const T = {
  ta: {speak:"பேசுங்கள்",listening:"கேட்கிறேன்…",save:"சேமி",retry:"மீண்டும்",register:"பதிவேடு",online:"இணையம் உள்ளது",offline:"இணையம் இல்லை",waiting:"ஒத்திசைவுக்காக காத்திருக்கிறது",synced:"ஒத்திசைந்தது",sample:"மாதிரி வாக்கியம்",send:"அனுப்பு",name:"குழந்தை",age:"வயது (மாதம்)",weight:"எடை (கிலோ)",height:"உயரம் (செ.மீ)",saved:"சேமிக்கப்பட்டது",all:"குழந்தையின் பெயர், வயது, எடை, உயரத்தைச் சொல்லுங்கள்",nospeech:"இந்த உலாவியில் குரல் இல்லை. தட்டச்சு செய்யவும்.",type:"இங்கே தட்டச்சு செய்யவும்",months:"மாதம்",kilos:"கிலோ",cm:"சென்டிமீட்டர்",right:"சரியா?",missing:f=>({name:"குழந்தை பெயரை",age:"வயதை",weight:"எடையை",height:"உயரத்தை"})[f]+" மீண்டும் சொல்லுங்கள்",mean:(a,b)=>`${a} ஆ, ${b} ஆ? அப்படியே வைக்க ${a} என மீண்டும் சொல்லுங்கள்`,check:v=>`${v} வழக்கத்திற்கு மாறாக உள்ளது. அப்படியே வைக்க ${v} என மீண்டும் சொல்லுங்கள், அல்லது சரியான மதிப்பைச் சொல்லுங்கள்`,again:f=>({weight:"எடையை",height:"உயரத்தை"})[f]+" மீண்டும் சொல்லுங்கள்"},
  en: {speak:"Speak",listening:"Listening…",save:"Save",retry:"Retry",register:"Register",online:"Online",offline:"Offline",waiting:"waiting to sync",synced:"synced",sample:"Try a sample sentence",send:"Send",name:"Child",age:"Age (months)",weight:"Weight (kg)",height:"Height (cm)",saved:"Saved",all:"Please say the child's name, age, weight and height",nospeech:"Voice is not available in this browser. Type instead.",type:"Type here",months:"months",kilos:"kilos",cm:"centimetres",right:"Correct?",missing:f=>`Please say the ${f} again`,mean:(a,b)=>`Did you mean ${a} or ${b}? Say ${a} again to keep it.`,check:v=>`${v} looks unusual. Say ${v} again to keep it, or say the right value.`,again:f=>`Please say the ${f} again`}
};
const SAMPLES = {
  ta: ["Arun, 14 மாதம், 8.2 கிலோ, 71 சென்டிமீட்டர்", "Arun, 14 மாதம், 18.2 கிலோ, 71 சென்டிமீட்டர்"],
  en: ["Arun, fourteen months, eight point two kilos, seventy one centimetres", "Arun, fourteen months, eighteen point two kilos, seventy one centimetres"]
};
const YES = /\b(yes|yeah|ok|okay|correct|save|aamaa|aama)\b|ஆமா|ஆம்|சரி|சேமி/i;
const KEEP = /\b(keep|same|as is)\b|அப்படியே|அதே/i;
const NO = /\b(no|nope|illai|wrong)\b|இல்லை|வேண்டாம்/i;
const SEED = [["Meena",8,7.4,68],["Karthik",22,10.6,81],["Divya",35,12.9,92],["Sanjay",5,6.8,63],["Lakshmi",48,15.1,101]]
  .map(([name,age,weight,height],i) => ({id:i+1,name,age,weight,height,date:"2026-11-24",synced:true}));

let lang = "ta", online = true, pending = null, awaiting = null, asking = null, sampleIdx = 0;
let entries = load();

function load() {
  try { return JSON.parse(localStorage.getItem("kural-entries")) || SEED; } catch { return SEED; }
}
function persist() {
  try { localStorage.setItem("kural-entries", JSON.stringify(entries)); } catch {}
}
const t = k => T[lang][k];
const locale = () => lang === "ta" ? "ta-IN" : "en-IN";
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);

function say(text) {
  $("status").textContent = text;
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = locale();
  speechSynthesis.speak(u);
}

function render() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  $("line").placeholder = t("type");
  $("net").textContent = online ? t("online") : t("offline");
  $("net").classList.toggle("off", !online);
  $("card").innerHTML = pending ? cardHtml() : "";
  $("list").innerHTML = entries.map(e => `<li><b>${esc(e.name)}${e.flagged && e.flagged.length ? " ⚠" : ""}</b><em class="tag ${e.synced ? "done" : ""}">${t(e.synced ? "synced" : "waiting")}</em><span>${e.age} · ${e.weight} · ${e.height}</span><span>${e.date}<button class="del" data-id="${e.id}" aria-label="Delete">✕</button></span></li>`).join("");
  const retry = $("retry"), save = $("save");
  if (save) save.onclick = saveEntry;
  if (retry) retry.onclick = () => { pending = null; awaiting = null; asking = null; render(); };
}

const FIELDS = ["name", "age", "weight", "height"];
const missingFields = () => FIELDS.filter(f => pending[f] === null || pending[f] === "");
const numbersIn = s => (s.match(/\d+(?:\.\d+)?/g) || []).map(Number);

const issuesOf = () => check(pending).filter(i => !(pending.confirmed || []).includes(`${i.field}:${i.value}`));
const promptFor = a => a.guess === null ? t("check")(a.value) : t("mean")(a.value, a.guess);

function cardHtml() {
  const missing = missingFields();
  const bad = new Set(missing.length ? missing : issuesOf().map(i => i.field));
  const row = (k, v) => `<dt>${t(k)}</dt><dd class="${bad.has(k) ? "bad" : ""}">${v === null ? "—" : esc(v)}</dd>`;
  const save = bad.size ? "" : `<button id="save" class="pill">${t("save")}</button>`;
  return `<div class="entry"><dl>${FIELDS.map(f => row(f, pending[f])).join("")}</dl><div class="actions">${save}<button id="retry" class="pill">${t("retry")}</button></div></div>`;
}

function readback() {
  const p = pending;
  return `${p.name}, ${p.age} ${t("months")}, ${p.weight} ${t("kilos")}, ${p.height} ${t("cm")}. ${t("right")}`;
}

function confirmEntry() {
  awaiting = null;
  asking = null;
  render();
  const missing = missingFields();
  if (missing.length) { asking = missing[0]; return say(t("missing")(asking)); }
  const issues = issuesOf();
  if (!issues.length) return say(readback());
  const first = issues[0];
  awaiting = first;
  say(promptFor(first));
}

function saveEntry() {
  if (!pending || missingFields().length || issuesOf().length) return;
  const { confirmed, ...entry } = pending;
  entries.unshift({ ...entry, flagged: check(pending).map(i => i.field), id: Date.now(), date: new Date().toISOString().slice(0, 10), synced: online });
  pending = null;
  awaiting = null;
  asking = null;
  persist();
  render();
  say(t("saved"));
}

function handle(text) {
  const s = toDigits(text);
  const nums = numbersIn(s);
  $("heard").textContent = `“${text}”`;
  if (pending && nums.length < 3) {
    if (awaiting) {
      const keep = KEEP.test(s) || (nums.length === 1 && nums[0] === awaiting.value) || (YES.test(s) && awaiting.guess === null);
      if (keep) { pending.confirmed = [...(pending.confirmed || []), `${awaiting.field}:${awaiting.value}`]; return confirmEntry(); }
      if (YES.test(s)) { pending[awaiting.field] = awaiting.guess; return confirmEntry(); }
      if (NO.test(s)) { pending[awaiting.field] = null; return confirmEntry(); }
      if (nums.length === 1) { pending[awaiting.field] = nums[0]; return confirmEntry(); }
    }
    if (asking === "name" && !nums.length) { pending.name = text.replace(/[.,]/g, "").trim().split(/\s+/).slice(0, 2).join(" "); return confirmEntry(); }
    if (asking && asking !== "name" && nums.length === 1) { pending[asking] = nums[0]; return confirmEntry(); }
    const fix = s.match(/(weight|எடை|height|உயரம்|age|வயது)\D*(\d+(?:\.\d+)?)/);
    if (fix) {
      const field = /weight|எடை/.test(fix[1]) ? "weight" : /height|உயரம்/.test(fix[1]) ? "height" : "age";
      pending[field] = parseFloat(fix[2]);
      return confirmEntry();
    }
    if (!asking && !awaiting && YES.test(s)) return saveEntry();
    if (NO.test(s)) { pending = null; awaiting = null; asking = null; return render(); }
    if (asking) return say(t("missing")(asking));
    if (awaiting) return say(promptFor(awaiting));
  }
  if (!nums.length) return say(t("all"));
  pending = parseEntry(text);
  confirmEntry();
}

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen() {
  if (!Recognition) return say(t("nospeech"));
  const r = new Recognition();
  r.lang = locale();
  r.interimResults = false;
  r.onstart = () => { $("mic").classList.add("on"); $("status").textContent = t("listening"); };
  r.onresult = ev => handle(ev.results[0][0].transcript);
  r.onerror = ev => { $("status").textContent = ev.error; };
  r.onend = () => $("mic").classList.remove("on");
  r.start();
}

$("mic").onclick = listen;
$("lang").onchange = ev => { lang = ev.target.value; render(); };
$("net").onclick = () => {
  online = !online;
  if (online) entries.forEach(e => e.synced = true);
  persist();
  render();
};
$("typed").onsubmit = ev => { ev.preventDefault(); const v = $("line").value.trim(); if (v) { $("line").value = ""; handle(v); } };
$("sample").onclick = () => { handle(SAMPLES[lang][sampleIdx++ % 2]); };
$("list").onclick = ev => {
  const button = ev.target.closest(".del");
  if (!button) return;
  entries = entries.filter(e => String(e.id) !== button.dataset.id);
  persist();
  render();
};
render();
