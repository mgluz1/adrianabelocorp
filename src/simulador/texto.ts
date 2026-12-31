import { WHATSAPP_URL } from '../content.ts';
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

/** Conversa com a Adriana já preenchida com o plano e o prazo escolhidos. */
export function linkWhatsApp(valor: number, opcao: Opcao): string {
  const mensagem = `Olá, Adriana! Fiz uma simulação no site: plano de ${formatarReais(valor)} em ${opcao.prazo}x de ${formatarReais(opcao.parcela)}. Quero entender as condições.`;
  return `${WHATSAPP_URL}?text=${encodeURIComponent(mensagem)}`;
}
