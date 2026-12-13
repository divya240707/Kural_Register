const $ = id => document.getElementById(id);
const T = {
  ta: {speak:"பேசுங்கள்",listening:"கேட்கிறேன்…",save:"சேமி",retry:"மீண்டும்",register:"பதிவேடு",online:"இணையம் உள்ளது",offline:"இணையம் இல்லை",waiting:"ஏற்றுமதிக்காக காத்திருக்கிறது",synced:"ஏற்றுமதி ஆனது",export:"CSV ஆக ஏற்றுமதி செய்",needNet:"குரலுக்கு இணையம் தேவை. தட்டச்சு செய்யவும்",sample:"மாதிரி வாக்கியம்",send:"அனுப்பு",name:"குழந்தை",age:"வயது (மாதம்)",weight:"எடை (கிலோ)",height:"உயரம் (செ.மீ)",saved:"சேமிக்கப்பட்டது",which:"எது தவறு? பெயர், வயது, எடை அல்லது உயரம் என்று சொல்லுங்கள். அல்லது ரத்து செய் என்று சொல்லுங்கள்",why:"எப்படி முடிவு செய்யப்பட்டது",sex:"பாலினம்",boy:"ஆண்",girl:"பெண்",muac:"கை சுற்றளவு (செ.மீ)",oedema:"இரு கால் வீக்கம்",yes:"ஆம்",no:"இல்லை",wfa:"வயதுக்கு ஏற்ற எடை",lhfa:"வயதுக்கு ஏற்ற உயரம்",wfh:"உயரத்திற்கு ஏற்ற எடை",askMuac:"கை சுற்றளவு எவ்வளவு? எண் அல்லது டேப்பின் நிறம் (சிவப்பு, மஞ்சள், பச்சை) சொல்லுங்கள். வேண்டாம் என்றால் தவிர் என்று சொல்லுங்கள்",askOedema:"இரண்டு கால்களிலும் வீக்கம் இருக்கிறதா? ஆம் அல்லது இல்லை",sam_severe:"கடுமையான ஊட்டச்சத்து குறைபாடு இருக்கலாம். மேற்பார்வையாளருக்குத் தெரிவித்து, சுகாதார நிலையத்திற்கு அனுப்பவும்",sam_moderate:"மிதமான ஊட்டச்சத்து குறைபாடு இருக்கலாம். மேற்பார்வையாளருக்குத் தெரிவிக்கவும்",screening:"இது உதவிக் கருவி மட்டுமே. சுகாதார பணியாளர் முடிவு செய்வார்",all:"குழந்தையின் பெயர், வயது, எடை, உயரத்தைச் சொல்லுங்கள்",nospeech:"இந்த உலாவியில் குரல் இல்லை. தட்டச்சு செய்யவும்.",type:"இங்கே தட்டச்சு செய்யவும்",months:"மாதம்",kilos:"கிலோ",cm:"சென்டிமீட்டர்",right:"சரியா?",missing:f=>({name:"குழந்தை பெயரை",age:"வயதை",weight:"எடையை",height:"உயரத்தை",sex:"பாலினத்தை"})[f]+" மீண்டும் சொல்லுங்கள்",mean:(a,b)=>`${a} ஆ, ${b} ஆ? அப்படியே வைக்க ${a} என மீண்டும் சொல்லுங்கள்`,check:v=>`${v} வழக்கத்திற்கு மாறாக உள்ளது. அப்படியே வைக்க ${v} என மீண்டும் சொல்லுங்கள், அல்லது சரியான மதிப்பைச் சொல்லுங்கள்`,again:f=>({weight:"எடையை",height:"உயரத்தை"})[f]+" மீண்டும் சொல்லுங்கள்"},
  en: {speak:"Speak",listening:"Listening…",save:"Save",retry:"Retry",register:"Register",online:"Online",offline:"Offline",waiting:"waiting to export",synced:"exported",export:"Export CSV",needNet:"Voice needs internet. Please type.",sample:"Try a sample sentence",send:"Send",name:"Child",age:"Age (months)",weight:"Weight (kg)",height:"Height (cm)",saved:"Saved",which:"Which is wrong? Say name, age, weight or height. Or say cancel to start again.",why:"How the app decided",sex:"Sex",boy:"Boy",girl:"Girl",muac:"Arm (MUAC, cm)",oedema:"Swelling, both feet",yes:"Yes",no:"No",wfa:"Weight for age",lhfa:"Height for age",wfh:"Weight for height",askMuac:"Arm measurement? Say a number, or the tape colour: red, yellow or green. Say skip to skip.",askOedema:"Is there swelling in both feet? Yes or no.",sam_severe:"Possible severe malnutrition. Tell your supervisor and refer to the health facility",sam_moderate:"Possible moderate malnutrition. Tell your supervisor",screening:"Screening help only. A health worker decides.",all:"Please say the child's name, age, weight and height",nospeech:"Voice is not available in this browser. Type instead.",type:"Type here",months:"months",kilos:"kilos",cm:"centimetres",right:"Correct?",missing:f=>`Please say the ${f} again`,mean:(a,b)=>`Did you mean ${a} or ${b}? Say ${a} again to keep it.`,check:v=>`${v} looks unusual. Say ${v} again to keep it, or say the right value.`,again:f=>`Please say the ${f} again`}
};
Object.assign(T.ta, {
  measurement: "அளவிடும் முறை",
  length: "படுக்க வைத்து அளந்த நீளம்",
  standing: "நிற்க வைத்து அளந்த உயரம்",
  unknown: "தெரியவில்லை",
  askMeasurement: "படுக்க வைத்து அளந்தீர்களா அல்லது நிற்க வைத்து அளந்தீர்களா? படுக்க வைத்து, நிற்க வைத்து, அல்லது தெரியவில்லை என்று சொல்லுங்கள்.",
  askOedema: "இரு பாதங்களிலும் அழுத்திய பின் பள்ளம் தங்கும் வீக்கம் உள்ளதா? ஆம், இல்லை, அல்லது தெரியவில்லை என்று சொல்லுங்கள். பயிற்சி பெற்ற பணியாளர் சரிபார்க்க வேண்டும்.",
  sam_incomplete: "ஊட்டச்சத்து பரிசோதனை முழுமையடையவில்லை. விடுபட்ட அளவுகளைச் சரிபார்க்கவும்.",
  sam_review: "இந்த வயதுக்கு வழக்கமான 6 முதல் 59 மாத திரையிடல் விதிகள் பொருந்தாது. சுகாதார பணியாளர் மதிப்பிட வேண்டும்.",
  oedema_review: "இரு பாதங்களிலும் வீக்கம் பதிவாகியுள்ளது. உடனடியாக சுகாதார பணியாளரிடம் தெரிவிக்கவும்.",
  tape: "பதிவான டேப்பின் நிறம்",
  tape_red: "சிவப்பு டேப் பதிவாகியுள்ளது. சரியான கை சுற்றளவை அளந்து சுகாதார பணியாளரிடம் தெரிவிக்கவும்.",
  tape_other: "டேப்பின் நிறம் மட்டும் பதிவாகியுள்ளது. துல்லியமான கை சுற்றளவு அளவு தேவை.",
  adjusted: "கணக்கீட்டிற்குப் பயன்படுத்திய அளவு",
  lfa: "வயதுக்கு ஏற்ற நீளம்",
  wfl: "நீளத்திற்கு ஏற்ற எடை",
  askCorrection: "எந்த விவரத்தை மாற்ற வேண்டும்? பெயர், வயது, எடை, உயரம், அளவிடும் முறை, பாலினம், கை சுற்றளவு அல்லது வீக்கம் என்று சொல்லுங்கள். அல்லது ரத்து செய் என்று சொல்லுங்கள்.",
  confirmAgain: "சரிபார்த்து ஆம், சேமிக்கவும் அல்லது இல்லை என்று சொல்லுங்கள்.",
  incompleteTag: "முழுமையற்ற பரிசோதனை",
  reviewTag: "மதிப்பீடு தேவை"
});
Object.assign(T.en, {
  measurement: "Measurement position",
  length: "Lying-down length",
  standing: "Standing height",
  unknown: "Unknown",
  askMeasurement: "Was the child measured lying down or standing? Say lying down, standing, or unknown.",
  askOedema: "Is bilateral pitting oedema present? Say yes, no, or unknown. A trained worker should assess this.",
  sam_incomplete: "Nutrition screening is incomplete. Review the missing measurements.",
  sam_review: "The standard 6–59 month screening rules do not apply at this age. Seek health-worker assessment.",
  oedema_review: "Swelling of both feet was reported. Prompt health-worker assessment is needed.",
  tape: "Reported tape colour",
  tape_red: "Red tape reported. Verify the actual MUAC measurement and inform the health worker.",
  tape_other: "Only the tape colour was reported. A measured MUAC is needed.",
  adjusted: "Size used for calculation",
  lfa: "Length for age",
  wfl: "Weight for length",
  askCorrection: "Which detail should I change? Name, age, weight, height, measurement position, sex, MUAC or oedema? Or say cancel to start again.",
  confirmAgain: "Review the details and say yes, save, or no.",
  incompleteTag: "Incomplete screening",
  reviewTag: "Assessment needed"
});

