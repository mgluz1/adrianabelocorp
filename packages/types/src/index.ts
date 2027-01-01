export * from './telefone.ts';

/* ─── Listas fixas ─── */
export const ETAPAS = [
  { id: 'novo', nome: 'Novo lead' },
  { id: 'conversa', nome: 'Em conversa' },
  { id: 'proposta', nome: 'Proposta enviada' },
  { id: 'negociacao', nome: 'Negociação' },
  { id: 'fechado', nome: 'Fechado' },
  { id: 'perdido', nome: 'Perdido' },
] as const;
export type Etapa = (typeof ETAPAS)[number]['id'];
export const nomeDaEtapa = (id: string) => ETAPAS.find((e) => e.id === id)?.nome ?? id;

export const ORIGENS = [
  { id: 'site', nome: 'Site' },
  { id: 'instagram', nome: 'Instagram' },
  { id: 'whatsapp', nome: 'WhatsApp' },
  { id: 'indicacao', nome: 'Indicação' },
  { id: 'anuncio', nome: 'Anúncio' },
  { id: 'outro', nome: 'Outro' },
] as const;
export const nomeDaOrigem = (id: string) => ORIGENS.find((o) => o.id === id)?.nome ?? id;

export const MOTIVOS_DE_PERDA = ['Parcela acima do orçamento', 'Prazo de liberação', 'Fechou com outra empresa', 'Desistiu da cirurgia', 'Não respondeu', 'Outro'] as const;

/** Faixa do plano: R$ 2 mil a R$ 100 mil, em centavos. */
// Limites do que o cadastro e o contrato aceitam. O simulador e a proposta usam os de @adriana/simulator.
export const PLANO_MIN = 200_000;
export const PLANO_MAX = 10_000_000;
export const PRAZOS = [12, 18, 24, 36, 48, 60, 72, 84, 96, 108, 120];

export type Ajustes = {
  /** Percentual padrão da comissão, em pontos-base. null = ainda não informado. */
  comissaoBp: number | null;
  comissaoVezes: number;
  diasSemContato: number;
  metaCentavos: number | null;
  validadeDias: number;
  modelos: { id: string; nome: string; texto: string }[];
};

export const AJUSTES_PADRAO: Ajustes = {
  comissaoBp: null,
  comissaoVezes: 1,
  diasSemContato: 7,
  metaCentavos: null,
  validadeDias: 7,
  modelos: [
    { id: 'primeiro', nome: 'Primeiro contato', texto: 'Oi, {nome}! Aqui é a Adriana, da Belocorp. Recebi o seu contato e quero te ajudar a planejar a sua cirurgia. Qual valor você tem em mente?' },
    { id: 'proposta', nome: 'Enviar proposta', texto: 'Oi, {nome}! Preparei a sua proposta com calma. Você pode ver as parcelas e as condições aqui: {link}\n\nFico à disposição para explicar cada detalhe.' },
    { id: 'followup', nome: 'Acompanhar', texto: 'Oi, {nome}! Passando para saber se ficou alguma dúvida sobre o plano. Quer que eu explique melhor alguma parte?' },
    { id: 'retomar', nome: 'Retomar conversa', texto: 'Oi, {nome}! Conversamos há um tempo sobre o plano para a sua cirurgia. Você ainda pensa em realizar? Posso refazer a simulação com um valor ou prazo diferente.' },
  ],
};

export const preencherModelo = (t: string, dados: { nome: string; link?: string }) =>
  t.replaceAll('{nome}', dados.nome.trim().split(/\s+/)[0] ?? '').replaceAll('{link}', dados.link ?? '');

/* ─── Respostas da API ─── */
export type Contato = {
  id: string; nome: string; telefone: string; email: string; cidade: string; procedimento: string; origem: string;
  etapa: Etapa; etapaDesde: string; motivoPerda: string; valorCentavos: number | null; prazo: number | null; observacoes: string;
  ultimoContato: string | null; criadoEm: string; proximaTarefa: string | null;
};
export type Atividade = { id: string; tipo: string; texto: string; situacao: string; em: string };
export type Tarefa = { id: string; contatoId: string | null; contatoNome: string | null; contatoTelefone: string | null; titulo: string; quando: string; feitaEm: string | null };
export type Proposta = {
  id: string; numero: number; contatoId: string; contatoNome: string; contatoTelefone: string; valorCentavos: number; prazo: number;
  parcelaCentavos: number; entradaCentavos: number | null; mensagem: string; situacao: 'rascunho' | 'enviada' | 'aceita' | 'recusada';
  validade: string; vencida: boolean; token: string; enviadaEm: string | null; vistaEm: string | null; criadaEm: string; temContrato: boolean;
};
export type Contrato = {
  id: string; contatoId: string; contatoNome: string; numero: string; valorCentavos: number; prazo: number; parcelaCentavos: number;
  entradaCentavos: number | null; assinadoEm: string; situacao: 'ativo' | 'concluido' | 'cancelado'; comissaoBp: number; observacoes: string;
  comissaoCentavos: number; recebidoCentavos: number;
};
export type Comissao = { id: string; contratoId: string; contatoNome: string; contratoNumero: string; parcela: number; de: number; valorCentavos: number; vence: string; pagaEm: string | null; cancelada: boolean; atrasada: boolean };
export type FichaDoContato = { contato: Contato; atividades: Atividade[]; tarefas: Tarefa[]; propostas: Proposta[]; contratos: Contrato[] };
export type Painel = {
  leadsMes: number; leadsMesAnterior: number; contratosMes: number; vendidoMesCentavos: number; metaCentavos: number | null;
  comissaoAReceberCentavos: number; comissaoAtrasadaCentavos: number; comissaoRecebidaMesCentavos: number;
  /** Dos leads que chegaram nos últimos 90 dias, quantos passaram por cada etapa. */
  conversao: { leads: number; conversa: number; proposta: number; contrato: number };
  funil: { etapa: Etapa; quantidade: number; valorCentavos: number }[];
  origens: { origem: string; leads: number; contratos: number }[];
  meses: { mes: string; leads: number; contratos: number }[];
  paraRecuperar: number;
};
export type PropostaPublica = Pick<Proposta, 'numero' | 'valorCentavos' | 'prazo' | 'parcelaCentavos' | 'entradaCentavos' | 'mensagem' | 'validade' | 'vencida'> & { nome: string; opcoes: { prazo: number; parcela: number }[] };
export type Sessao = { usuario: { nome: string; usuario: string } | null; whatsappApi: boolean };
