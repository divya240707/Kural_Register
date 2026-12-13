const $ = id => document.getElementById(id);
const T = {
  ta: {speak:"பேசுங்கள்",listening:"கேட்கிறேன்…",save:"சேமி",retry:"மீண்டும்",register:"பதிவேடு",online:"இணையம் உள்ளது",offline:"இணையம் இல்லை",waiting:"ஏற்றுமதிக்காக காத்திருக்கிறது",synced:"ஏற்றுமதி ஆனது",export:"CSV ஆக ஏற்றுமதி செய்",needNet:"குரலுக்கு இணையம் தேவை. தட்டச்சு செய்யவும்",sample:"மாதிரி வாக்கியம்",send:"அனுப்பு",name:"குழந்தை",age:"வயது (மாதம்)",weight:"எடை (கிலோ)",height:"உயரம் (செ.மீ)",saved:"சேமிக்கப்பட்டது",why:"எப்படி முடிவு செய்யப்பட்டது",sex:"பாலினம்",boy:"ஆண்",girl:"பெண்",muac:"கை சுற்றளவு (செ.மீ)",oedema:"இரு கால் வீக்கம்",yes:"ஆம்",no:"இல்லை",wfa:"வயதுக்கு ஏற்ற எடை",lhfa:"வயதுக்கு ஏற்ற உயரம்",wfh:"உயரத்திற்கு ஏற்ற எடை",askMuac:"கை சுற்றளவு எவ்வளவு? எண் அல்லது டேப்பின் நிறம் (சிவப்பு, மஞ்சள், பச்சை) சொல்லுங்கள். வேண்டாம் என்றால் தவிர் என்று சொல்லுங்கள்",askOedema:"இரண்டு கால்களிலும் வீக்கம் இருக்கிறதா? ஆம் அல்லது இல்லை",sam_severe:"கடுமையான ஊட்டச்சத்து குறைபாடு இருக்கலாம். மேற்பார்வையாளருக்குத் தெரிவித்து, சுகாதார நிலையத்திற்கு அனுப்பவும்",sam_moderate:"மிதமான ஊட்டச்சத்து குறைபாடு இருக்கலாம். மேற்பார்வையாளருக்குத் தெரிவிக்கவும்",screening:"இது உதவிக் கருவி மட்டுமே. சுகாதார பணியாளர் முடிவு செய்வார்",all:"குழந்தையின் பெயர், வயது, எடை, உயரத்தைச் சொல்லுங்கள்",nospeech:"இந்த உலாவியில் குரல் இல்லை. தட்டச்சு செய்யவும்.",type:"இங்கே தட்டச்சு செய்யவும்",months:"மாதம்",kilos:"கிலோ",cm:"சென்டிமீட்டர்",right:"சரியா?",missing:f=>({name:"குழந்தை பெயரை",age:"வயதை",weight:"எடையை",height:"உயரத்தை",sex:"பாலினத்தை"})[f]+" மீண்டும் சொல்லுங்கள்",mean:(a,b)=>`${a} ஆ, ${b} ஆ? அப்படியே வைக்க ${a} என மீண்டும் சொல்லுங்கள்`,check:v=>`${v} வழக்கத்திற்கு மாறாக உள்ளது. அப்படியே வைக்க ${v} என மீண்டும் சொல்லுங்கள், அல்லது சரியான மதிப்பைச் சொல்லுங்கள்`,again:f=>({weight:"எடையை",height:"உயரத்தை"})[f]+" மீண்டும் சொல்லுங்கள்"},
  en: {speak:"Speak",listening:"Listening…",save:"Save",retry:"Retry",register:"Register",online:"Online",offline:"Offline",waiting:"waiting to export",synced:"exported",export:"Export CSV",needNet:"Voice needs internet. Please type.",sample:"Try a sample sentence",send:"Send",name:"Child",age:"Age (months)",weight:"Weight (kg)",height:"Height (cm)",saved:"Saved",why:"How the app decided",sex:"Sex",boy:"Boy",girl:"Girl",muac:"Arm (MUAC, cm)",oedema:"Swelling, both feet",yes:"Yes",no:"No",wfa:"Weight for age",lhfa:"Height for age",wfh:"Weight for height",askMuac:"Arm measurement? Say a number, or the tape colour: red, yellow or green. Say skip to skip.",askOedema:"Is there swelling in both feet? Yes or no.",sam_severe:"Possible severe malnutrition. Tell your supervisor and refer to the health facility",sam_moderate:"Possible moderate malnutrition. Tell your supervisor",screening:"Screening help only. A health worker decides.",all:"Please say the child's name, age, weight and height",nospeech:"Voice is not available in this browser. Type instead.",type:"Type here",months:"months",kilos:"kilos",cm:"centimetres",right:"Correct?",missing:f=>`Please say the ${f} again`,mean:(a,b)=>`Did you mean ${a} or ${b}? Say ${a} again to keep it.`,check:v=>`${v} looks unusual. Say ${v} again to keep it, or say the right value.`,again:f=>`Please say the ${f} again`}
};
const SAMPLES = {
  ta: ["Arun, 14 மாதம், 8.2 கிலோ, 71 சென்டிமீட்டர்", "Arun, 14 மாதம், 18.2 கிலோ, 71 சென்டிமீட்டர்"],
  en: ["Arun, fourteen months, eight point two kilos, seventy one centimetres", "Arun, fourteen months, eighteen point two kilos, seventy one centimetres"]
};
const YES = /\b(yes|yeah|ok|okay|correct|save|aamaa|aama)\b|ஆமா|ஆம்|சரி|சேமி/i;
const KEEP = /\b(keep|same|as is)\b|அப்படியே|அதே/i;
const SKIP = /\b(skip|none|later)\b|தவிர்|வேண்டாம்/i;
const NO = /\b(no|nope|illai|wrong)\b|இல்லை|வேண்டாம்/i;
const SEED = [["Meena",8,7.4,68],["Karthik",22,10.6,81],["Divya",35,12.9,92],["Sanjay",5,6.8,63],["Lakshmi",48,15.1,101]]
  .map(([name,age,weight,height],i) => ({id:i+1,name,age,weight,height,date:"2026-11-24",synced:true}));