const SAMPLES = {
  ta: ["Arun, 14 மாதம், 8.2 கிலோ, 71 சென்டிமீட்டர்", "Arun, 14 மாதம், 18.2 கிலோ, 71 சென்டிமீட்டர்"],
  en: ["Arun, fourteen months, eight point two kilos, seventy one centimetres", "Arun, fourteen months, eighteen point two kilos, seventy one centimetres"]
};
const YES = /\b(yes|yeah|ok|okay|correct|save|aamaa|aama)\b|ஆமா|ஆம்|சரி|சேமி/i;
const KEEP = /\b(keep|same|as is)\b|அப்படியே|அதே/i;
const SKIP = /\b(skip|none|later)\b|தவிர்|வேண்டாம்/i;
const NO = /\b(no|nope|illai|wrong)\b|இல்லை|வேண்டாம்|தவறு/i;
const CANCEL = /\b(cancel|discard|restart|again)\b|ரத்து|முதலில்/i;
const FIELD_WORDS = [["name", /\bname\b|பெயர்/i], ["age", /\bage\b|months?|வயது|மாதம்/i], ["weight", /weight|kilo|kg|எடை|கிலோ/i], ["height", /height|length|cm|உயரம்|செ\.?மீ/i], ["sex", /\bsex\b|\bboy\b|\bgirl\b|பாலினம்|ஆண்|பெண்/i], ["muac", /muac|\barm\b|கை/i]];
const fieldFrom = s => { const hit = FIELD_WORDS.find(([, re]) => re.test(s)); return hit ? hit[0] : null; };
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
  $("list").innerHTML = entries.map(e => `<li><b>${esc(e.name)}${e.flagged && e.flagged.length ? " ⚠" : ""}${e.sam === "severe" ? " (SAM?)" : e.sam === "moderate" ? " (MAM?)" : e.sam === "incomplete" ? " (" + t("incompleteTag") + ")" : e.sam === "review" ? " (" + t("reviewTag") + ")" : ""}</b><em class="tag ${e.synced ? "done" : ""}">${t(e.synced ? "synced" : "waiting")}</em><span>${e.age} · ${e.weight} · ${e.height}</span><span>${e.date}<button class="del" data-id="${e.id}" aria-label="Delete">✕</button></span></li>`).join("");
  const retry = $("retry"), save = $("save");
  if (save) save.onclick = saveEntry;
  if (retry) retry.onclick = () => { pending = null; awaiting = null; asking = null; correcting = false; render(); };
}

