import { CURRENCY_CODES } from "./currencies.js";
import { validateRatesPayload } from "./validator.js";

const API_BASE = "https://open.er-api.com/v6/latest";
const TIMEOUT_MS = 8000;

export async function fetchLiveRates(baseCode = "USD") {
  if (!CURRENCY_CODES.has(baseCode)) {
    throw new Error(`Divisa base no soportada: ${baseCode}`);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}/${encodeURIComponent(baseCode)}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status} al consultar tasas.`);
    }

    const json = await response.json();
    if (json.result !== "success" || !json.rates) {
      throw new Error("Respuesta inesperada del proveedor de divisas.");
    }

    const filteredRates = {};
    for (const code of CURRENCY_CODES) {
      filteredRates[code] = Number(json.rates[code]);
    }

    const normalized = {
      base: baseCode,
      updatedAt: json.time_last_update_utc || new Date().toISOString(),
      fetchedAt: new Date().toISOString(),
      rates: filteredRates,
    };

    if (!validateRatesPayload(normalized)) {
      throw new Error("Las tasas recibidas no superaron la validación.");
    }

    return normalized;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Tiempo de espera agotado al consultar las tasas.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
