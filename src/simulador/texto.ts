import { WHATSAPP_URL } from '../content.ts';
import { entradaReferencia, formatarReais, type Opcao } from './calc.ts';

/** Texto levado pelo botão "Copiar simulação". */
export function textoSimulacao(valor: number, opcoes: Opcao[]): string {
  const entrada = entradaReferencia(valor);
  return [
    'Adriana Belocorp | Simulação de plano programado',
    `Valor do plano: ${formatarReais(valor)}`,
    '',
    ...opcoes.map((o) => `${o.prazo}x de ${formatarReais(o.parcela)} (total ${formatarReais(o.soma)})`),
    '',
    `Entrada de referência: ${entrada === null ? 'a confirmar com a Adriana' : formatarReais(entrada) + ' (sujeita à confirmação)'}`,
    'Estimativa preliminar. O total das parcelas não inclui a entrada. Confirme os valores, taxas, prazos e regras de liberação.'
  ].join('\n');
}

/** Conversa com a Adriana já preenchida com o plano e o prazo escolhidos. */
export function linkWhatsApp(valor: number, opcao: Opcao): string {
  const entrada = entradaReferencia(valor);
  const mensagem = `Olá, Adriana! Fiz uma simulação no site: plano de ${formatarReais(valor)} em ${opcao.prazo}x de ${formatarReais(opcao.parcela)}. Entrada de referência: ${entrada === null ? 'a confirmar' : formatarReais(entrada)}. Gostaria de confirmar a proposta e os prazos de liberação.`;
  return `${WHATSAPP_URL}?text=${encodeURIComponent(mensagem)}`;
}