const FIELDS = ["name", "age", "weight", "height"];
const CORRECTION_FIELDS = {
  "measurement position": "measurement",
  "measurement": "measurement",
  "அளவிடும் முறை": "measurement",
  "கை சுற்றளவு": "muac",
  "வீக்கம்": "oedema",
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
  "m u a c": "muac",
  "கை சுற்றளவு": "muac",
  "oedema": "oedema",
  "வீக்கம்": "oedema"
};
function correctionField(text) {
  const value = text.toLowerCase().trim();

  for (const [word, field] of Object.entries(CORRECTION_FIELDS)) {
    if (value.includes(word.toLowerCase())) return field;
  }

  return fieldFrom(value);
}
const needed = () => typeof WHO === "undefined" ? FIELDS : [...FIELDS, "sex"];
const missingFields = () => needed().filter(f => {
  const v = pending[f];
  if (v === null || v === undefined || v === "") return true;
  if (f === "age") return !Number.isInteger(v) || v < 0 || v > 60;
  if (f === "weight") return !Number.isFinite(v) || v < 0.9 || v > 58;
  if (f === "height") return !Number.isFinite(v) || v < 38 || v > 150;
  return false;
});
const nextExtra = () =>
  pending.measurement === undefined ? "measurement" :
  pending.muac === undefined ? "muac" :
  pending.oedema === undefined ? "oedema" : null;
const reask = f =>
  f === "measurement" ? t("askMeasurement") :
  f === "muac" ? t("askMuac") :
  f === "oedema" ? t("askOedema") :
  f === "sex" ? (lang === "ta" ? "பாலினம் ஆணா அல்லது பெண்ணா?" : "Is the child a boy or a girl?") :
  t("missing")(f);
