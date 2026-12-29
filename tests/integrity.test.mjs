import assert from "node:assert/strict";
import { validateConversionInput, validateRatesPayload } from "../js/validator.js";
import { sealRecord, verifyRecord } from "../js/integrity.js";

async function runIntegrityTests() {
  // Entradas vacías, negativas, extremas o monedas inválidas
  assert.equal(validateConversionInput("", "USD", "PEN").valid, false);
  assert.equal(validateConversionInput(null, "USD", "PEN").valid, false);
  assert.equal(validateConversionInput(-50, "USD", "PEN").valid, false);
  assert.equal(validateConversionInput(0, "USD", "PEN").valid, false);
  assert.equal(validateConversionInput(1e15, "USD", "PEN").valid, false);
  assert.equal(validateConversionInput(10, "XXX", "PEN").valid, false);

  // Paquete de tasas incompleto o corrupto
  assert.equal(validateRatesPayload(null), false);
  assert.equal(validateRatesPayload({ base: "USD", rates: { USD: 1 } }), false);

  // Sello y verificación interna SHA-256
  const payload = { from: "USD", to: "PEN", amount: 50, converted: 187.5 };
  const sealed = await sealRecord(payload);
  assert.equal(sealed.integrity.alg, "SHA-256");
  assert.equal(sealed.integrity.digest.length, 64);
  assert.equal(await verifyRecord(sealed), true);

  // Detección de manipulación (tampering)
  const tampered = { ...sealed, data: { ...sealed.data, converted: 999 } };
  assert.equal(await verifyRecord(tampered), false);

  console.log("OK: Pruebas de casos borde e integridad interna SHA-256 superadas.");
}

runIntegrityTests();
