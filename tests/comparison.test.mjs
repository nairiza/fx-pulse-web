import assert from "node:assert/strict";
import { getInverseRate, buildComparisonRows } from "../js/comparison.js";

const SAMPLE_BUNDLE = {
  base: "USD",
  updatedAt: "2026-12-29T00:00:00Z",
  rates: {
    PEN: 4.0,
    USD: 1,
    EUR: 0.9,
    MXN: 20,
    COP: 4000,
    CLP: 950,
    ARS: 1000,
    BRL: 6,
    GBP: 0.8,
    JPY: 150,
  },
};

function runComparisonTests() {
  assert.equal(getInverseRate(4), 0.25);
  assert.throws(() => getInverseRate(0));
  assert.throws(() => getInverseRate(-2));

  const rows = buildComparisonRows("USD", "PEN", SAMPLE_BUNDLE, [1, 10, 100]);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].output, 4);
  assert.equal(rows[2].output, 400);

  console.log("OK: Pruebas de tasa inversa y tabla comparativa superadas.");
}

runComparisonTests();
