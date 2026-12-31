// O mesmo celular brasileiro chega com ou sem 55 e com ou sem o 9.
// Adaptado de server/telefone.mjs do ZapFlow (MIT, © 2026 Matheus Mongarde; ver THIRD_PARTY_NOTICES.md).

export const digitos = (v: string) => v.replace(/\D/g, '');
const DDD = /^[1-9][1-9]$/;

/** Formato guardado: 55 + DDD + número. Número com "+" de outro país fica como foi digitado. */
export function normalizarTelefone(bruto: string): string | null {
  const texto = bruto.trim();
  let d = digitos(texto);
  if (texto.startsWith('+') && !d.startsWith('55')) return d.length >= 8 && d.length <= 15 ? d : null;
  if (/^0[1-9][1-9]/.test(d)) d = d.slice(1);
  if (d.length === 10 || d.length === 11) d = `55${d}`;
  if (!d.startsWith('55') || !DDD.test(d.slice(2, 4)) || (d.length !== 12 && d.length !== 13)) return null;
  if (d.length === 13 && d[4] !== '9') return null;
  // Celular antigo sem o 9: guarda com o 9, que é como as pessoas digitam.
  if (d.length === 12 && /[6-9]/.test(d[4])) d = `${d.slice(0, 4)}9${d.slice(4)}`;
  return d;
}

export function formatarTelefone(d: string): string {
  const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(d);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : `+${d}`;
}
