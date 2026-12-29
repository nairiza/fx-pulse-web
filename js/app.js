import { CURRENCIES } from "./currencies.js";
import { fetchLiveRates } from "./api.js";
import { convertAmount, formatMoney } from "./converter.js";
import { saveRatesCache, loadRatesCache } from "./cache.js";
import { loadHistory, appendHistory, clearHistory } from "./history.js";
import { downloadHistoryJson } from "./exporter.js";
import { QUICK_AMOUNTS } from "./quick-amounts.js";
import { getInverseRate, buildComparisonRows } from "./comparison.js";

const connectionBadge = document.getElementById("connectionBadge");
const amountInput = document.getElementById("amountInput");
const quickAmountsBar = document.getElementById("quickAmountsBar");
const fromSelect = document.getElementById("fromSelect");
const toSelect = document.getElementById("toSelect");
const swapBtn = document.getElementById("swapBtn");
const convertBtn = document.getElementById("convertBtn");
const refreshBtn = document.getElementById("refreshBtn");
const statusMsg = document.getElementById("statusMsg");
const resultMain = document.getElementById("resultMain");
const rateMeta = document.getElementById("rateMeta");
const inverseMeta = document.getElementById("inverseMeta");
const thFrom = document.getElementById("thFrom");
const thTo = document.getElementById("thTo");
const comparisonBody = document.getElementById("comparisonBody");
const exportBtn = document.getElementById("exportBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const historyList = document.getElementById("historyList");

let activeRates = null;

function setStatus(text, type = "") {
  statusMsg.textContent = text;
  statusMsg.className = `status-msg ${type}`.trim();
}

function setBadge(text, mode = "") {
  connectionBadge.textContent = text;
  connectionBadge.className = `badge ${mode}`.trim();
}

function populateSelects() {
  for (const currency of CURRENCIES) {
    const label = `${currency.code} — ${currency.name}`;
    fromSelect.add(new Option(label, currency.code));
    toSelect.add(new Option(label, currency.code));
  }
  fromSelect.value = "USD";
  toSelect.value = "PEN";
}

function renderQuickAmounts() {
  quickAmountsBar.innerHTML = "";
  for (const val of QUICK_AMOUNTS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "amount-chip";
    btn.textContent = String(val);
    btn.addEventListener("click", () => {
      amountInput.value = String(val);
      handleConvert();
    });
    quickAmountsBar.appendChild(btn);
  }
}

function renderComparisonTable(fromCode, toCode) {
  if (!activeRates) return;
  thFrom.textContent = fromCode;
  thTo.textContent = toCode;
  comparisonBody.innerHTML = "";

  const rows = buildComparisonRows(fromCode, toCode, activeRates);
  for (const row of rows) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${formatMoney(row.input, row.from)}</td>
      <td>${formatMoney(row.output, row.to)}</td>
    `;
    comparisonBody.appendChild(tr);
  }
}

function renderHistory(items) {
  historyList.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("li");
    empty.className = "history-meta";
    empty.textContent = "Sin conversiones recientes.";
    historyList.appendChild(empty);
    return;
  }

  for (const item of items) {
    const li = document.createElement("li");
    li.className = "history-item";
    const time = new Date(item.createdAt).toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit",
    });
    li.innerHTML = `
      <div>
        <strong>${formatMoney(item.amount, item.from)} → ${formatMoney(item.converted, item.to)}</strong>
        <div class="history-meta">1 ${item.from} = ${item.unitRate.toFixed(4)} ${item.to}</div>
      </div>
      <span class="history-meta">${time}</span>
    `;
    historyList.appendChild(li);
  }
}

async function syncRates(forceLive = false) {
  setBadge("Actualizando…");
  try {
    const live = await fetchLiveRates("USD");
    activeRates = await saveRatesCache(live);
    setBadge("En vivo", "online");
    if (forceLive) setStatus("Tasas actualizadas en tiempo real.", "ok");
    return true;
  } catch (err) {
    const cached = await loadRatesCache();
    if (cached) {
      activeRates = cached;
      setBadge("Respaldo local", "cached");
      setStatus("Sin conexión a la API; usando último respaldo guardado.", "");
      return true;
    }
    setBadge("Sin conexión");
    setStatus(err.message || "No se pudieron obtener las tasas de cambio.", "error");
    return false;
  }
}

async function handleConvert() {
  if (!activeRates) {
    const ok = await syncRates();
    if (!ok) return;
  }

  try {
    const result = convertAmount(
      amountInput.value,
      fromSelect.value,
      toSelect.value,
      activeRates
    );

    const inverse = getInverseRate(result.unitRate);
    resultMain.textContent = `${formatMoney(result.amount, result.from)} = ${formatMoney(result.converted, result.to)}`;
    rateMeta.textContent = `1 ${result.from} = ${result.unitRate.toFixed(4)} ${result.to} · Actualizado: ${result.rateUpdatedAt}`;
    inverseMeta.textContent = `Tasa inversa: 1 ${result.to} = ${inverse.toFixed(4)} ${result.from}`;

    renderComparisonTable(result.from, result.to);

    const updated = await appendHistory({
      ...result,
      createdAt: new Date().toISOString(),
    });
    renderHistory(updated);
    setStatus("Conversión realizada.", "ok");
  } catch (err) {
    setStatus(err.message || "Error al convertir.", "error");
  }
}

function swapCurrencies() {
  const prevFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = prevFrom;
  handleConvert();
}

swapBtn.addEventListener("click", swapCurrencies);
convertBtn.addEventListener("click", handleConvert);
amountInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleConvert();
});

document.addEventListener("keydown", (e) => {
  if (e.altKey && e.key.toLowerCase() === "s") {
    e.preventDefault();
    swapCurrencies();
  }
});

refreshBtn.addEventListener("click", async () => {
  const ok = await syncRates(true);
  if (ok) handleConvert();
});

exportBtn.addEventListener("click", async () => {
  const items = await loadHistory();
  if (!items.length) {
    setStatus("No hay conversiones para exportar.", "error");
    return;
  }
  await downloadHistoryJson(items);
  setStatus("Historial exportado en JSON.", "ok");
});

clearHistoryBtn.addEventListener("click", () => {
  renderHistory(clearHistory());
  setStatus("Historial limpiado.", "ok");
});

async function init() {
  populateSelects();
  renderQuickAmounts();
  renderHistory(await loadHistory());
  const ok = await syncRates();
  if (ok) await handleConvert();
}

init();
