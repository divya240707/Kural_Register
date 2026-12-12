function exportCsv() {
  const head = ["name", "sex", "age_months", "weight_kg", "height_cm", "muac_cm", "swelling", "screening", "date"];
  const cell = v => `"${String(v).replace(/"/g, '""')}"`;
  const lines = entries.map(e => [e.name, e.sex || "", e.age, e.weight, e.height, e.muac === undefined || e.muac === null ? "" : e.muac, e.oedema === undefined ? "" : e.oedema ? "yes" : "no", e.sam || "", e.date].map(cell).join(","));
  const blob = new Blob(["\ufeff" + [head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "kural-register.csv";
  link.click();
  entries.forEach(e => e.synced = true);
  persist();
  render();
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
online = navigator.onLine;
window.addEventListener("online", () => { online = true; render(); });
window.addEventListener("offline", () => { online = false; render(); });
$("export").onclick = exportCsv;
render();
