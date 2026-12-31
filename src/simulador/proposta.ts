import { formatarReais, type Opcao } from './calc.ts';

export type DadosProposta = {
  valor: number;
  entrada: number | null;
  cliente: string;
  procedimento: string;
  observacao: string;
  /** Só as opções escolhidas para a proposta. */
  opcoes: Opcao[];
  /** Prazo da opção em destaque. */
  destaque: number | null;
};

// Textos tirados da própria landing e da tabela de taxas. A carência e o percentual
// estão entre as pendências de confirmação em REDESIGN.md.
export const CONDICOES = [
  'Pagamento programado no boleto bancário.',
  'O procedimento é liberado após a carência ou o pagamento de um percentual, geralmente 50%.',
  'Valores sujeitos a alterações. As condições válidas são as do contrato.',
];

/** Texto da proposta no formato do WhatsApp (asteriscos viram negrito). */
export function textoProposta(d: DadosProposta): string {
  const cliente = d.cliente.trim();
  const observacao = d.observacao.trim();
  const destaque = d.opcoes.find((o) => o.prazo === d.destaque);
  const demais = d.opcoes.filter((o) => o !== destaque);

  const linhas = [
    '*Adriana Belocorp | Proposta de Plano Programado*',
    '',
    cliente ? `Olá, ${cliente}! Segue a sua simulação.` : 'Olá! Segue a sua simulação.',
    '',
  ];
  if (d.procedimento) linhas.push(`Procedimento: ${d.procedimento}`);
  linhas.push(`Valor do plano: ${formatarReais(d.valor)}`);
  if (d.entrada) linhas.push(`Entrada: ${formatarReais(d.entrada)}`);

  if (destaque) {
    linhas.push('', `*Opção em destaque: ${destaque.prazo}x de ${formatarReais(destaque.parcela)}*`);
  }
  if (demais.length) {
    linhas.push('', destaque ? 'Outras opções:' : 'Opções de parcelamento:');
    linhas.push(...demais.map((o) => `• ${o.prazo}x de ${formatarReais(o.parcela)}`));
  }
  if (observacao) linhas.push('', `Observação: ${observacao}`);
  linhas.push('', ...CONDICOES);

  return linhas.join('\n');
}
