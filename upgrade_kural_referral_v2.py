#!/usr/bin/env python3
"""Kural Register Referral Bridge: append-only guarded local upgrade."""
from pathlib import Path
from datetime import datetime
import json
import shutil
import subprocess
import tempfile
import re
import sys

ADDON = json.loads("\"\\n\\n/* KR_REFERRAL_BRIDGE_APPEND_V2 */\\n;(function () {\\n/* Referral Bridge: local print-only screening handoff. No network calls. */\\nfunction referralEligible(e) {\\n  return e && e.screeningVersion === \\\"phase1\\\" &&\\n    ([\\\"severe\\\", \\\"moderate\\\", \\\"review\\\"].includes(e.sam) || e.tape === \\\"red\\\");\\n}\\n\\nfunction referralButton(e) {\\n  if (!referralEligible(e)) return \\\"\\\";\\n  const label = lang === \\\"ta\\\" ? \\\"பரிந்துரை சீட்டு\\\" : \\\"Referral slip\\\";\\n  return `<button type=\\\"button\\\" class=\\\"kr-referral-button\\\" data-referral-id=\\\"${esc(e.id)}\\\">${label}</button>`;\\n}\\n\\nfunction referralScreeningLabel(level) {\\n  return ({\\n    severe: \\\"Possible severe acute malnutrition / கடுமையான ஊட்டச்சத்து குறைபாடு இருக்கலாம்\\\",\\n    moderate: \\\"Possible moderate acute malnutrition / மிதமான ஊட்டச்சத்து குறைபாடு இருக்கலாம்\\\",\\n    review: \\\"Health-worker review needed / சுகாதார பணியாளர் மதிப்பீடு தேவை\\\"\\n  })[level] || \\\"Screening needs review / பரிசோதனையைச் சரிபார்க்கவும்\\\";\\n}\\n\\nfunction buildReferralSlip(e) {\\n  if (!referralEligible(e)) return \\\"\\\";\\n  const result = evaluate(e);\\n  const sam = result.sam;\\n  const value = v => v === undefined || v === null || v === \\\"\\\" ?\\n    \\\"Not recorded / பதிவாகவில்லை\\\" : esc(v);\\n  const size = e.measurement === \\\"length\\\" ? \\\"Lying-down length / படுக்க வைத்த நீளம்\\\" :\\n    e.measurement === \\\"height\\\" ? \\\"Standing height / நிற்க வைத்த உயரம்\\\" : \\\"Not known / தெரியவில்லை\\\";\\n  const sex = e.sex === \\\"M\\\" ? \\\"Boy / ஆண்\\\" : e.sex === \\\"F\\\" ? \\\"Girl / பெண்\\\" : \\\"Not recorded / பதிவாகவில்லை\\\";\\n  const oedema = e.oedema === true ? \\\"Reported present / உள்ளது என பதிவு\\\" :\\n    e.oedema === false ? \\\"Reported absent / இல்லை என பதிவு\\\" : \\\"Not recorded / பதிவாகவில்லை\\\";\\n  const reasons = {\\n    muac: \\\"Arm circumference screening threshold / கை சுற்றளவு வரம்பு\\\",\\n    wfh: \\\"Weight-for-length/height screening threshold / நீளம் அல்லது உயரத்திற்கு ஏற்ற எடை வரம்பு\\\",\\n    oedema: \\\"Reported bilateral pitting oedema / இரு பாதங்களிலும் பள்ளம் தங்கும் வீக்கம் என பதிவு\\\",\\n    age: \\\"Outside the 6–59 month acute-malnutrition screening age range / 6–59 மாத வயது வரம்பிற்கு வெளியே\\\"\\n  };\\n  const reasonList = sam.reasons\\n    .filter(r => sam.level !== \\\"incomplete\\\" && reasons[r])\\n    .map(r => reasons[r]);\\n  if (e.tape === \\\"red\\\") reasonList.push(\\\"Red tape reported; verify measured MUAC / சிவப்பு டேப் பதிவு; கை சுற்றளவைச் சரிபார்க்கவும்\\\");\\n  if (!reasonList.length) reasonList.push(\\\"Review the saved screening flag and measurements / பதிவான பரிசோதனை முடிவையும் அளவுகளையும் சரிபார்க்கவும்\\\");\\n  const missing = sam.level === \\\"incomplete\\\" ? sam.reasons : (sam.missing || []);\\n  const missingLabels = {muac:\\\"MUAC / கை சுற்றளவு\\\",wfh:\\\"Weight-for-length/height / நீளம் அல்லது உயரத்திற்கு ஏற்ற எடை\\\",oedema:\\\"Oedema / வீக்கம்\\\",age:\\\"Age / வயது\\\"};\\n  const rows = [\\n    [\\\"Child / குழந்தை\\\", value(e.name)],\\n    [\\\"Record date / பதிவு தேதி\\\", value(e.date)],\\n    [\\\"Age (months) / வயது (மாதம்)\\\", value(e.age)],\\n    [\\\"Sex / பாலினம்\\\", sex],\\n    [\\\"Weight (kg) / எடை (கிலோ)\\\", value(e.weight)],\\n    [\\\"Original measurement (cm) / அளந்த அளவு (செ.மீ)\\\", value(e.height)],\\n    [\\\"Measurement position / அளவிடும் முறை\\\", size],\\n    [\\\"Adjusted size (cm) / கணக்கீட்டு அளவு (செ.மீ)\\\", value(e.adjusted)],\\n    [\\\"Measured MUAC (cm) / கை சுற்றளவு (செ.மீ)\\\", value(e.tape ? null : e.muac)],\\n    [\\\"Bilateral pitting oedema / இரு பாத வீக்கம்\\\", oedema]\\n  ];\\n  if (e.tape) rows.push([\\\"Reported tape colour / டேப் நிறம்\\\", value(e.tape)]);\\n  const rowsHtml = rows.map(([label, v]) => `<dt>${label}</dt><dd>${v}</dd>`).join(\\\"\\\");\\n  const label = referralScreeningLabel(e.sam);\\n  const severe = e.sam === \\\"severe\\\" || sam.level === \\\"severe\\\" || e.oedema === true;\\n  const action = severe ?\\n    \\\"Prompt assessment at an appropriate health facility. Inform the supervisor and follow the local referral pathway. / மேற்பார்வையாளருக்குத் தெரிவித்து, உள்ளூர் வழிகாட்டுதலின்படி சுகாதார நிலையத்தில் விரைவாக மதிப்பீடு பெறவும்.\\\" :\\n    \\\"Inform the supervisor and seek a health-worker assessment under the local referral pathway. / மேற்பார்வையாளருக்குத் தெரிவித்து, உள்ளூர் வழிகாட்டுதலின்படி சுகாதார பணியாளர் மதிப்பீடு பெறவும்.\\\";\\n  return `<article class=\\\"kr-referral-slip\\\">\\n    <div class=\\\"kr-referral-head\\\"><strong>Kural Register · Referral Bridge</strong>\\n      <small>Screening handoff / பரிசோதனை பரிந்துரை</small></div>\\n    <h2 id=\\\"kr-referral-title\\\">Nutrition screening referral / ஊட்டச்சத்து பரிசோதனை பரிந்துரை</h2>\\n    <p class=\\\"kr-referral-id\\\">Local record ID / பதிவு எண்: ${value(e.id)}</p>\\n    <div class=\\\"kr-referral-alert ${severe ? \\\"urgent\\\" : \\\"\\\"}\\\"><strong>${label}</strong><br><small>Screening flag only — not a diagnosis or an official government referral.</small></div>\\n    <dl class=\\\"kr-referral-data\\\">${rowsHtml}</dl>\\n    <section><h3>Reason for review / பரிந்துரைக்கான காரணம்</h3>\\n      <ul>${reasonList.map(r => `<li>${esc(r)}</li>`).join(\\\"\\\")}</ul>\\n      ${missing.length ? `<p class=\\\"kr-referral-small\\\">Missing or unusable indicators / விடுபட்ட அளவுகள்: ${missing.map(r=>esc(missingLabels[r] || r)).join(\\\", \\\")}</p>` : \\\"\\\"}\\n      ${sam.level !== e.sam ? '<p class=\\\"kr-referral-small\\\">Current screening differs from the stored flag. Verify the measurements before use. / பதிவான முடிவு மாறுபடுகிறது; அளவுகளைச் சரிபார்க்கவும்.</p>' : \\\"\\\"}\\n    </section>\\n    <section><h3>Suggested next step / அடுத்த நடவடிக்கை</h3><p>${action}</p></section>\\n    <div class=\\\"kr-referral-write\\\"><p>Receiving facility / சுகாதார நிலையம்: __________________</p>\\n      <p>Worker name and signature / பணியாளர் பெயர், கையொப்பம்: __________________</p></div>\\n    <footer>Prototype screening aid. Health workers make clinical decisions. Share only with authorised people. / இது உதவிக் கருவி மட்டுமே. சுகாதார பணியாளர் முடிவு செய்வார். அங்கீகாரம் பெற்றவர்களிடம் மட்டுமே பகிரவும்.</footer>\\n  </article>`;\\n}\\n\\nfunction installReferralStyles() {\\n  if (document.getElementById(\\\"kr-referral-style\\\")) return;\\n  const style = document.createElement(\\\"style\\\");\\n  style.id = \\\"kr-referral-style\\\";\\n  style.textContent = `\\n  .kr-referral-button{grid-column:1/-1;justify-self:start;background:#fff8e5;color:#473500;border:1px solid #b89336;padding:6px 12px;border-radius:8px;font:inherit;font-size:.87rem;cursor:pointer}\\n  .sam.incomplete,.sam.review{background:#f5e8c5;color:#483600;border:1px solid #b89336}\\n  #krReferralDialog{width:min(740px,94vw);max-width:94vw;max-height:90vh;padding:0;background:#fff;color:#14281f;border:1px solid #c9d6ce;border-radius:15px;overflow:auto;box-shadow:0 16px 60px #14281f33}\\n  #krReferralDialog::backdrop{background:#14281f8f}\\n  .kr-referral-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;position:sticky;top:0;background:#f2f6f3;padding:10px 18px;border-bottom:1px solid #c9d6ce;z-index:1}\\n  .kr-referral-actions button{font:inherit;font-size:.9rem;min-height:40px;border:1px solid #14281f;border-radius:8px;padding:6px 12px;background:white;cursor:pointer}\\n  .kr-referral-actions .print{background:#1f7a4d;border-color:#1f7a4d;color:white}\\n  .kr-referral-slip{padding:22px;font-size:14px;line-height:1.45}\\n  .kr-referral-head{display:flex;flex-direction:column;color:#1f7a4d;gap:2px;border-bottom:2px solid #1f7a4d;padding-bottom:8px;margin-bottom:12px}\\n  .kr-referral-slip h2{font-size:20px;line-height:1.3;margin:0 0 4px}\\n  .kr-referral-slip h3{font-size:15px;margin:0 0 4px}\\n  .kr-referral-slip p{margin:4px 0}\\n  .kr-referral-id,.kr-referral-small{font-size:12px;color:#475950}\\n  .kr-referral-alert{background:#fff4d7;border:1px solid #b89336;border-radius:8px;padding:10px;margin:10px 0;color:#493600}\\n  .kr-referral-alert.urgent{background:#fff0ed;border-color:#b3261e;color:#8c221b}\\n  .kr-referral-data{display:grid;grid-template-columns:1fr 1fr;gap:0;margin:10px 0;border:1px solid #c9d6ce;border-radius:8px;overflow:hidden}\\n  .kr-referral-data dt,.kr-referral-data dd{border-bottom:1px solid #e0e8e2;padding:5px 9px;margin:0;overflow-wrap:anywhere}\\n  .kr-referral-data dt{background:#f2f6f3;color:#475950}\\n  .kr-referral-data dd{font-weight:600}\\n  .kr-referral-slip section{margin-top:12px}\\n  .kr-referral-slip ul{list-style:disc;padding-left:20px}\\n  .kr-referral-slip li{display:list-item;border:0;padding:2px 0}\\n  .kr-referral-write{border-top:1px solid #c9d6ce;padding-top:10px;margin-top:12px}\\n  .kr-referral-slip footer{color:#475950;border-top:1px solid #c9d6ce;margin-top:12px;padding-top:8px;font-size:11px}\\n  @media(max-width:480px){.kr-referral-slip{padding:14px}.kr-referral-data{grid-template-columns:1fr}.kr-referral-data dd{padding-top:2px}.kr-referral-actions{padding:8px}}\\n  @media print {\\n    body.kr-referral-open{background:#fff!important;overflow:visible!important}\\n    body.kr-referral-open > *:not(#krReferralDialog){display:none!important}\\n    body.kr-referral-open #krReferralDialog[open]{display:block!important;position:static!important;width:100%!important;max-width:none!important;max-height:none!important;overflow:visible!important;border:0!important;box-shadow:none!important;margin:0!important}\\n    body.kr-referral-open #krReferralDialog::backdrop{display:none}\\n    body.kr-referral-open .kr-referral-actions{display:none!important}\\n    body.kr-referral-open .kr-referral-slip{padding:0;font-size:10pt}\\n    body.kr-referral-open .kr-referral-data{grid-template-columns:1fr 1fr!important}\\n    body.kr-referral-open .kr-referral-alert,body.kr-referral-open .kr-referral-data{break-inside:avoid}\\n    body.kr-referral-open .kr-referral-slip section{break-inside:avoid}\\n  }`;\\n  document.head.appendChild(style);\\n}\\n\\nfunction openReferral(e) {\\n  const slip = buildReferralSlip(e);\\n  if (!slip) return;\\n  installReferralStyles();\\n  let dialog = document.getElementById(\\\"krReferralDialog\\\");\\n  if (!dialog) {\\n    dialog = document.createElement(\\\"dialog\\\");\\n    dialog.id = \\\"krReferralDialog\\\";\\n    dialog.setAttribute(\\\"aria-labelledby\\\", \\\"kr-referral-title\\\");\\n    dialog.addEventListener(\\\"close\\\", () => document.body.classList.remove(\\\"kr-referral-open\\\"));\\n    document.body.appendChild(dialog);\\n  }\\n  const close = lang === \\\"ta\\\" ? \\\"மூடு\\\" : \\\"Close\\\";\\n  const print = lang === \\\"ta\\\" ? \\\"அச்சிடு / PDF சேமி\\\" : \\\"Print / Save PDF\\\";\\n  dialog.innerHTML = `<div class=\\\"kr-referral-actions\\\"><button type=\\\"button\\\" class=\\\"close\\\">${close}</button><button type=\\\"button\\\" class=\\\"print\\\">${print}</button></div>${slip}`;\\n  dialog.querySelector(\\\".close\\\").onclick = () => dialog.close();\\n  dialog.querySelector(\\\".print\\\").onclick = () => window.print();\\n  if (!dialog.open) dialog.showModal();\\n  document.body.classList.add(\\\"kr-referral-open\\\");\\n}\\n\\nfunction enhanceReferralRows() {\\n  const list = document.getElementById(\\\"list\\\");\\n  if (!list) return;\\n  for (const row of list.querySelectorAll(\\\"li\\\")) {\\n    const removeButton = row.querySelector(\\\".del[data-id]\\\");\\n    if (!removeButton) continue;\\n    const id = removeButton.dataset.id;\\n    const entry = entries.find(e => String(e.id) === id);\\n    const existing = row.querySelector(\\\".kr-referral-button\\\");\\n    if (!referralEligible(entry)) {\\n      if (existing) existing.remove();\\n      continue;\\n    }\\n    if (existing) {\\n      existing.textContent = lang === \\\"ta\\\" ? \\\"பரிந்துரை சீட்டு\\\" : \\\"Referral slip\\\";\\n      continue;\\n    }\\n    const button = document.createElement(\\\"button\\\");\\n    button.type = \\\"button\\\";\\n    button.className = \\\"kr-referral-button\\\";\\n    button.dataset.referralId = id;\\n    button.textContent = lang === \\\"ta\\\" ? \\\"பரிந்துரை சீட்டு\\\" : \\\"Referral slip\\\";\\n    button.onclick = event => {\\n      event.stopPropagation();\\n      const current = entries.find(e => String(e.id) === id);\\n      if (current) openReferral(current);\\n    };\\n    row.appendChild(button);\\n  }\\n}\\n\\ninstallReferralStyles();\\nenhanceReferralRows();\\nconst krList = document.getElementById(\\\"list\\\");\\nif (krList) {\\n  const referralObserver = new MutationObserver(enhanceReferralRows);\\n  referralObserver.observe(krList, {childList: true});\\n}\\n\\n})();\\n\"")
MARKER = "KR_REFERRAL_BRIDGE_APPEND_V2"

