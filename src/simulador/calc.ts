// Cálculo do Plano Programado. As taxas totais foram inferidas das simulações reais de
// R$ 20 mil e R$ 25 mil (22 parcelas reproduzidas); a taxa ao mês é a divulgada na tabela.
// Confirmar com a tabela oficial antes de tratar como definitivas.
// `porMil`: taxa total em milésimos (335 = 33,5%), para a conta ser feita só com inteiros.
export const TABELA = [
  { prazo: 12, porMil: 335, taxaMes: '2,79%' },
  { prazo: 18, porMil: 360, taxaMes: '2%' },
  { prazo: 24, porMil: 370, taxaMes: '1,54%' },
  { prazo: 36, porMil: 410, taxaMes: '1,14%' },
  { prazo: 48, porMil: 445, taxaMes: '0,93%' },
  { prazo: 60, porMil: 480, taxaMes: '0,80%' },
  { prazo: 72, porMil: 535, taxaMes: '0,74%' },
  { prazo: 84, porMil: 550, taxaMes: '0,65%' },
  { prazo: 96, porMil: 570, taxaMes: '0,59%' },
  { prazo: 108, porMil: 585, taxaMes: '0,54%' },
  { prazo: 120, porMil: 600, taxaMes: '0,50%' },
] as const;

export type Opcao = {
  prazo: number;
  taxaMes: string;
  /** Valor de cada parcela, em reais inteiros. */
  parcela: number;
  /** Parcela × prazo. Não inclui a entrada. */
  soma: number;
};

export function simular(valor: number): Opcao[] {
  const centavos = Math.round(valor * 100);
  if (!Number.isFinite(centavos) || centavos <= 0) return [];

  return TABELA.map(({ prazo, porMil, taxaMes }) => {
    const numerador = centavos * (1000 + porMil);
    const denominador = prazo * 100_000;
    // Arredonda para o real mais próximo (meio para cima), sem erro de ponto flutuante.
    const parcela = Math.floor((2 * numerador + denominador) / (2 * denominador));
    return { prazo, taxaMes, parcela, soma: parcela * prazo };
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
  const casas = Number.isInteger(valor) ? 0 : 2;
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

/** Número para o wa.me, com DDI 55. Devolve null se faltar DDD. */
export function whatsappNumero(texto: string): string | null {
  const digitos = texto.replace(/\D/g, '');
  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) return digitos;
  return null;
}
