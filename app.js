const $ = id => document.getElementById(id);
const defaultZones = ["Savar Factory", "Tejgaon WH", "Ashulia WH", "Joydebpur WH", "LMS WH"];
let zoneCount = 0;

function makeDestination(name = "", trucks = 0) {
  const row = document.createElement("div");
  row.className = "destination-row";
  row.innerHTML = `<label class="field">Sub-destination<input class="dest-name" type="text" placeholder="e.g. Chattogram" value="${escapeHtml(name)}"></label>
    <label class="field">Trucks<input class="dest-trucks" type="number" min="0" value="${Number(trucks)||0}"></label>
    <button class="small-btn remove-dest" type="button" aria-label="Remove destination">✕</button>`;
  row.querySelectorAll("input").forEach(input => input.addEventListener("input", updatePreview));
  row.querySelector(".remove-dest").addEventListener("click", () => { row.remove(); updatePreview(); });
  return row;
}
function addZone(name = "New Zone") {
  zoneCount++;
  const card = document.createElement("div");
  card.className = "zone-card";
  card.innerHTML = `<div class="zone-head"><strong>FG Shipment Zone</strong><button type="button" class="remove-zone">Remove zone</button></div>
    <div class="zone-fields">
      <label class="field">Zone<select class="zone-name">${[...defaultZones, "New Zone"].map(z => `<option ${z===name?"selected":""}>${z}</option>`).join("")}</select></label>
      <label class="field">Total Trucks Out<input class="zone-total" type="number" value="0" min="0" readonly></label>
    </div>
    <div class="destinations"></div><button type="button" class="add-destination">＋ Add sub-destination</button>`;
  card.querySelector(".remove-zone").addEventListener("click", () => { card.remove(); updatePreview(); });
  card.querySelector(".zone-name").addEventListener("change", updatePreview);
  card.querySelector(".add-destination").addEventListener("click", () => {
    card.querySelector(".destinations").appendChild(makeDestination());
    updatePreview();
  });
  $("zones").appendChild(card);
  updatePreview();
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function num(id) { return Math.max(0, Number($(id).value) || 0); }
function dateText() {
  const v = $("reportDate").value;
  if (!v) return "Not selected";
  const [y,m,d] = v.split("-");
  return `${d}/${m}/${y}`;
}
function buildReport() {
  const lines = [
    "Morning Report",
    `Date: ${dateText()}`,
    "",
    `1. BATB Management: ${num("management")}.`,
    `2. BATB Employee: ${num("employee")}.`,
    `3. Vendor/Contractual: ${num("vendor")}.`,
    `4. Foreigner Status: ${num("foreigner")}.`,
    `5. Module Status: Active (${num("active")}), Inactive (${num("inactive")}), Module Installing (${num("installing")}) & Arrived from DF (${num("arrived")}).`,
    `   DF Total: ${num("dfTotal")}.`,
    "",
    "6. FG Shipment:"
  ];
  let total = 0;
  const cards = [...$("zones").querySelectorAll(".zone-card")];
  if (!cards.length) lines.push("   Nil.");
  cards.forEach(card => {
    const zone = card.querySelector(".zone-name").value;
    const dests = [...card.querySelectorAll(".destination-row")].map(row => ({
      name: row.querySelector(".dest-name").value.trim(),
      trucks: Math.max(0, Number(row.querySelector(".dest-trucks").value) || 0)
    })).filter(d => d.name || d.trucks > 0);
    const sum = dests.reduce((s,d) => s+d.trucks,0);
    card.querySelector(".zone-total").value = sum;
    total += sum;
    lines.push(`   ${zone}: ${sum ? `${sum} Trucks` : "Nil."}`);
    dests.forEach(d => lines.push(`      - ${d.name || "Destination"}: ${d.trucks} Truck${d.trucks===1?"":"s"}`));
  });
  lines.push("", `Total FG Shipment: ${total} Truck${total===1?"":"s"}.`);
  return lines.join("\n");
}
function updatePreview() { $("preview").textContent = buildReport(); }
function downloadWord() {
  const report = buildReport();
  const html = `<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;font-size:11pt}h2{text-align:center}pre{font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.6}</style></head><body><h2>Morning Report</h2><pre>${escapeHtml(report)}</pre></body></html>`;
  const blob = new Blob(["\ufeff", html], {type:"application/msword"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `BATB_Morning_Report_${$("reportDate").value || "report"}.doc`;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
["reportDate","management","employee","vendor","foreigner","active","inactive","installing","arrived","dfTotal"].forEach(id => $(id).addEventListener("input", updatePreview));
$("addZone").addEventListener("click", () => addZone());
$("downloadBtn").addEventListener("click", downloadWord);
$("copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(buildReport()); $("copyBtn").textContent = "Copied!"; }
  catch { $("copyBtn").textContent = "Copy not available in this browser"; }
});
$("resetBtn").addEventListener("click", () => {
  ["management","employee","vendor","foreigner","active","inactive","installing","arrived","dfTotal"].forEach(id => $(id).value = 0);
  $("reportDate").value = new Date().toISOString().slice(0,10);
  $("zones").innerHTML = "";
  defaultZones.forEach(name => addZone(name));
  updatePreview();
});
$("reportDate").value = new Date().toISOString().slice(0,10);
defaultZones.forEach(name => addZone(name));
updatePreview();