let lang = "ta", online = true, pending = null, awaiting = null, asking = null, sampleIdx = 0;
let correcting = false;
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
  $("list").innerHTML = entries.map(e => `<li><b>${esc(e.name)}${e.flagged && e.flagged.length ? " ⚠" : ""}${e.sam === "severe" ? " (SAM?)" : e.sam === "moderate" ? " (MAM?)" : ""}</b><em class="tag ${e.synced ? "done" : ""}">${t(e.synced ? "synced" : "waiting")}</em><span>${e.age} · ${e.weight} · ${e.height}</span><span>${e.date}<button class="del" data-id="${e.id}" aria-label="Delete">✕</button></span></li>`).join("");
  const retry = $("retry"), save = $("save");
  if (save) save.onclick = saveEntry;
  if (retry) retry.onclick = () => { pending = null; awaiting = null; asking = null; render(); };
}

const FIELDS = ["name", "age", "weight", "height"];
const CORRECTION_FIELDS = {
  "name": "name",
  "பெயர்": "name",
  "age": "age",
  "வயது": "age",
  "weight": "weight",
  "எடை": "weight",
  "height": "height",
  "உயரம்": "height",
  "sex": "sex",
  "பாலினம்": "sex",
  "muac": "muac",
  "oedema": "oedema"
};
function correctionField(text) {
  const value = text.toLowerCase().trim();

  for (const [word, field] of Object.entries(CORRECTION_FIELDS)) {
    if (value.includes(word.toLowerCase())) return field;
  }

  return null;
}
const needed = () => typeof WHO === "undefined" ? FIELDS : [...FIELDS, "sex"];
const missingFields = () => needed().filter(f => pending[f] === null || pending[f] === undefined || pending[f] === "");
const nextExtra = () => pending.muac === undefined ? "muac" : pending.oedema === undefined ? "oedema" : null;
const reask = f =>
  f === "muac" ? t("askMuac") :
  f === "oedema" ? t("askOedema") :
  f === "sex" ? (lang === "ta" ? "பாலினம் ஆணா அல்லது பெண்ணா?" : "Is the child a boy or a girl?") :
  t("missing")(f);
