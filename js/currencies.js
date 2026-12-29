export const CURRENCIES = [
  { code: "PEN", name: "Sol peruano", symbol: "S/" },
  { code: "USD", name: "Dólar estadounidense", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "MXN", name: "Peso mexicano", symbol: "MX$" },
  { code: "COP", name: "Peso colombiano", symbol: "COP$" },
  { code: "CLP", name: "Peso chileno", symbol: "CLP$" },
  { code: "ARS", name: "Peso argentino", symbol: "AR$" },
  { code: "BRL", name: "Real brasileño", symbol: "R$" },
  { code: "GBP", name: "Libra esterlina", symbol: "£" },
  { code: "JPY", name: "Yen japonés", symbol: "¥" },
];

export const CURRENCY_CODES = new Set(CURRENCIES.map((c) => c.code));

export function getCurrencyMeta(code) {
  return CURRENCIES.find((c) => c.code === code) || null;
}
