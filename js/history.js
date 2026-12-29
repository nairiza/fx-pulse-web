import { sealRecord, verifyRecord } from "./integrity.js";

const HISTORY_KEY = "fx_pulse_history_v1";
const MAX_ITEMS = 25;

export async function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];

    const sealed = JSON.parse(raw);
    const intact = await verifyRecord(sealed);
    if (!intact || !Array.isArray(sealed.data)) {
      localStorage.removeItem(HISTORY_KEY);
      return [];
    }

    return sealed.data;
  } catch {
    localStorage.removeItem(HISTORY_KEY);
    return [];
  }
}

export async function appendHistory(entry) {
  const current = await loadHistory();
  const updated = [entry, ...current].slice(0, MAX_ITEMS);
  const sealed = await sealRecord(updated);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(sealed));
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
  return [];
}
