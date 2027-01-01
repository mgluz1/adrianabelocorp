// Cálculo do Plano Programado. As taxas totais foram inferidas das simulações reais de
// R$ 20 mil e R$ 25 mil (22 parcelas reproduzidas). Confirmar com a tabela oficial.
// `porMil`: taxa total em milésimos (335 = 33,5%), para a conta ser feita só com inteiros.
export const TABELA = [
  { prazo: 12, porMil: 335 },
  { prazo: 18, porMil: 360 },
  { prazo: 24, porMil: 370 },
  { prazo: 36, porMil: 410 },
  { prazo: 48, porMil: 445 },
  { prazo: 60, porMil: 480 },
  { prazo: 72, porMil: 535 },
  { prazo: 84, porMil: 550 },
  { prazo: 96, porMil: 570 },
  { prazo: 108, porMil: 585 },
  { prazo: 120, porMil: 600 },
] as const;

// Valores de plano oferecidos, em reais: de mil em mil (18.000, 19.000…), nunca 20.500.
export const PLANO_MINIMO = 2_000;
export const PLANO_MAXIMO = 100_000;
export const PLANO_PASSO = 1_000;
export const planoValido = (valor: number) => valor >= PLANO_MINIMO && valor <= PLANO_MAXIMO && valor % PLANO_PASSO === 0;
export const arredondarPlano = (valor: number) =>
  Math.min(PLANO_MAXIMO, Math.max(PLANO_MINIMO, Math.round(valor / PLANO_PASSO) * PLANO_PASSO));

// Entradas informadas nos dois exemplos de 30/12/2026. Não extrapolar.
const ENTRADAS_DE_REFERENCIA = new Map<number, number>([
  [20_000, 1_000],
  [25_000, 1_200],
]);

export function entradaReferencia(valor: number): number | null {
  return ENTRADAS_DE_REFERENCIA.get(valor) ?? null;
}

export type Opcao = {
  prazo: number;
  /** Valor de cada parcela, em reais inteiros. */
  parcela: number;
};

export function simular(valor: number): Opcao[] {
  const centavos = Math.round(valor * 100);
  if (!Number.isFinite(centavos) || centavos <= 0) return [];

  return TABELA.map(({ prazo, porMil }) => {
    const numerador = centavos * (1000 + porMil);
    const denominador = prazo * 100_000;
    // Arredonda para o real mais próximo (meio para cima), sem erro de ponto flutuante.
    const parcela = Math.floor((2 * numerador + denominador) / (2 * denominador));
    return { prazo, parcela };
  });
}

/** Lê "25000", "25.000", "R$ 25.000,50" ou "1200.5". Devolve null se o texto for ambíguo. */
export function parseValor(texto: string): number | null {
  let t = texto.replace(/R\$|\s/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{0,2})?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d+,\d{0,2}$/.test(t)) t = t.replace(',', '.');
  else if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Number(t);
}

export function formatarReais(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
