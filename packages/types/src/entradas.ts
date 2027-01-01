// Validação do que chega à API. Fica fora do index para o zod não ir para o navegador.
import { z } from 'zod';
import { planoValido } from '@adriana/simulator';
import { ETAPAS, ORIGENS, PLANO_MAX, PLANO_MIN, PRAZOS, normalizarTelefone } from './index.ts';

export * from './index.ts';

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
const valorDoPlano = z.number().int().min(PLANO_MIN, 'O plano começa em R$ 2 mil.').max(PLANO_MAX, 'O plano vai até R$ 100 mil.');
const valorDaProposta = z.number().int().refine((c) => planoValido(c / 100), 'O valor do plano vai de mil em mil, de R$ 2 mil a R$ 100 mil.');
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

export const Usuario = z.string().trim().toLowerCase().min(1, 'Informe o usuário.').max(60).regex(/^[a-z0-9._@-]+$/, 'O usuário aceita letras sem acento, números, ponto, hífen e sublinhado.');
export const Entrar = z.object({ usuario: Usuario, senha: z.string().min(1, 'Informe a senha.').max(128) });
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
  valorCentavos: valorDaProposta,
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

export const AjustesEntrada = z.object({
  comissaoBp: z.number().int().min(0).max(10_000).nullable(),
  comissaoVezes: z.number().int().min(1).max(24),
  diasSemContato: z.number().int().min(1).max(90),
  metaCentavos: centavos.nullable(),
  validadeDias: z.number().int().min(1).max(90),
  modelos: z.array(z.object({ id: z.string().max(40), nome: texto(60).min(1), texto: texto(1500).min(1) })).max(20),
});
