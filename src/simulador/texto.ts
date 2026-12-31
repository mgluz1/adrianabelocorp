import { formatarReais, type Opcao } from './calc.ts';

/** Texto levado pelo botão "Copiar simulação". */
export function textoSimulacao(valor: number, opcoes: Opcao[]): string {
  return [
    'Adriana Belocorp | Simulação de plano programado',
    `Valor do plano: ${formatarReais(valor)}`,
    '',
    ...opcoes.map((o) => `${o.prazo}x de ${formatarReais(o.parcela)} (total ${formatarReais(o.soma)})`),
    '',
    'Estimativa sujeita a alterações. O total não inclui a entrada.',
  ].join('\n');
}
