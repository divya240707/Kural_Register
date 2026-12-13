/* due-voice.js - speak instead of type in the "Due this week" form.
   Load AFTER due.js:  <script src="due.js"></script>
                       <script src="due-voice.js"></script>
   Examples:  "Meena, child, born 1 November 2026"
              "Meena, child, 6 weeks"          (age -> date of birth)
              "Kavitha, pregnant, 12 weeks"    (weeks -> LMP date)
              "Lakshmi, lactating, delivered 20 days ago"
   It FILLS the form and reads it back; the worker taps Add to confirm. */
(function () {
  var form = document.getElementById("dueForm");
  if (!form) return;

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var $ = function (id) { return document.getElementById(id); };
  var lang = function () { return ($("lang") && $("lang").value) || "ta"; };

  var L = {
    ta: { mic: "🎤 பேசு", stop: "⏹ நிறுத்து", listen: "கேட்கிறேன்…", heard: "கேட்டது: ",
      noName: "பெயர் கிடைக்கவில்லை. ", noDate: "தேதி கிடைக்கவில்லை. ",
      ok: "சரிபார்த்து சேர் அழுத்தவும்.", nosr: "இந்த உலாவியில் குரல் வசதி இல்லை (Chrome/Edge பயன்படுத்தவும்).",
      denied: "மைக் அனுமதி தேவை.", none: "எதுவும் கேட்கவில்லை, மீண்டும் முயற்சிக்கவும்.",
      hint: "எ.கா: \"மீனா, குழந்தை, 6 வாரம்\" அல்லது \"கவிதா, கர்ப்பிணி, 12 வாரம்\"",
      types: { child: "குழந்தை", pregnant: "கர்ப்பிணி", lactating: "பாலூட்டும் தாய்" }, tts: "ta-IN", rec: "ta-IN" },
    en: { mic: "🎤 Speak", stop: "⏹ Stop", listen: "Listening…", heard: "Heard: ",
      noName: "Name not found. ", noDate: "Date not found. ",
      ok: "Check and tap Add.", nosr: "Voice is not supported in this browser (use Chrome or Edge).",
      denied: "Microphone permission is needed.", none: "Nothing heard, please try again.",
      hint: "Say: \"Meena, child, 6 weeks\" or \"Kavitha, pregnant, 12 weeks\"",
      types: { child: "child", pregnant: "pregnant", lactating: "lactating mother" }, tts: "en-IN", rec: "en-IN" }
  };
  var t = function () { return L[lang()] || L.en; };

  // ---- parsing ----
  var TD = "௦௧௨௩௪௫௬௭௮௯";
  function norm(s) {
    return s.replace(/[௦-௯]/g, function (c) { return TD.indexOf(c); }).toLowerCase();
  }
  var MONTHS = [
    "jan|ஜனவரி", "feb|பிப்ரவரி|பிப்", "mar|மார்ச்", "apr|ஏப்ரல்", "may|மே", "jun|ஜூன்",
    "jul|ஜூலை", "aug|ஆகஸ்ட்", "sep|செப்டம்பர்|செப்", "oct|அக்டோபர்", "nov|நவம்பர்", "dec|டிசம்பர்"
  ];
  function monthIndex(word) {
    for (var i = 0; i < 12; i++) {
      var p = MONTHS[i].split("|");
      for (var j = 0; j < p.length; j++) {
        var isEn = /^[a-z]+$/.test(p[j]);
        if (isEn ? word.indexOf(p[j]) === 0 : word.indexOf(p[j]) !== -1) return i;
      }
    }
    return -1;
  }
  function iso(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function valid(y, m, d) {
    var x = new Date(y, m, d);
    return x.getFullYear() === y && x.getMonth() === m && x.getDate() === d ? x : null;
  }

  function parseDate(s) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var m, r;

    // 1) 01/11/2026, 1-11-26, 1.11.2026  (day first)
    m = s.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})/);
    if (m) {
      var yy = +m[3]; if (yy < 100) yy += 2000;
      r = valid(yy, +m[2] - 1, +m[1]);
      if (r) return r;
    }

    // 2) "1 November 2026" / "1 நவம்பர்" (year optional)
    m = s.match(/(\d{1,2})\s*(?:st|nd|rd|th)?\s*(?:of\s*)?([a-z\u0B80-\u0BFF]+)\s*,?\s*(\d{4})?/);
    if (m && monthIndex(m[2]) !== -1) {
      var y = m[3] ? +m[3] : today.getFullYear();
      r = valid(y, monthIndex(m[2]), +m[1]);
      if (r && !m[3] && r > today) r = valid(y - 1, monthIndex(m[2]), +m[1]);
      if (r) return r;
    }

    // 3) relative: "6 weeks", "42 days", "2 months", "1 year", "6 வாரம்", "2 வயது"
    var re = /(\d+(?:\.\d+)?)\s*(years?|yrs?|வருட[ம்ங்கள்]*|வயது|வயசு|months?|மாத[ம்ங்கள்]*|weeks?|வார[ம்ங்கள்]*|days?|நாள்[கள்]*|நாட்[கள்]*)/g;
    var total = 0, found = false, k;
    while ((k = re.exec(s))) {
      var n = parseFloat(k[1]), u = k[2], mult = 1;
      if (/^(year|yr|வருட|வயது|வயசு)/.test(u)) mult = 365;
      else if (/^(month|மாத)/.test(u)) mult = 30.4;
      else if (/^(week|வார)/.test(u)) mult = 7;
      total += n * mult; found = true;
    }
    if (found) return new Date(today.getTime() - Math.round(total) * 864e5);
    return null;
  }

  var STOP = /^(child|baby|boy|girl|pregnant|pregnancy|lactating|mother|mom|born|delivered|delivery|lmp|age|aged|old|week|weeks|day|days|month|months|year|years|dob|குழந்தை|கர்ப்பிணி|கர்ப்பம்|தாய்|பிறந்த|பிரசவம்|வாரம்|நாள்|மாதம்|வயது|வயசு)/;
  function parseName(s) {
    var words = s.replace(/[,.;]/g, " ").split(/\s+/).filter(Boolean), out = [];
    for (var i = 0; i < words.length; i++) {
      if (/\d/.test(words[i]) || STOP.test(words[i]) || monthIndex(words[i]) !== -1) break;
      out.push(words[i]);
    }
    var name = out.join(" ");
    return name.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
  }
  function parseType(s) {
    if (/pregnan|கர்ப்ப|lmp/.test(s)) return "pregnant";
    if (/lactat|mother|deliver|பால்|தாய்|பிரசவ/.test(s)) return "lactating";
    return "child";
  }

  // ---- UI ----
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "pill"; btn.id = "dueMic";
  form.appendChild(btn);

  var status = document.createElement("p");
  status.id = "dueHeard"; status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
  form.parentNode.insertBefore(status, form.nextSibling);

  var rec = null, listening = false;
  function label() {
    btn.textContent = listening ? t().stop : t().mic;
    if (!listening && !status.textContent) status.textContent = t().hint;
  }

  function speak(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = t().tts;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function handle(raw) {
    var s = norm(raw);
    var name = parseName(raw.replace(/[௦-௯]/g, function (c) { return TD.indexOf(c); }));
    var type = parseType(s), date = parseDate(s), msg = t().heard + raw + "\n";

    if (name) $("dueName").value = name;
    $("dueType").value = type;
    $("dueType").dispatchEvent(new Event("change"));
    if (date) $("dueDate").value = iso(date);

    var miss = (name ? "" : t().noName) + (date ? "" : t().noDate);
    status.style.whiteSpace = "pre-line";
    status.textContent = msg + (miss || (name + " – " + t().types[type] + " – " + iso(date) + ". " + t().ok));
    speak(miss || (name + ", " + t().types[type] + ", " + iso(date) + ". " + t().ok));
  }

  function start() {
    if (!SR) { status.textContent = t().nosr; return; }
    rec = new SR();
    rec.lang = t().rec; rec.interimResults = false; rec.maxAlternatives = 1;
    var got = false;
    rec.onresult = function (e) { got = true; handle(e.results[0][0].transcript); };
    rec.onerror = function (e) {
      status.textContent = (e.error === "not-allowed" || e.error === "service-not-allowed") ? t().denied : t().none;
    };
    rec.onend = function () {
      listening = false; label();
      if (!got && status.textContent === t().listen) status.textContent = t().none;
    };
    try { rec.start(); listening = true; status.style.whiteSpace = ""; status.textContent = t().listen; label(); }
    catch (e) { listening = false; label(); }
  }

  btn.addEventListener("click", function () {
    if (listening && rec) { rec.stop(); return; }
    start();
  });
  if ($("lang")) $("lang").addEventListener("change", function () { status.textContent = ""; label(); });
  if (!SR) btn.disabled = false; // still clickable to show the "not supported" message
  label();
})();
