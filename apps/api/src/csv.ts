// Célula de planilha segura: texto que começa com = + - @ viraria fórmula no Excel.
// Adaptado de server/csv.mjs do ZapFlow (MIT, © 2026 Matheus Mongarde; ver THIRD_PARTY_NOTICES.md).
const NUMERO = /^[+-]?\d[\d.,\s]*$/;

function celula(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  const seguro = /^[=+\-@\t\r]/.test(s) && !NUMERO.test(s) ? `'${s}` : s;
  return /["\n\r;,]/.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro;
}

/** Com BOM e ponto e vírgula, abre certo no Excel em português. */
export const csv = (linhas: unknown[][]) => `\uFEFF${linhas.map((l) => l.map(celula).join(';')).join('\r\n')}`;