const show = (k, v) => {
  if (v === null || v === undefined) return k === "oedema" ? t("unknown") : "—";
  if (k === "sex") return t(v === "M" ? "boy" : v === "F" ? "girl" : "unknown");
  if (k === "measurement") return t(v === "length" ? "length" : v === "height" ? "standing" : "unknown");
  if (k === "oedema") return t(v === true ? "yes" : v === false ? "no" : "unknown");
  return esc(v);
};
const measurementFrom = s => {
  if (/\b(unknown|skip|unsure)\b|not sure|தெரியவில்லை|தெரியாது|தவிர்/.test(s)) return "unknown";
  const lying = /\b(length|lying|recumbent)\b|படுக்க|படுத்த/.test(s);
  const standing = /\b(standing|stand|height)\b|நிற்க|நின்று/.test(s);
  if (lying === standing) return null;
  return lying ? "length" : "height";
};
const levelLabel = s => (lang === "ta" ? ({
  normal: "குறைவு இல்லை",
  unknown: "மதிப்பிட முடியவில்லை",
  "above reference range": "குறிப்பு வரம்பை விட அதிகம்",
  underweight: "எடை குறைவு",
  "severely underweight": "கடுமையான எடை குறைவு",
  stunted: "வயதுக்கு ஏற்ற வளர்ச்சி குறைவு",
  "severely stunted": "கடுமையான வளர்ச்சி குறைவு",
  wasted: "உயரம் அல்லது நீளத்திற்கு ஏற்ற எடை குறைவு",
  "severely wasted": "கடுமையான எடை குறைவு"
})[s] : (s === "normal" ? "No low-growth flag" : s)) || s;
const indicatorLabel = k => pending.age < 24 && k === "lhfa" ? t("lfa") :
  pending.age < 24 && k === "wfh" ? t("wfl") : t(k);
const screenMessage = sam => {
  if (sam.level === "review" && sam.reasons.includes("oedema")) return t("oedema_review");
  return sam.level === "none" ? "" : t("sam_" + sam.level);
};
const tapeLabel = v => lang === "ta" ? ({red:"சிவப்பு",yellow:"மஞ்சள்",green:"பச்சை"})[v] || esc(v) : esc(v);
const isSaveYes = s => /^(?:(?:yes|yeah|ok|okay|correct|save|please|it|aamaa|aama)\s*)+$|^(?:(?:ஆம்|ஆமாம்|ஆமா|சரி|சேமிக்கவும்|சேமி)\s*)+$/.test(s.trim());

const numbersIn = s => (s.match(/\d+(?:\.\d+)?/g) || []).map(Number);

const issuesOf = () => check(pending).filter(i => !(pending.confirmed || []).includes(`${i.field}:${i.value}`));
const promptFor = a => a.guess === null ? t("check")(a.value) : t("mean")(a.value, a.guess);

function cardHtml() {
  const missing = missingFields();
  const bad = new Set(missing.length ? missing : issuesOf().map(i => i.field));
  const row = (k, v) => `<dt>${t(k)}</dt><dd class="${bad.has(k) ? "bad" : ""}">${show(k, v)}</dd>`;
  const save = bad.size || nextExtra() || correcting || asking || awaiting ? "" : `<button id="save" class="pill">${t("save")}</button>`;
  const rows = needed().map(f => row(f, pending[f])).join("") +
    (pending.measurement === undefined ? "" : row("measurement", pending.measurement)) +
    (pending.muac === undefined ? "" : row("muac", pending.muac)) +
    (pending.tape ? `<dt>${t("tape")}</dt><dd>${tapeLabel(pending.tape)}</dd>` : "") +
    (pending.oedema === undefined ? "" : row("oedema", pending.oedema));
  return `<div class="entry"><dl>${rows}</dl>${missing.length ? "" : resultHtml() + whyHtml()}<div class="actions">${save}<button id="retry" class="pill">${t("retry")}</button></div></div>`;
}

function whyHtml() {
  const { a, sam } = evaluate(pending);
  const z = a ? Object.keys(a.z).map(k => `<li>${indicatorLabel(k)}: z = ${a.z[k] === null ? "n/a" : a.z[k].toFixed(2)}</li>`).join("") : "";
  const adjusted = a && a.adjusted !== null ? `<li>${t("adjusted")}: ${a.adjusted} cm</li>` : "";
  const labels = {wfh: indicatorLabel("wfh"), muac:t("muac"), oedema:t("oedema"), age:t("age")};
  const reason = sam.reasons.length ? `<li>${sam.reasons.map(r => labels[r] || esc(r)).join(", ")}</li>` : "";
  const notes = (pending.notes || []).map(n => `<li>${esc(n)}</li>`).join("");
  return `<details class="why"><summary>${t("why")}</summary><ul><li>${esc(pending.heard || "")}</li>${adjusted}${z}${reason}${notes}</ul></details>`;
}

function resultHtml() {
  const { a, sam } = evaluate(pending);
  const levels = a ? `<ul class="levels">${Object.keys(a.levels).map(k => `<li class="${a.levels[k] === "normal" ? "ok" : a.levels[k] === "unknown" ? "" : "warn"}">${indicatorLabel(k)}: ${levelLabel(a.levels[k])}</li>`).join("")}</ul>` : "";
  const msg = screenMessage(sam);
  const banner = msg ? `<div class="sam ${sam.level}">${msg}<small>${t("screening")}</small></div>` : "";
  const tape = pending.tape ? `<p class="warn">${t(pending.tape === "red" ? "tape_red" : "tape_other")}</p>` : "";
  return levels + banner + tape;
}

