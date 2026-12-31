import { z } from 'zod';
import { normalizarTelefone } from './telefone.ts';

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

const ids = <T extends readonly { id: string }[]>(l: T) => l.map((x) => x.id) as [T[number]['id'], ...T[number]['id'][]];

/* ─── Campos ─── */
const texto = (max: number) => z.string().trim().max(max);
const nome = texto(120).min(2, 'Informe o nome.');
const telefone = z.string().max(30).transform((v, ctx) => {
  const t = normalizarTelefone(v);
  if (!t) {
    ctx.addIssue({ code: 'custom', message: 'Telefone inválido. Use DDD e número, como (62) 98122-4726.' });
    return z.NEVER;
  }
  return t;
});
const centavos = z.number().int().min(0).max(100_000_000);
/** Faixa do plano: R$ 2 mil a R$ 100 mil, em centavos. */
export const PLANO_MIN = 200_000;
export const PLANO_MAX = 10_000_000;
const valorDoPlano = z.number().int().min(PLANO_MIN, 'O plano começa em R$ 2 mil.').max(PLANO_MAX, 'O plano vai até R$ 100 mil.');
const PRAZOS = [12, 18, 24, 36, 48, 60, 72, 84, 96, 108, 120];
const prazo = z.number().int().refine((n) => PRAZOS.includes(n), 'Prazo inválido.');
const dia = z.iso.date('Data inválida.');
const momento = z.iso.datetime({ offset: true, error: 'Data e hora inválidas.' });

/* ─── Entradas da API ─── */
export const LeadDoSite = z.object({
  nome,
  telefone,
  aceite: z.literal(true, { error: 'Marque a autorização para contato.' }),
  valorCentavos: valorDoPlano.optional(),
  prazo: prazo.optional(),
  utm: z.partialRecord(z.enum(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']), texto(120)).optional(),
  // Campo invisível: pessoa não preenche, robô sim.
  empresa: z.string().max(200).optional(),
});

export const Entrar = z.object({ email: z.email('E-mail inválido.').max(160).toLowerCase(), senha: z.string().min(1, 'Informe a senha.').max(128) });
export const PrimeiraConta = Entrar.extend({ nome, codigo: z.string().min(1, 'Informe o código de instalação.').max(200) });
export const TrocarSenha = z.object({ atual: z.string().min(1).max(128), nova: z.string().max(128) });

const camposDoContato = {
  nome,
  telefone,
  email: z.union([z.literal(''), z.email('E-mail inválido.').max(160)]),
  cidade: texto(80),
  procedimento: texto(80),
  origem: z.enum(ids(ORIGENS)),
  valorCentavos: valorDoPlano.nullable(),
  prazo: prazo.nullable(),
  observacoes: texto(4000),
};
export const NovoContato = z.object(camposDoContato).partial().required({ nome: true, telefone: true });
export const EditarContato = z.object(camposDoContato).partial();
export const MoverContato = z.object({
  etapa: z.enum(ids(ETAPAS)),
  /** Contato que ficará logo abaixo. Ausente = fim da coluna. */
  antesDe: z.uuid().nullish(),
  motivo: texto(300).optional(),
});
export const NovaAtividade = z.object({ tipo: z.enum(['nota', 'ligacao', 'reuniao']), texto: texto(4000).min(1, 'Escreva o que aconteceu.') });
export const EnviarWhatsApp = z.object({ texto: texto(4000).min(1, 'Escreva a mensagem.'), via: z.enum(['link', 'api']) });

export const NovaTarefa = z.object({ contatoId: z.uuid().nullish(), titulo: texto(200).min(1, 'Descreva o lembrete.'), quando: momento });
export const EditarTarefa = z.object({ titulo: texto(200).min(1), quando: momento, feita: z.boolean() }).partial();

export const NovaProposta = z.object({
  contatoId: z.uuid(),
  valorCentavos: valorDoPlano,
  prazo,
  entradaCentavos: centavos.nullable(),
  mensagem: texto(1500),
  validade: dia,
});
export const EditarProposta = NovaProposta.omit({ contatoId: true });
export const SituacaoProposta = z.object({ situacao: z.enum(['enviada', 'aceita', 'recusada']) });

export const NovoContrato = z.object({
  contatoId: z.uuid(),
  propostaId: z.uuid().nullish(),
  numero: texto(60),
  valorCentavos: valorDoPlano,
  prazo,
  parcelaCentavos: centavos.min(1, 'Informe a parcela.'),
  entradaCentavos: centavos.nullable(),
  assinadoEm: dia,
  comissaoBp: z.number().int().min(0).max(10_000),
  comissaoVezes: z.number().int().min(1).max(24),
  comissaoPrimeira: dia,
  observacoes: texto(2000),
});
export const EditarContrato = z.object({ numero: texto(60), observacoes: texto(2000), situacao: z.enum(['ativo', 'concluido', 'cancelado']) }).partial();
export const EditarComissao = z.object({ pagaEm: dia.nullable(), valorCentavos: centavos, vence: dia }).partial();

export const Ajustes = z.object({
  /** Percentual padrão da comissão. null = ainda não informado. */
  comissaoBp: z.number().int().min(0).max(10_000).nullable(),
  comissaoVezes: z.number().int().min(1).max(24),
  diasSemContato: z.number().int().min(1).max(90),
  metaCentavos: centavos.nullable(),
  validadeDias: z.number().int().min(1).max(90),
  modelos: z.array(z.object({ id: z.string().max(40), nome: texto(60).min(1), texto: texto(1500).min(1) })).max(20),
});
export type Ajustes = z.infer<typeof Ajustes>;

export const AJUSTES_PADRAO: Ajustes = {
  comissaoBp: null,
  comissaoVezes: 1,
  diasSemContato: 7,
  metaCentavos: null,
  validadeDias: 7,
  modelos: [
    { id: 'primeiro', nome: 'Primeiro contato', texto: 'Oi, {nome}! Aqui é a Adriana, da Belocorp. Recebi o seu contato pelo site e quero te ajudar a planejar a sua cirurgia. Qual valor você tem em mente?' },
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
export type Sessao = { usuario: { nome: string; email: string } | null; precisaCriarConta: boolean; whatsappApi: boolean };