const show = (k, v) => k === "sex" ? t(v === "M" ? "boy" : "girl") : v === null || v === undefined ? "—" : esc(v);
const numbersIn = s => (s.match(/\d+(?:\.\d+)?/g) || []).map(Number);

const issuesOf = () => check(pending).filter(i => !(pending.confirmed || []).includes(`${i.field}:${i.value}`));
const promptFor = a => a.guess === null ? t("check")(a.value) : t("mean")(a.value, a.guess);

function cardHtml() {
  const missing = missingFields();
  const bad = new Set(missing.length ? missing : issuesOf().map(i => i.field));
  const row = (k, v) => `<dt>${t(k)}</dt><dd class="${bad.has(k) ? "bad" : ""}">${show(k, v)}</dd>`;
  const save = bad.size || nextExtra() ? "" : `<button id="save" class="pill">${t("save")}</button>`;
  const rows = needed().map(f => row(f, pending[f])).join("") + (pending.muac === undefined ? "" : row("muac", pending.muac) ) + (pending.oedema === undefined ? "" : `<dt>${t("oedema")}</dt><dd>${t(pending.oedema ? "yes" : "no")}</dd>`);
  return `<div class="entry"><dl>${rows}</dl>${missing.length ? "" : resultHtml() + whyHtml()}<div class="actions">${save}<button id="retry" class="pill">${t("retry")}</button></div></div>`;
}

function whyHtml() {
  const { a, sam } = evaluate(pending);
  const z = a ? Object.keys(a.z).map(k => `<li>${t(k)}: z = ${a.z[k] === null ? "n/a" : a.z[k].toFixed(2)}</li>`).join("") : "";
  const rule = sam.reasons.length ? `<li>Malnutrition rule triggered by: ${sam.reasons.join(", ")}</li>` : "";
  const notes = (pending.notes || []).map(n => `<li>${esc(n)}</li>`).join("");
  return `<details class="why"><summary>${t("why")}</summary><ul><li>Heard: ${esc(pending.heard || "")}</li>${z}${rule}${notes}</ul></details>`;
}

function resultHtml() {
  const { a, sam } = evaluate(pending);
  const levels = a ? `<ul class="levels">${Object.keys(a.levels).map(k => `<li class="${a.levels[k] === "normal" ? "ok" : a.levels[k] === "unknown" ? "" : "warn"}">${t(k)}: ${a.levels[k]}</li>`).join("")}</ul>` : "";
  const banner = sam.level === "none" ? "" : `<div class="sam ${sam.level}">${t("sam_" + sam.level)}<small>${t("screening")}</small></div>`;
  return levels + banner;
}

function readback() {
  const p = pending;
  const { sam } = evaluate(p);
  const warn = sam.level === "none" ? "" : ` ${t("sam_" + sam.level)}.`;
  return `${p.name}, ${p.age} ${t("months")}, ${p.weight} ${t("kilos")}, ${p.height} ${t("cm")}.${warn} ${t("right")}`;
}

function confirmEntry() {
  awaiting = null;
  asking = null;
  render();
  const missing = missingFields();
  if (missing.length) { asking = missing[0]; return say(t("missing")(asking)); }
  const issues = issuesOf();
  if (!issues.length) {
    const extra = nextExtra();
    if (extra) { asking = extra; return say(reask(extra)); }
    return say(readback());
  }
  const first = issues[0];
  awaiting = first;
  say(promptFor(first));
}

