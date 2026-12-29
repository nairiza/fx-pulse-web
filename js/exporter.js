import { sealRecord } from "./integrity.js";

export async function buildExportDocument(history) {
  const payload = {
    schema: "fx-pulse-export/v1",
    exportedAt: new Date().toISOString(),
    totalConversions: history.length,
    conversions: history,
  };
  return sealRecord(payload);
}

export async function downloadHistoryJson(history) {
  const doc = await buildExportDocument(history);
  const blob = new Blob([JSON.stringify(doc, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `fx-pulse-history-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
