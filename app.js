const $ = id => document.getElementById(id);
const fixedZones = ["Savar Factory", "Tejgaon WH", "Ashulia WH", "LMS WH"];
const numberIds = ["management", "employee", "vendor", "foreigner", "active", "inactive", "installing"];
function attachNumber(input) {
  input.addEventListener("focus", () => { if (input.value === "0") input.value = ""; });
  input.addEventListener("input", () => { if (input.value.length > 1 && input.value.startsWith("0")) input.value = String(Number(input.value)); updatePreview(); });
}
function normalizeDestination(value) { return value.trim().toLocaleLowerCase().replace(/\s+/g, " "); }
function mergeDuplicateDestination(row) {
  if (!row.isConnected) return;
  const name = row.querySelector(".dest-name").value.trim();
  if (!name) { updatePreview(); return; }
  const zone = row.closest(".zone-card");
  const key = normalizeDestination(name);
  const duplicate = [...zone.querySelectorAll(".destination-row")].find(other => other !== row && normalizeDestination(other.querySelector(".dest-name").value) === key);
  if (duplicate) {
    const total = Math.max(0, Number(duplicate.querySelector(".dest-trucks").value) || 0) + Math.max(0, Number(row.querySelector(".dest-trucks").value) || 0);
    duplicate.querySelector(".dest-trucks").value = total || "";
    row.remove();
  }
  updatePreview();
}
function makeDestination() {
  const row = document.createElement("div"); row.className = "destination-row";
  row.innerHTML = `<label class="field">Sub-destination<input class="dest-name" type="search" list="destinationOptions" placeholder="Search destination..."></label><label class="field">Trucks<input class="dest-trucks" type="number" min="0" step="1" placeholder="0"></label><button class="small-btn remove-dest" type="button" aria-label="Remove destination">✕</button>`;
  row.querySelector(".dest-name").addEventListener("input", updatePreview);
  attachNumber(row.querySelector(".dest-trucks"));
  row.querySelector(".dest-trucks").addEventListener("change", () => mergeDuplicateDestination(row));
  row.querySelector(".dest-trucks").addEventListener("blur", () => mergeDuplicateDestination(row));
  row.querySelector(".remove-dest").addEventListener("click", () => { row.remove(); updatePreview(); });
  return row;
}
function addFixedZone(name) {
  const card = document.createElement("div"); card.className = "zone-card";
  card.className = `zone-card zone-${fixedZones.indexOf(name)}`;
  const options = fixedZones.map(zone => `<option value="${zone}" ${zone === name ? "selected" : ""}>${zone}</option>`).join("");
  card.innerHTML = `<div class="zone-head"><strong>${name}</strong></div><div class="zone-fields"><label class="field">Zone<select class="zone-name">${options}</select></label><label class="field">Total Trucks Out<input class="zone-total" type="number" value="0" readonly></label></div><div class="destinations"></div><button type="button" class="add-destination">＋ Add sub-destination</button>`;
  card.querySelector(".zone-name").addEventListener("change", () => {
    card.querySelector(".zone-head strong").textContent = card.querySelector(".zone-name").value;
    syncZoneOptions();
    updatePreview();
  });
  card.querySelector(".add-destination").addEventListener("click", () => { card.querySelector(".destinations").appendChild(makeDestination()); updatePreview(); });
  $("zones").appendChild(card);
  syncZoneOptions();
}
function syncZoneOptions() {
  const cards = [...$("zones").querySelectorAll(".zone-card")];
  const selected = cards.map(card => card.querySelector(".zone-name").value);
  cards.forEach((card, index) => {
    [...card.querySelector(".zone-name").options].forEach(option => {
      option.disabled = selected.includes(option.value) && option.value !== selected[index];
    });
  });
}
function num(id) { return Math.max(0, Number($(id).value) || 0); }
function dateText() { const v = $("reportDate").value; if (!v) return "Not selected"; const [y,m,d] = v.split("-"); return `${d}/${m}/${y}`; }
function buildReport() {
  const lines = ["Morning Report", `Date: ${dateText()}`, "", `1. BATB Management: ${num("management")}.`, `2. BATB Employee: ${num("employee")}.`, `3. Vendor/Contractual: ${num("vendor")}.`, `4. Foreigner Status: ${String(num("foreigner")).padStart(2,"0")}.`, `5. Module Status: Active (${num("active")}), Inactive (${num("inactive")}) & Module Installing (${num("installing")}).`, "6. FG Shipment:"];
  [...$("zones").querySelectorAll(".zone-card")].forEach(card => {
    const zone = card.querySelector(".zone-name").value;
    const combined = new Map();
    [...card.querySelectorAll(".destination-row")].forEach(row => {
      const name = row.querySelector(".dest-name").value.trim();
      const trucks = Math.max(0, Number(row.querySelector(".dest-trucks").value) || 0);
      if (!name || trucks <= 0) return;
      const key = normalizeDestination(name);
      if (combined.has(key)) combined.get(key).trucks += trucks;
      else combined.set(key, {name, trucks});
    });
    const dests = [...combined.values()];
    const total = dests.reduce((sum,d) => sum+d.trucks,0);
    card.querySelector(".zone-total").value = total;
    if (!total) { lines.push(`${zone}: Nil.`); return; }
    const detail = dests.map(d => `${d.name} ${String(d.trucks).padStart(2,"0")}x Truck${d.trucks===1?"":"s"}`).join(", ").replace(/, ([^,]*)$/, " & $1");
    lines.push(`${zone}: Out ${total}x Trucks (${detail})`);
  });
  return lines.join("\n");
}
function updatePreview() { $("preview").textContent = buildReport(); }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function downloadWord() {
  updatePreview(); const report = buildReport();
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;color:#172b40;margin:36px}.head{display:flex;align-items:center;border-bottom:3px solid #1769aa;padding-bottom:14px;margin-bottom:22px}.logo{font-weight:bold;font-size:27px;letter-spacing:-2px;color:#102b46;margin-right:18px}.company{font-size:11px;font-weight:bold;letter-spacing:1px;color:#28465f}.subtitle{font-size:20px;font-weight:bold;margin-top:5px}pre{font:11pt/1.75 Arial,sans-serif;white-space:pre-wrap}</style></head><body><div class="head"><div class="logo">BAT</div><div><div class="company">BRITISH AMERICAN TOBACCO BANGLADESH</div><div class="subtitle">Morning Report</div></div></div><pre>${escapeHtml(report)}</pre></body></html>`;
  const blob = new Blob(["\ufeff",html],{type:"application/msword"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=`BATB_Morning_Report_${$("reportDate").value||"report"}.doc`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
numberIds.forEach(id=>attachNumber($(id)));
$("reportDate").addEventListener("input",updatePreview);
$("generateBtn").addEventListener("click",downloadWord);
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(buildReport());$("copyBtn").textContent="Copied!";}catch{$("copyBtn").textContent="Copy not available";}});
$("resetBtn").addEventListener("click",()=>{numberIds.forEach(id=>$(id).value="");$("reportDate").value=new Date().toISOString().slice(0,10);$("zones").innerHTML="";fixedZones.forEach(addFixedZone);updatePreview();});
$("reportDate").value=new Date().toISOString().slice(0,10); fixedZones.forEach(addFixedZone); updatePreview();
