import { sealRecord, verifyRecord } from "./integrity.js";
import { validateRatesPayload } from "./validator.js";

const CACHE_KEY = "fx_pulse_rates_cache_v1";

export async function saveRatesCache(rateBundle) {
  if (!validateRatesPayload(rateBundle)) {
    throw new Error("No se puede guardar un paquete de tasas inválido.");
  }
  const sealed = await sealRecord(rateBundle);
  localStorage.setItem(CACHE_KEY, JSON.stringify(sealed));
  return rateBundle;
}

export async function loadRatesCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const sealed = JSON.parse(raw);
    const intact = await verifyRecord(sealed);
    if (!intact || !validateRatesPayload(sealed.data)) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return sealed.data;
  } catch {
    localStorage.removeItem(CACHE_KEY);
    return null;
  }
}
