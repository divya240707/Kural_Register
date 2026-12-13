/* due.js - drop-in "Due this week" list + reminders for Kural Register.
   Add ONE line before app.js:  <script src="due.js"></script>
   It injects its own section and mini form. Works offline (localStorage). */
(function () {
  var DAY = 864e5, WINDOW_DAYS = 7;

  // EDIT to match the current official schedule: [days after birth, vaccines]
  var VAX = [
    [0, "BCG / OPV-0 / Hep B-0"],
    [42, "Penta-1, OPV-1, Rota-1, PCV-1"],
    [70, "Penta-2, OPV-2, Rota-2"],
    [98, "Penta-3, OPV-3, Rota-3, PCV-2"],
    [274, "MR-1, JE-1, PCV booster"],
    [487, "MR-2, JE-2, DPT booster-1"],
    [1826, "DPT booster-2"]
  ];
  var ANC_WEEKS = [12, 20, 30, 36]; // gestational weeks for ANC visits 1-4
  var THR_EVERY = 30;               // take-home ration interval (days)
  var LACT_DAYS = 180;              // ration eligibility after delivery

  var L = {
    ta: { title: "இந்த வாரம் செய்ய வேண்டியவை", none: "நிலுவை எதுவும் இல்லை",
      done: "முடிந்தது", late: "தாமதம்", thr: "ரேஷன்", anc: "கர்ப்ப பரிசோதனை",
      remind: "நினைவூட்டல் இயக்கு", on: "நினைவூட்டல் இயங்குகிறது",
      notif: "இன்று செய்ய வேண்டியவை:", name: "பெயர்", add: "சேர்",
      child: "குழந்தை", pregnant: "கர்ப்பிணி", lactating: "பாலூட்டும் தாய்",
      dob: "பிறந்த தேதி", lmp: "கடைசி மாதவிடாய் தேதி", delivery: "பிரசவ தேதி" },
    en: { title: "Due this week", none: "Nothing due", done: "Done", late: "Overdue",
      thr: "Take-home ration", anc: "ANC check-up", remind: "Enable reminders",
      on: "Reminders on", notif: "Due now:", name: "Name", add: "Add",
      child: "Child", pregnant: "Pregnant", lactating: "Lactating mother",
      dob: "Date of birth", lmp: "LMP date", delivery: "Delivery date" }
  };

  var $ = function (id) { return document.getElementById(id); };
  var lang = function () { return ($("lang") && $("lang").value) || "ta"; };
  var t = function () { return L[lang()] || L.en; };
  var load = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var iso = function (d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
  var day = function (s) { var d = new Date(s + "T00:00:00"); return isNaN(d) ? null : d; };

  // Records: {id,name,type:"child"|"pregnant"|"lactating", dob|lmp|delivery}
  // If your app already stores people, define window.getRegisterRecords = () => [...]
  function records() {
    return typeof window.getRegisterRecords === "function"
      ? window.getRegisterRecords() : load("records", []);
  }

  function compute(today) {
    var done = load("dueDone", {}), limit = new Date(today.getTime() + WINDOW_DAYS * DAY), out = [];
    function push(r, key, label, due) {
      if (key !== "THR" && done[r.id + "|" + key]) return;
      if (due <= limit) out.push({ r: r, key: key, label: label, due: due });
    }
    records().forEach(function (r) {
      var base;
      if (r.type === "child" && (base = day(r.dob))) {
        VAX.forEach(function (v) { push(r, "V" + v[0], v[1], new Date(base.getTime() + v[0] * DAY)); });
      }
      if (r.type === "pregnant" && (base = day(r.lmp))) {
        if (today - base > 300 * DAY) return;
        ANC_WEEKS.forEach(function (w, i) {
          push(r, "ANC" + (i + 1), t().anc + " " + (i + 1), new Date(base.getTime() + w * 7 * DAY));
        });
      }
      if (r.type === "pregnant" || r.type === "lactating") {
        var start = day(r.delivery || r.lmp);
        if (!start) return;
        if (r.type === "lactating" && today - start > LACT_DAYS * DAY) return;
        var last = done[r.id + "|THR"] ? day(done[r.id + "|THR"]) : null;
        push(r, "THR", t().thr, last ? new Date(last.getTime() + THR_EVERY * DAY) : start);
      }
    });
    return out.sort(function (a, b) { return a.due - b.due; });
  }

  // ---- inject UI ----
  var sec = document.createElement("section");
  sec.className = "due";
  sec.innerHTML =
    '<h2 id="dueTitle"></h2><ul id="dueList"></ul>' +
    '<form id="dueForm">' +
    '<input id="dueName" required autocomplete="off">' +
    '<select id="dueType"><option value="child"></option><option value="pregnant"></option><option value="lactating"></option></select>' +
    '<input id="dueDate" type="date" required>' +
    '<button class="pill" id="dueAdd"></button></form>' +
    '<button id="remindBtn" class="pill" type="button"></button>';
  var main = document.querySelector("main") || document.body;
  main.insertBefore(sec, document.querySelector(".register") || null);

  function render() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var items = compute(today), ul = $("dueList"), s = t();
    $("dueTitle").textContent = s.title + " (" + items.length + ")";
    $("dueName").placeholder = s.name;
    $("dueAdd").textContent = s.add;
    var opts = $("dueType").options;
    opts[0].text = s.child; opts[1].text = s.pregnant; opts[2].text = s.lactating;
    $("dueDate").title = s[{ child: "dob", pregnant: "lmp", lactating: "delivery" }[$("dueType").value]];
    ul.textContent = "";
    if (!items.length) { var e = document.createElement("li"); e.textContent = s.none; ul.appendChild(e); }
    items.forEach(function (it) {
      var li = document.createElement("li"), late = it.due < today;
      var sp = document.createElement("span");
      sp.textContent = it.r.name + " – " + it.label + " – " + iso(it.due) + (late ? " (" + s.late + ")" : "");
      if (late) li.style.borderLeft = "4px solid #d33";
      var b = document.createElement("button");
      b.className = "pill"; b.type = "button"; b.textContent = s.done;
      b.onclick = function () {
        var d = load("dueDone", {}); d[it.r.id + "|" + it.key] = iso(new Date());
        save("dueDone", d); render();
      };
      li.appendChild(sp); li.appendChild(b); ul.appendChild(li);
    });
    $("remindBtn").textContent =
      ("Notification" in window && Notification.permission === "granted") ? s.on : s.remind;
    return items;
  }

  function notify(items) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var now = items.filter(function (i) { return i.due <= today; });
    if (!now.length) return;
    var body = t().notif + " " + now.slice(0, 5).map(function (i) { return i.r.name; }).join(", ");
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) { reg.showNotification("Kural Register", { body: body }); });
      } else { new Notification("Kural Register", { body: body }); }
    } catch (e) {}
  }

  $("dueForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var type = $("dueType").value, rec = { id: "r" + Date.now(), name: $("dueName").value.trim(), type: type };
    rec[{ child: "dob", pregnant: "lmp", lactating: "delivery" }[type]] = $("dueDate").value;
    var all = load("records", []); all.push(rec); save("records", all);
    $("dueForm").reset(); render();
  });
  $("dueType").addEventListener("change", render);
  $("remindBtn").addEventListener("click", function () {
    var p = ("Notification" in window && Notification.permission === "default")
      ? Notification.requestPermission() : Promise.resolve();
    p.then(function () { notify(render()); });
  });
  if ($("lang")) $("lang").addEventListener("change", render);

  window.refreshDueList = render; // call after your app saves a record
  notify(render());
})();