def main():
    root = Path.cwd()
    required = ["app.js", "growth.js", "sw.js", "index.html"]
    if any(not (root / n).is_file() for n in required):
        print("STOP: run this in the Kural_Register project folder.")
        return 1
    app = (root / "app.js").read_bytes()
    sw = (root / "sw.js").read_bytes()
    current = app.decode("utf-8-sig")
    growth = (root / "growth.js").read_text(encoding="utf-8-sig")
    if not all(s in growth for s in ["function adjustedSize", "p.measurement"]):
        print("STOP: the updated growth.js was not detected. No files changed.")
        return 1
    if MARKER in current:
        if ADDON.strip() not in current.replace("\r\n", "\n"):
            print("STOP: a previous referral extension appears modified. No files changed.")
            return 1
        new_app = app
    elif "krReferralDialog" in current or "function referralEligible(" in current:
        print("STOP: a referral extension already exists. No files changed.")
        return 1
    else:
        markers = ["screeningVersion", "phase1", "evaluate(", "entries", "lang", "function render", "data-id", "del"]
        if not all(s in current for s in markers):
            print("STOP: expected Phase 1 application structure not detected. No files changed.")
            return 1
        # Append, never rewrite the user's existing source bytes.
        new_app = app + ADDON.encode("utf-8")
    old_cache = b"kural-v6-phase1"
    new_cache = b"kural-v7-referral-append"
    if new_cache in sw:
        new_sw = sw
    elif sw.count(old_cache) == 1:
        new_sw = sw.replace(old_cache, new_cache)
    else:
        print("STOP: unexpected service-worker version. No files changed.")
        return 1
    original = {"app.js": app, "sw.js": sw}
    updated = {n: data for n, data in {"app.js":new_app,"sw.js":new_sw}.items() if data != original[n]}
    if not updated:
        print("Already upgraded. No files changed.")
        return 0
    with tempfile.TemporaryDirectory() as directory:
        staged = Path(directory)
        node = shutil.which("node")
        for n, data in updated.items():
            f = staged / n
            f.write_bytes(data)
            if node:
                chk = subprocess.run([node, "--check", str(f)], capture_output=True, text=True)
                if chk.returncode:
                    print("STOP: JavaScript syntax check failed for", n)
                    print(chk.stderr)
                    return 1
        backup = root / ("phase2_backup_" + datetime.now().strftime("%Y%m%d_%H%M%S_%f"))
        backup.mkdir()
        for n in updated:
            (backup / n).write_bytes(original[n])
        try:
            for n, data in updated.items():
                (root / n).write_bytes(data)
        except Exception:
            for n in updated:
                (root / n).write_bytes(original[n])
            print("Upgrade failed. Original files restored.")
            raise
    print("SUCCESS: added Referral Bridge.")
    print("Backup:", backup.name)
    print("Original app.js content preserved; no GitHub or browser data changed.")
    print("Refresh the application and open a flagged record's referral slip.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