function saveEntry() {
  if (!pending || missingFields().length || issuesOf().length || nextExtra()) return;
  const { confirmed, notes, heard, tape, ...entry } = pending;
  entries.unshift({ ...entry, sam: evaluate(pending).sam.level, flagged: check(pending).map(i => i.field), id: Date.now(), date: new Date().toISOString().slice(0, 10), synced: false });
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
  if (pending && (nums.length < 3 || (!awaiting && !asking && NO.test(s)))) {
      if (!awaiting && !asking && NO.test(s)) {
      correcting = true;
      return say(lang === "ta"
    ? "எந்த விவரத்தை மாற்ற வேண்டும்? பெயர், வயது, எடை, உயரம், பாலினம், MUAC அல்லது வீக்கம் என்று சொல்லுங்கள்."
    : "Which detail should I change? Say name, age, weight, height, sex, MUAC or oedema.");
    }
        if (correcting) {
      const field = correctionField(s);

      if (field) {
        correcting = false;
        asking = field;
        return say(reask(field));
      }

      return say(lang === "ta"
        ? "எந்த விவரத்தை மாற்ற வேண்டும்? பெயர், வயது, எடை, உயரம், பாலினம், MUAC அல்லது வீக்கம் என்று சொல்லுங்கள்."
        : "Which detail should I change? Say name, age, weight, height, sex, MUAC or oedema.");
    }
    if (asking === "sex") { const v = sexFrom(s); if (v) { pending.sex = v; return confirmEntry(); } }
    if (asking === "muac") {
      if (SKIP.test(s)) { pending.muac = null; return confirmEntry(); }
      const m = muacFrom(s);
      if (m) { pending.muac = m.muac; pending.tape = m.tape; return confirmEntry(); }
    }
    if (asking === "oedema") {
      if (YES.test(s)) { pending.oedema = true; return confirmEntry(); }
      if (NO.test(s)) { pending.oedema = false; return confirmEntry(); }
    }
    if (awaiting) {
      const keep = KEEP.test(s) || (nums.length === 1 && nums[0] === awaiting.value) || (YES.test(s) && awaiting.guess === null);
      if (keep) { pending.confirmed = [...(pending.confirmed || []), `${awaiting.field}:${awaiting.value}`]; return confirmEntry(); }
      if (YES.test(s)) { pending[awaiting.field] = awaiting.guess; return confirmEntry(); }
      if (NO.test(s)) { pending[awaiting.field] = null; return confirmEntry(); }
      if (nums.length === 1) { pending[awaiting.field] = nums[0]; return confirmEntry(); }
    }
    if (asking === "name" && !nums.length) { pending.name = text.replace(/[.,]/g, "").trim().split(/\s+/).slice(0, 2).join(" "); return confirmEntry(); }
    if (asking && !["name", "sex", "oedema"].includes(asking) && nums.length === 1) { pending[asking] = nums[0]; return confirmEntry(); }
    const fix = s.match(/(weight|எடை|height|உயரம்|age|வயது)\D*(\d+(?:\.\d+)?)/);
    if (fix) {
      const field = /weight|எடை/.test(fix[1]) ? "weight" : /height|உயரம்/.test(fix[1]) ? "height" : "age";
      pending[field] = parseFloat(fix[2]);
      return confirmEntry();
    }
    if (!asking && !awaiting && YES.test(s)) return saveEntry();
    if (asking) return say(reask(asking));
    if (awaiting) return say(promptFor(awaiting));
  }
  correcting = false;
pending = parseEntry(text);
pending.heard = text;
confirmEntry();
}

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen() {
  if (!Recognition) return say(t("nospeech"));
  if (!online) return say(t("needNet"));
  const r = new Recognition();
  r.lang = locale();
  r.interimResults = false;
  r.onstart = () => { $("mic").classList.add("on"); $("status").textContent = t("listening"); };
  r.onresult = ev => handle(ev.results[0][0].transcript);
  r.onerror = ev => { $("status").textContent = ev.error === "network" ? t("needNet") : ev.error; };
  r.onend = () => $("mic").classList.remove("on");
  r.start();
}

$("mic").onclick = listen;
$("lang").onchange = ev => { lang = ev.target.value; render(); };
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
