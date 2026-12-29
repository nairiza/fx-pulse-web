import { convertAmount } from "./converter.js";

export const COMPARISON_STEPS = [1, 10, 50, 100, 500];

export function getInverseRate(unitRate) {
  if (typeof unitRate !== "number" || !Number.isFinite(unitRate) || unitRate <= 0) {
    throw new Error("Tasa unitaria inválida para calcular inversa.");
  }
  return 1 / unitRate;
}

export function buildComparisonRows(fromCode, toCode, rateBundle, steps = COMPARISON_STEPS) {
  return steps.map((step) => {
    const res = convertAmount(step, fromCode, toCode, rateBundle);
    return {
      input: step,
      output: res.converted,
      from: fromCode,
      to: toCode,
    };
  });
}
