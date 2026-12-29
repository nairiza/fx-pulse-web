import assert from "node:assert/strict";
import { validateConversionInput, validateRatesPayload } from "../js/validator.js";
import { convertAmount, formatMoney } from "../js/converter.js";

const SAMPLE_BUNDLE = {
  base: "USD",
  updatedAt: "2026-12-29T00:00:00Z",
  rates: {
    PEN: 3.75,
    USD: 1,
    EUR: 0.92,
    MXN: 20.1,
    COP: 4350,
    CLP: 980,
    ARS: 1020,
    BRL: 6.1,
    GBP: 0.79,
    JPY: 157,
  },
};

function runCoreTests() {
  // 1. Validación de entradas correctas
  const check = validateConversionInput("100", "USD", "PEN");
  assert.equal(check.valid, true);
  assert.equal(check.amount, 100);

  // 2. Validación de paquete de tasas
  assert.equal(validateRatesPayload(SAMPLE_BUNDLE), true);

  // 3. Conversión directa y cruzada
  const usdToPen = convertAmount(100, "USD", "PEN", SAMPLE_BUNDLE);
  assert.equal(usdToPen.converted, 375);

  const penToEur = convertAmount(375, "PEN", "EUR", SAMPLE_BUNDLE);
  assert.ok(Math.abs(penToEur.converted - 92) < 1e-9);

  // 4. Formato de moneda
  const formatted = formatMoney(375, "PEN");
  assert.ok(formatted.includes("375"));

  console.log("OK: Pruebas principales de validación y conversión superadas.");
}

runCoreTests();
