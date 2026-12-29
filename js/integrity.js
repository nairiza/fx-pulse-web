/**
 * Capa interna de integridad con SHA-256 (Web Crypto API).
 * Firma y verifica estructuras almacenadas o exportadas sin exponer detalles técnicos en UI.
 */
export async function computeDigest(payload) {
  if (payload === null || payload === undefined) {
    throw new Error("Payload inválido para verificación de integridad.");
  }
  const serialized = typeof payload === "string" ? payload : JSON.stringify(payload);
  const bytes = new TextEncoder().encode(serialized);
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function sealRecord(data) {
  const digest = await computeDigest(data);
  return { data, integrity: { alg: "SHA-256", digest } };
}

export async function verifyRecord(sealed) {
  if (!sealed || typeof sealed !== "object" || !sealed.integrity?.digest) {
    return false;
  }
  try {
    const expected = await computeDigest(sealed.data);
    return expected === sealed.integrity.digest;
  } catch {
    return false;
  }
}
