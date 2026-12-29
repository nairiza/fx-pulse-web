import { validateConversionInput, validateRatesPayload } from "./validator.js";

export function convertAmount(rawAmount, fromCode, toCode, rateBundle) {
  const input = validateConversionInput(rawAmount, fromCode, toCode);
  if (!input.valid) {
    throw new Error(input.error);
  }

  if (!validateRatesPayload(rateBundle)) {
    throw new Error("No hay tasas válidas disponibles para calcular.");
  }

  const fromRate = rateBundle.rates[input.from];
  const toRate = rateBundle.rates[input.to];
  const unitRate = toRate / fromRate;
  const converted = input.amount * unitRate;

  return {
    amount: input.amount,
    from: input.from,
    to: input.to,
    unitRate,
    converted,
    rateUpdatedAt: rateBundle.updatedAt,
  };
}

export function formatMoney(value, currencyCode, locale = "es-PE") {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: currencyCode === "JPY" ? 0 : 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currencyCode}`;
  }
}
