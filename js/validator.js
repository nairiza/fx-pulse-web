import { CURRENCY_CODES } from "./currencies.js";

const MAX_AMOUNT = 1e12;

export function validateConversionInput(rawAmount, fromCode, toCode) {
  if (rawAmount === null || rawAmount === undefined || String(rawAmount).trim() === "") {
    return { valid: false, error: "Ingresa un monto para convertir." };
  }

  const amount = Number(rawAmount);
  if (!Number.isFinite(amount)) {
    return { valid: false, error: "El monto debe ser un número válido." };
  }

  if (amount <= 0) {
    return { valid: false, error: "El monto debe ser mayor que cero." };
  }

  if (amount > MAX_AMOUNT) {
    return { valid: false, error: "El monto excede el límite permitido." };
  }

  if (!CURRENCY_CODES.has(fromCode) || !CURRENCY_CODES.has(toCode)) {
    return { valid: false, error: "Moneda de origen o destino no soportada." };
  }

  return { valid: true, amount, from: fromCode, to: toCode };
}

export function validateRatesPayload(payload) {
  if (!payload || typeof payload !== "object") return false;
  if (typeof payload.base !== "string" || !CURRENCY_CODES.has(payload.base)) return false;
  if (!payload.rates || typeof payload.rates !== "object") return false;

  for (const code of CURRENCY_CODES) {
    const val = payload.rates[code];
    if (typeof val !== "number" || !Number.isFinite(val) || val <= 0) {
      return false;
    }
  }
  return true;
}
