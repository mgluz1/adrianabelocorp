import { arredondarPlano, parseValor } from '@adriana/simulator';

export const reais = (centavos: number) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: centavos % 100 ? 2 : 0 });

/** Campo vazio = null. Texto que não é valor vira erro legível. */
export function lerCentavos(texto: FormDataEntryValue | null): number | null {
  const t = String(texto ?? '').trim();
  if (!t) return null;
  const v = parseValor(t);
  if (v === null) throw new Error(`"${t}" não é um valor válido. Escreva como 25.000 ou 1.200,50.`);
  return Math.round(v * 100);
}
export const paraCampo = (centavos: number | null | undefined) => (centavos == null ? '' : (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: centavos % 100 ? 2 : 0 }));

/** Ao sair do campo, "20.500" vira "21.000": o plano só existe de mil em mil. */
export const redondo = (texto: string) => {
  const v = parseValor(texto);
  return v ? paraCampo(arredondarPlano(v) * 100) : texto;
};
export const DICA_PLANO = 'De mil em mil, de R$ 2 mil a R$ 100 mil.';

/** "5,5" → 550 pontos-base. */
export function lerPercentual(texto: FormDataEntryValue | null): number | null {
  const t = String(texto ?? '').replace('%', '').trim();
  if (!t) return null;
  if (!/^\d{1,3}([.,]\d{1,2})?$/.test(t) || Number(t.replace(',', '.')) > 100) throw new Error('Informe a comissão em %, de 0 a 100.');
  return Math.round(Number(t.replace(',', '.')) * 100);
}
export const percentual = (bp: number) => `${(bp / 100).toLocaleString('pt-BR')}%`;

/** Data só com dia ("2027-01-31"), sem escorregar pelo fuso. */
export const dia = (iso: string) => iso.split('-').reverse().join('/');
export const quando = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

const p2 = (n: number) => String(n).padStart(2, '0');
export const diaLocal = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const horaLocal = (d: Date) => `${diaLocal(d)}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
export const daquiA = (dias: number, hora?: number) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  if (hora !== undefined) d.setHours(hora, 0, 0, 0);
  return d;
};

export function haQuanto(iso: string): string {
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return dias <= 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`;
}
export function rotuloDoDia(iso: string): string {
  const d = diaLocal(new Date(iso));
  const hora = new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (d === diaLocal(new Date())) return `Hoje, ${hora}`;
  if (d === diaLocal(daquiA(1))) return `Amanhã, ${hora}`;
  return `${d.slice(8)}/${d.slice(5, 7)}, ${hora}`;
}
export const linkWhats = (telefone: string, texto: string) => `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;
