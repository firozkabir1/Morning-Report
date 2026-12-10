const $ = id => document.getElementById(id);
const fixedZones = ["Savar Factory", "Tejgaon WH", "Ashulia WH", "LMS WH"];
const zoneClasses = ["zone-savar", "zone-tejgaon", "zone-ashulia", "zone-lms"];
const numberIds = ["management", "employee", "vendor", "foreigner", "active", "inactive", "installing"];

function attachNumber(input) {
  input.addEventListener("focus", () => { if (input.value === "0") input.value = ""; });
  input.addEventListener("input", () => {
    if (input.value.length > 1 && input.value.startsWith("0")) input.value = String(Number(input.value));
    updatePreview();
  });
}

function normalizeName(value) {
  return value.trim().replace(/\s+/g, " ");
}

function findSuggestedDestination(value) {
  const typed = normalizeName(value).toLowerCase();
  if (!typed) return "";
  const options = [...$("destinationOptions").options].map(option => option.value);
  return options.find(name => name.toLowerCase() === typed)
    || options.find(name => name.toLowerCase().startsWith(typed))
    || "";
}

function makeDestinationEditor(card) {
  const editor = document.createElement("div");
  editor.className = "destination-editor";
  editor.innerHTML = `
    <label class="field">Sub-destination
      <input class="dest-name" type="text" list="destinationOptions" autocomplete="off" placeholder="Type destination (e.g. Dh)">
    </label>
    <label class="field">Trucks
      <input class="dest-trucks" type="number" min="1" step="1" inputmode="numeric" placeholder="0">
    </label>
    <button class="add-destination" type="button">＋ Add</button>
  `;

  const nameInput = editor.querySelector(".dest-name");
  const trucksInput = editor.querySelector(".dest-trucks");
  const addButton = editor.querySelector(".add-destination");

  function addCurrentDestination() {
    const name = normalizeName(nameInput.value);
    const trucks = Math.floor(Number(trucksInput.value));
    if (!name || !Number.isFinite(trucks) || trucks < 1) {
      if (!name) nameInput.focus();
      else trucksInput.focus();
      return;
    }
    addDestinationChip(card, name, trucks);
    nameInput.value = "";
    trucksInput.value = "";
    nameInput.focus();
    updatePreview();
  }

  nameInput.addEventListener("input", updatePreview);
  nameInput.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const suggested = findSuggestedDestination(nameInput.value);
    if (suggested) {
      nameInput.value = suggested;
      trucksInput.focus();
    } else if (normalizeName(nameInput.value)) {
      trucksInput.focus();
    }
  });
  trucksInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      addCurrentDestination();
    }
  });
  attachNumber(trucksInput);
  addButton.addEventListener("click", addCurrentDestination);
  return editor;
}

function addDestinationChip(card, name, trucks) {
  const chips = card.querySelector(".destination-chips");
  const existing = [...chips.querySelectorAll(".destination-chip")]
    .find(chip => chip.dataset.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    const total = Number(existing.dataset.trucks) + trucks;
    existing.dataset.trucks = String(total);
    existing.querySelector(".chip-label").textContent = `${existing.dataset.name} ${String(total).padStart(2, "0")}`;
  } else {
    const chip = document.createElement("span");
    chip.className = "destination-chip";
    chip.dataset.name = name;
    chip.dataset.trucks = String(trucks);
    chip.innerHTML = `<span class="chip-label"></span><button type="button" class="remove-chip" aria-label="Remove destination">×</button>`;
    chip.querySelector(".chip-label").textContent = `${name} ${String(trucks).padStart(2, "0")}`;
    chip.querySelector(".remove-chip").addEventListener("click", () => {
      chip.remove();
      updatePreview();
    });
    chips.appendChild(chip);
  }
  updateZoneTotal(card);
}

function updateZoneTotal(card) {
  const total = [...card.querySelectorAll(".destination-chip")]
    .reduce((sum, chip) => sum + Number(chip.dataset.trucks || 0), 0);
  card.querySelector(".zone-total").value = total;
}

function addFixedZone(name, index) {
  const card = document.createElement("section");
  card.className = `zone-card ${zoneClasses[index]}`;
  card.innerHTML = `
    <div class="zone-head"><strong>${name}</strong><span class="zone-dot" aria-hidden="true"></span></div>
    <div class="zone-fields">
      <div class="zone-name-display"><span>Zone</span><strong class="zone-name">${name}</strong></div>
      <label class="field">Total Trucks Out<input class="zone-total" type="number" value="0" readonly></label>
    </div>
    <div class="destination-chips" aria-live="polite"></div>
  `;
  card.appendChild(makeDestinationEditor(card));
  $("zones").appendChild(card);
}

function num(id) { return Math.max(0, Number($(id).value) || 0); }
function localDateISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateText() {
  const value = $("reportDate").value;
  if (!value) return "Not selected";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function buildReport() {
  const lines = [
    "Morning Report",
    `Date: ${dateText()}`,
    "",
    `1. BATB Management: ${num("management")}.`,
    `2. BATB Employee: ${num("employee")}.`,
    `3. Vendor/Contractual: ${num("vendor")}.`,
    `4. Foreigner Status: ${String(num("foreigner")).padStart(2, "0")}.`,
    `5. Module Status: Active (${num("active")}), Inactive (${num("inactive")}) & Module Installing (${num("installing")}).`,
    "6. FG Shipment:"
  ];

  [...$("zones").querySelectorAll(".zone-card")].forEach(card => {
    const zone = card.querySelector(".zone-name").textContent;
    const destinations = [...card.querySelectorAll(".destination-chip")].map(chip => ({
      name: chip.dataset.name,
      trucks: Number(chip.dataset.trucks)
    })).filter(item => item.name && item.trucks > 0);

    const total = destinations.reduce((sum, item) => sum + item.trucks, 0);
    card.querySelector(".zone-total").value = total;
    if (!total) {
      lines.push(`${zone}: Nil.`);
      return;
    }
    const detail = destinations
      .map(item => `${item.name} ${String(item.trucks).padStart(2, "0")}x Truck${item.trucks === 1 ? "" : "s"}`)
      .join(", ").replace(/, ([^,]*)$/, " & $1");
    lines.push(`${zone}: Out ${total}x Trucks (${detail})`);
  });
  return lines.join("\n");
}

function updatePreview() {
  $("preview").textContent = buildReport();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function downloadWord() {
  updatePreview();
  const report = buildReport();
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:Arial,sans-serif;color:#172b40;margin:36px}
    h1{font-size:20px;border-bottom:2px solid #1769aa;padding-bottom:12px}
    pre{font:11pt/1.75 Arial,sans-serif;white-space:pre-wrap}
  </style></head><body><h1>Morning Report</h1><pre>${escapeHtml(report)}</pre></body></html>`;
  const blob = new Blob(["\ufeff", html], {type: "application/msword"});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `BATB_Morning_Report_${$("reportDate").value || "report"}.doc`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

numberIds.forEach(id => attachNumber($(id)));
$("reportDate").addEventListener("input", updatePreview);
$("generateBtn").addEventListener("click", downloadWord);
$("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(buildReport());
    $("copyBtn").textContent = "Copied!";
  } catch {
    $("copyBtn").textContent = "Copy not available";
  }
});
$("resetBtn").addEventListener("click", () => {
  numberIds.forEach(id => $(id).value = "");
  $("reportDate").value = localDateISO();
  $("zones").innerHTML = "";
  fixedZones.forEach(addFixedZone);
  updatePreview();
});

$("reportDate").value = localDateISO();
fixedZones.forEach(addFixedZone);
updatePreview();