function readback() {
  const p = pending;
  const { a, sam } = evaluate(p);
  const data = [
    p.name,
    `${p.age} ${t("months")}`,
    show("sex", p.sex),
    `${p.weight} ${t("kilos")}`,
    `${p.height} ${t("cm")}`,
    show("measurement", p.measurement),
    `${t("muac")}: ${p.muac ?? t("unknown")}`,
    `${t("oedema")}: ${p.oedema == null ? t("unknown") : show("oedema", p.oedema)}`
  ];
  if (p.tape) data.push(`${t("tape")}: ${tapeLabel(p.tape)}. ${t(p.tape === "red" ? "tape_red" : "tape_other")}`);
  if (a && a.adjusted !== null && a.adjusted !== p.height) {
    data.push(`${t("adjusted")}: ${a.adjusted} ${t("cm")}`);
  }
  const msg = screenMessage(sam);
  return data.join(", ") + "." + (msg ? " " + msg + "." : "") + " " + t("right");
}

function confirmEntry() {
  correcting = false;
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
  if (!pending || correcting || asking || awaiting || missingFields().length ||
      issuesOf().length || nextExtra()) return;
  const { confirmed, notes, heard, ...entry } = pending;
  const result = evaluate(pending);
  entries.unshift({
    ...entry,
    sam: result.sam.level,
    adjusted: result.a ? result.a.adjusted : null,
    screeningVersion: "phase1",
    flagged: check(pending).map(i => i.field),
    id: Date.now(), date: new Date().toISOString().slice(0, 10), synced: false
  });
  pending = null;
  awaiting = null;
  asking = null;
  correcting = false;
  persist();
  render();
  say(t("saved"));
}

function handle(text) {
  const s = toDigits(text);
  const nums = numbersIn(s);
  $("heard").textContent = `“${text}”`;

  if (pending && (nums.length < 3 || asking || awaiting || correcting)) {
    if (correcting && CANCEL.test(s)) {
      pending = null; asking = null; awaiting = null; correcting = false;
      $("status").textContent = ""; return render();
    }
    if (correcting) {
      const field = correctionField(s);
      if (!field) return say(t("askCorrection"));
      correcting = false;
      if (["age", "weight", "height"].includes(field) && nums.length === 1) {
        pending[field] = nums[0];
        return confirmEntry();
      }
      asking = field;
      return say(reask(field));
    }
    if (!awaiting && !asking && NO.test(s)) {
      correcting = true;
      render();
      return say(t("askCorrection"));
    }
    if (asking === "measurement") {
      const v = measurementFrom(s);
      if (!v) return say(reask(asking));
      pending.measurement = v;
      return confirmEntry();
    }
    if (asking === "sex") {
      const v = sexFrom(s);
      if (v) { pending.sex = v; return confirmEntry(); }
      return say(reask(asking));
    }
    if (asking === "muac") {
      if (SKIP.test(s)) {
        pending.muac = null;
        pending.tape = null;
        return confirmEntry();
      }
      const m = muacFrom(s);
      if (m && (m.tape || (Number.isFinite(m.muac) && m.muac >= 6 && m.muac <= 35))) {
        pending.tape = m.tape;
        pending.muac = m.tape ? null : m.muac;
        return confirmEntry();
      }
      return say(reask(asking));
    }
    if (asking === "oedema") {
      if (/\b(unknown|skip|unsure)\b|தெரியவில்லை|தெரியாது|தவிர்/.test(s)) {
        pending.oedema = null;
        return confirmEntry();
      }
      const yes = YES.test(s), no = NO.test(s);
      if (yes !== no) {
        pending.oedema = yes;
        return confirmEntry();
      }
      return say(reask(asking));
    }
    if (awaiting) {
      const keep = KEEP.test(s) || (nums.length === 1 && nums[0] === awaiting.value) || (YES.test(s) && awaiting.guess === null);
      if (keep) {
        pending.confirmed = [...(pending.confirmed || []), `${awaiting.field}:${awaiting.value}`];
        return confirmEntry();
      }
      if (YES.test(s) && !NO.test(s)) { pending[awaiting.field] = awaiting.guess; return confirmEntry(); }
      if (NO.test(s)) { pending[awaiting.field] = null; return confirmEntry(); }
      if (nums.length === 1) { pending[awaiting.field] = nums[0]; return confirmEntry(); }
      return say(promptFor(awaiting));
    }
    if (asking === "name" && !nums.length) {
      const name = text.replace(/[.,]/g, "").trim();
      if (name) { pending.name = name; return confirmEntry(); }
    }
    if (asking && !["name", "sex", "oedema", "measurement", "muac"].includes(asking) && nums.length === 1) {
      pending[asking] = nums[0];
      return confirmEntry();
    }
    const fix = s.match(/(weight|எடை|height|உயரம்|age|வயது)\D*(\d+(?:\.\d+)?)/);
    if (fix && !asking) {
      const field = /weight|எடை/.test(fix[1]) ? "weight" : /height|உயரம்/.test(fix[1]) ? "height" : "age";
      pending[field] = parseFloat(fix[2]);
      return confirmEntry();
    }
    if (!asking && !awaiting && !NO.test(s) && YES.test(s) && isSaveYes(s)) return saveEntry();
    if (asking) return say(reask(asking));
    return say(t("confirmAgain"));
  }
  if (!nums.length) return say(t("all"));
  correcting = false;
  pending = parseEntry(text);
  if (pending.tape) pending.muac = null;
  else if (pending.muac != null && (!Number.isFinite(pending.muac) || pending.muac < 6 || pending.muac > 35)) pending.muac = undefined;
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


/* KR_REFERRAL_BRIDGE_APPEND_V2 */
;(function () {
/* Referral Bridge: local print-only screening handoff. No network calls. */
function referralEligible(e) {
  return e && e.screeningVersion === "phase1" &&
    (["severe", "moderate", "review"].includes(e.sam) || e.tape === "red");
}

function referralButton(e) {
  if (!referralEligible(e)) return "";
  const label = lang === "ta" ? "பரிந்துரை சீட்டு" : "Referral slip";
  return `<button type="button" class="kr-referral-button" data-referral-id="${esc(e.id)}">${label}</button>`;
}

function referralScreeningLabel(level) {
  return ({
    severe: "Possible severe acute malnutrition / கடுமையான ஊட்டச்சத்து குறைபாடு இருக்கலாம்",
    moderate: "Possible moderate acute malnutrition / மிதமான ஊட்டச்சத்து குறைபாடு இருக்கலாம்",
    review: "Health-worker review needed / சுகாதார பணியாளர் மதிப்பீடு தேவை"
  })[level] || "Screening needs review / பரிசோதனையைச் சரிபார்க்கவும்";
}

function buildReferralSlip(e) {
  if (!referralEligible(e)) return "";
  const result = evaluate(e);
  const sam = result.sam;
  const value = v => v === undefined || v === null || v === "" ?
    "Not recorded / பதிவாகவில்லை" : esc(v);
  const size = e.measurement === "length" ? "Lying-down length / படுக்க வைத்த நீளம்" :
    e.measurement === "height" ? "Standing height / நிற்க வைத்த உயரம்" : "Not known / தெரியவில்லை";
  const sex = e.sex === "M" ? "Boy / ஆண்" : e.sex === "F" ? "Girl / பெண்" : "Not recorded / பதிவாகவில்லை";
  const oedema = e.oedema === true ? "Reported present / உள்ளது என பதிவு" :
    e.oedema === false ? "Reported absent / இல்லை என பதிவு" : "Not recorded / பதிவாகவில்லை";
  const reasons = {
    muac: "Arm circumference screening threshold / கை சுற்றளவு வரம்பு",
    wfh: "Weight-for-length/height screening threshold / நீளம் அல்லது உயரத்திற்கு ஏற்ற எடை வரம்பு",
    oedema: "Reported bilateral pitting oedema / இரு பாதங்களிலும் பள்ளம் தங்கும் வீக்கம் என பதிவு",
    age: "Outside the 6–59 month acute-malnutrition screening age range / 6–59 மாத வயது வரம்பிற்கு வெளியே"
  };
  const reasonList = sam.reasons
    .filter(r => sam.level !== "incomplete" && reasons[r])
    .map(r => reasons[r]);
  if (e.tape === "red") reasonList.push("Red tape reported; verify measured MUAC / சிவப்பு டேப் பதிவு; கை சுற்றளவைச் சரிபார்க்கவும்");
  if (!reasonList.length) reasonList.push("Review the saved screening flag and measurements / பதிவான பரிசோதனை முடிவையும் அளவுகளையும் சரிபார்க்கவும்");
  const missing = sam.level === "incomplete" ? sam.reasons : (sam.missing || []);
  const missingLabels = {muac:"MUAC / கை சுற்றளவு",wfh:"Weight-for-length/height / நீளம் அல்லது உயரத்திற்கு ஏற்ற எடை",oedema:"Oedema / வீக்கம்",age:"Age / வயது"};
  const rows = [
    ["Child / குழந்தை", value(e.name)],
    ["Record date / பதிவு தேதி", value(e.date)],
    ["Age (months) / வயது (மாதம்)", value(e.age)],
    ["Sex / பாலினம்", sex],
    ["Weight (kg) / எடை (கிலோ)", value(e.weight)],
    ["Original measurement (cm) / அளந்த அளவு (செ.மீ)", value(e.height)],
    ["Measurement position / அளவிடும் முறை", size],
    ["Adjusted size (cm) / கணக்கீட்டு அளவு (செ.மீ)", value(e.adjusted)],
    ["Measured MUAC (cm) / கை சுற்றளவு (செ.மீ)", value(e.tape ? null : e.muac)],
    ["Bilateral pitting oedema / இரு பாத வீக்கம்", oedema]
  ];
  if (e.tape) rows.push(["Reported tape colour / டேப் நிறம்", value(e.tape)]);
  const rowsHtml = rows.map(([label, v]) => `<dt>${label}</dt><dd>${v}</dd>`).join("");
  const label = referralScreeningLabel(e.sam);
  const severe = e.sam === "severe" || sam.level === "severe" || e.oedema === true;
  const action = severe ?
    "Prompt assessment at an appropriate health facility. Inform the supervisor and follow the local referral pathway. / மேற்பார்வையாளருக்குத் தெரிவித்து, உள்ளூர் வழிகாட்டுதலின்படி சுகாதார நிலையத்தில் விரைவாக மதிப்பீடு பெறவும்." :
    "Inform the supervisor and seek a health-worker assessment under the local referral pathway. / மேற்பார்வையாளருக்குத் தெரிவித்து, உள்ளூர் வழிகாட்டுதலின்படி சுகாதார பணியாளர் மதிப்பீடு பெறவும்.";
  return `<article class="kr-referral-slip">
    <div class="kr-referral-head"><strong>Kural Register · Referral Bridge</strong>
      <small>Screening handoff / பரிசோதனை பரிந்துரை</small></div>
    <h2 id="kr-referral-title">Nutrition screening referral / ஊட்டச்சத்து பரிசோதனை பரிந்துரை</h2>
    <p class="kr-referral-id">Local record ID / பதிவு எண்: ${value(e.id)}</p>
    <div class="kr-referral-alert ${severe ? "urgent" : ""}"><strong>${label}</strong><br><small>Screening flag only — not a diagnosis or an official government referral.</small></div>
    <dl class="kr-referral-data">${rowsHtml}</dl>
    <section><h3>Reason for review / பரிந்துரைக்கான காரணம்</h3>
      <ul>${reasonList.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
      ${missing.length ? `<p class="kr-referral-small">Missing or unusable indicators / விடுபட்ட அளவுகள்: ${missing.map(r=>esc(missingLabels[r] || r)).join(", ")}</p>` : ""}
      ${sam.level !== e.sam ? '<p class="kr-referral-small">Current screening differs from the stored flag. Verify the measurements before use. / பதிவான முடிவு மாறுபடுகிறது; அளவுகளைச் சரிபார்க்கவும்.</p>' : ""}
    </section>
    <section><h3>Suggested next step / அடுத்த நடவடிக்கை</h3><p>${action}</p></section>
    <div class="kr-referral-write"><p>Receiving facility / சுகாதார நிலையம்: __________________</p>
      <p>Worker name and signature / பணியாளர் பெயர், கையொப்பம்: __________________</p></div>
    <footer>Prototype screening aid. Health workers make clinical decisions. Share only with authorised people. / இது உதவிக் கருவி மட்டுமே. சுகாதார பணியாளர் முடிவு செய்வார். அங்கீகாரம் பெற்றவர்களிடம் மட்டுமே பகிரவும்.</footer>
  </article>`;
}

function installReferralStyles() {
  if (document.getElementById("kr-referral-style")) return;
  const style = document.createElement("style");
  style.id = "kr-referral-style";
  style.textContent = `
  .kr-referral-button{grid-column:1/-1;justify-self:start;background:#fff8e5;color:#473500;border:1px solid #b89336;padding:6px 12px;border-radius:8px;font:inherit;font-size:.87rem;cursor:pointer}
  .sam.incomplete,.sam.review{background:#f5e8c5;color:#483600;border:1px solid #b89336}
  #krReferralDialog{width:min(740px,94vw);max-width:94vw;max-height:90vh;padding:0;background:#fff;color:#14281f;border:1px solid #c9d6ce;border-radius:15px;overflow:auto;box-shadow:0 16px 60px #14281f33}
  #krReferralDialog::backdrop{background:#14281f8f}
  .kr-referral-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;position:sticky;top:0;background:#f2f6f3;padding:10px 18px;border-bottom:1px solid #c9d6ce;z-index:1}
  .kr-referral-actions button{font:inherit;font-size:.9rem;min-height:40px;border:1px solid #14281f;border-radius:8px;padding:6px 12px;background:white;cursor:pointer}
  .kr-referral-actions .print{background:#1f7a4d;border-color:#1f7a4d;color:white}
  .kr-referral-slip{padding:22px;font-size:14px;line-height:1.45}
  .kr-referral-head{display:flex;flex-direction:column;color:#1f7a4d;gap:2px;border-bottom:2px solid #1f7a4d;padding-bottom:8px;margin-bottom:12px}
  .kr-referral-slip h2{font-size:20px;line-height:1.3;margin:0 0 4px}
  .kr-referral-slip h3{font-size:15px;margin:0 0 4px}
  .kr-referral-slip p{margin:4px 0}
  .kr-referral-id,.kr-referral-small{font-size:12px;color:#475950}
  .kr-referral-alert{background:#fff4d7;border:1px solid #b89336;border-radius:8px;padding:10px;margin:10px 0;color:#493600}
  .kr-referral-alert.urgent{background:#fff0ed;border-color:#b3261e;color:#8c221b}
  .kr-referral-data{display:grid;grid-template-columns:1fr 1fr;gap:0;margin:10px 0;border:1px solid #c9d6ce;border-radius:8px;overflow:hidden}
  .kr-referral-data dt,.kr-referral-data dd{border-bottom:1px solid #e0e8e2;padding:5px 9px;margin:0;overflow-wrap:anywhere}
  .kr-referral-data dt{background:#f2f6f3;color:#475950}
  .kr-referral-data dd{font-weight:600}
  .kr-referral-slip section{margin-top:12px}
  .kr-referral-slip ul{list-style:disc;padding-left:20px}
  .kr-referral-slip li{display:list-item;border:0;padding:2px 0}
  .kr-referral-write{border-top:1px solid #c9d6ce;padding-top:10px;margin-top:12px}
  .kr-referral-slip footer{color:#475950;border-top:1px solid #c9d6ce;margin-top:12px;padding-top:8px;font-size:11px}
  @media(max-width:480px){.kr-referral-slip{padding:14px}.kr-referral-data{grid-template-columns:1fr}.kr-referral-data dd{padding-top:2px}.kr-referral-actions{padding:8px}}
  @media print {
    body.kr-referral-open{background:#fff!important;overflow:visible!important}
    body.kr-referral-open > *:not(#krReferralDialog){display:none!important}
    body.kr-referral-open #krReferralDialog[open]{display:block!important;position:static!important;width:100%!important;max-width:none!important;max-height:none!important;overflow:visible!important;border:0!important;box-shadow:none!important;margin:0!important}
    body.kr-referral-open #krReferralDialog::backdrop{display:none}
    body.kr-referral-open .kr-referral-actions{display:none!important}
    body.kr-referral-open .kr-referral-slip{padding:0;font-size:10pt}
    body.kr-referral-open .kr-referral-data{grid-template-columns:1fr 1fr!important}
    body.kr-referral-open .kr-referral-alert,body.kr-referral-open .kr-referral-data{break-inside:avoid}
    body.kr-referral-open .kr-referral-slip section{break-inside:avoid}
  }`;
  document.head.appendChild(style);
}

function openReferral(e) {
  const slip = buildReferralSlip(e);
  if (!slip) return;
  installReferralStyles();
  let dialog = document.getElementById("krReferralDialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "krReferralDialog";
    dialog.setAttribute("aria-labelledby", "kr-referral-title");
    dialog.addEventListener("close", () => document.body.classList.remove("kr-referral-open"));
    document.body.appendChild(dialog);
  }
  const close = lang === "ta" ? "மூடு" : "Close";
  const print = lang === "ta" ? "அச்சிடு / PDF சேமி" : "Print / Save PDF";
  dialog.innerHTML = `<div class="kr-referral-actions"><button type="button" class="close">${close}</button><button type="button" class="print">${print}</button></div>${slip}`;
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.querySelector(".print").onclick = () => window.print();
  if (!dialog.open) dialog.showModal();
  document.body.classList.add("kr-referral-open");
}

function enhanceReferralRows() {
  const list = document.getElementById("list");
  if (!list) return;
  for (const row of list.querySelectorAll("li")) {
    const removeButton = row.querySelector(".del[data-id]");
    if (!removeButton) continue;
    const id = removeButton.dataset.id;
    const entry = entries.find(e => String(e.id) === id);
    const existing = row.querySelector(".kr-referral-button");
    if (!referralEligible(entry)) {
      if (existing) existing.remove();
      continue;
    }
    if (existing) {
      existing.textContent = lang === "ta" ? "பரிந்துரை சீட்டு" : "Referral slip";
      continue;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "kr-referral-button";
    button.dataset.referralId = id;
    button.textContent = lang === "ta" ? "பரிந்துரை சீட்டு" : "Referral slip";
    button.onclick = event => {
      event.stopPropagation();
      const current = entries.find(e => String(e.id) === id);
      if (current) openReferral(current);
    };
    row.appendChild(button);
  }
}

installReferralStyles();
enhanceReferralRows();
const krList = document.getElementById("list");
if (krList) {
  const referralObserver = new MutationObserver(enhanceReferralRows);
  referralObserver.observe(krList, {childList: true});
}

})();
