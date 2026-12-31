import type { Consulta } from '@adriana/database';
import { AJUSTES_PADRAO, AjustesEntrada, type Ajustes, type Etapa } from '@adriana/types/entradas';

/** "Hoje" é sempre o de Brasília, não o do servidor. */
export const HOJE = `(now() AT TIME ZONE 'America/Sao_Paulo')::date`;
const mesDe = (c: string) => `date_trunc('month', ${c} AT TIME ZONE 'America/Sao_Paulo')`;
const MES_ATUAL = `date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo')`;

export const CONTATO = `
  c.id, c.name AS nome, c.phone AS telefone, c.email, c.city AS cidade, c.procedure_interest AS procedimento, c.source AS origem,
  c.stage AS etapa, c.stage_since AS "etapaDesde", c.lost_reason AS "motivoPerda", c.plan_value_cents AS "valorCentavos", c.plan_term AS prazo,
  c.notes AS observacoes, c.last_contact_at AS "ultimoContato", c.created_at AS "criadoEm",
  (SELECT min(t.due_at) FROM tasks t WHERE t.contact_id = c.id AND t.done_at IS NULL) AS "proximaTarefa"`;

export const PROPOSTA = `
  p.id, p.number AS numero, p.contact_id AS "contatoId", c.name AS "contatoNome", c.phone AS "contatoTelefone", p.value_cents AS "valorCentavos",
  p.term AS prazo, p.installment_cents AS "parcelaCentavos", p.down_payment_cents AS "entradaCentavos", p.message AS mensagem, p.status AS situacao,
  p.valid_until::text AS validade, (p.valid_until < ${HOJE} AND p.status IN ('rascunho', 'enviada')) AS vencida, p.token, p.sent_at AS "enviadaEm",
  p.viewed_at AS "vistaEm", p.created_at AS "criadaEm", EXISTS (SELECT 1 FROM contracts k WHERE k.proposal_id = p.id) AS "temContrato"`;

export const CONTRATO = `
  k.id, k.contact_id AS "contatoId", c.name AS "contatoNome", k.number AS numero, k.value_cents AS "valorCentavos", k.term AS prazo,
  k.installment_cents AS "parcelaCentavos", k.down_payment_cents AS "entradaCentavos", k.signed_on::text AS "assinadoEm", k.status AS situacao,
  k.commission_bp AS "comissaoBp", k.notes AS observacoes,
  (SELECT coalesce(sum(m.amount_cents), 0)::int FROM commissions m WHERE m.contract_id = k.id AND m.canceled_at IS NULL) AS "comissaoCentavos",
  (SELECT coalesce(sum(m.amount_cents), 0)::int FROM commissions m WHERE m.contract_id = k.id AND m.paid_on IS NOT NULL) AS "recebidoCentavos"`;

export const COMISSAO = `
  m.id, m.contract_id AS "contratoId", c.name AS "contatoNome", k.number AS "contratoNumero", m.installment AS parcela,
  (SELECT count(*)::int FROM commissions x WHERE x.contract_id = m.contract_id) AS de, m.amount_cents AS "valorCentavos", m.due_on::text AS vence,
  m.paid_on::text AS "pagaEm", (m.canceled_at IS NOT NULL) AS cancelada,
  (m.paid_on IS NULL AND m.canceled_at IS NULL AND m.due_on < ${HOJE}) AS atrasada`;

export const TAREFA = `
  t.id, t.contact_id AS "contatoId", c.name AS "contatoNome", c.phone AS "contatoTelefone", t.title AS titulo, t.due_at AS quando, t.done_at AS "feitaEm"`;

export const ATIVIDADE = `a.id, a.kind AS tipo, a.body AS texto, a.status AS situacao, a.created_at AS em`;

/** Em andamento e sem conversa há N dias ($1), sem lembrete futuro. Perdidos voltam após 30 dias. */
export const PARA_RECUPERAR = `
  (
    (c.stage IN ('novo', 'conversa', 'proposta', 'negociacao') AND coalesce(c.last_contact_at, c.created_at) < now() - make_interval(days => $1::int))
    OR (c.stage = 'perdido' AND greatest(c.stage_since, coalesce(c.last_contact_at, c.stage_since)) < now() - interval '30 days')
  )
  AND NOT EXISTS (SELECT 1 FROM tasks t WHERE t.contact_id = c.id AND t.done_at IS NULL AND t.due_at > now())`;

export async function lerAjustes(q: Consulta): Promise<Ajustes> {
  const [l] = await q(`SELECT value FROM settings WHERE key = 'crm'`);
  const r = AjustesEntrada.safeParse({ ...AJUSTES_PADRAO, ...l?.value });
  return r.success ? r.data : AJUSTES_PADRAO;
}

/** Muda a etapa e guarda no histórico. Sem mudança de etapa, só reposiciona. */
export async function moverEtapa(q: Consulta, id: string, para: Etapa, opcoes: { posicao?: number; motivo?: string; nota?: string } = {}) {
  const [c] = await q<{ stage: Etapa }>('SELECT stage FROM contacts WHERE id = $1 FOR UPDATE', [id]);
  if (!c) return;
  const posicao = opcoes.posicao ?? (await q('SELECT coalesce(max(position), 0) + 1 AS p FROM contacts WHERE stage = $1', [para]))[0].p;
  if (c.stage === para) {
    await q('UPDATE contacts SET position = $2 WHERE id = $1', [id, posicao]);
    return;
  }
  await q(
    `UPDATE contacts SET stage = $2, position = $3, stage_since = now(), lost_reason = $4, updated_at = now() WHERE id = $1`,
    [id, para, posicao, para === 'perdido' ? (opcoes.motivo ?? '') : ''],
  );
  await q('INSERT INTO stage_history (contact_id, from_stage, to_stage, note) VALUES ($1, $2, $3, $4)', [id, c.stage, para, opcoes.motivo ?? opcoes.nota ?? '']);
}

const ORDEM: Etapa[] = ['novo', 'conversa', 'proposta', 'negociacao', 'fechado'];
/** Só avança: enviar proposta não puxa de volta quem já está negociando. */
export async function avancarEtapa(q: Consulta, id: string, para: Etapa, nota: string) {
  const [c] = await q<{ stage: Etapa }>('SELECT stage FROM contacts WHERE id = $1', [id]);
  if (c && ORDEM.indexOf(c.stage) < ORDEM.indexOf(para)) await moverEtapa(q, id, para, { nota });
}

export async function registrar(q: Consulta, contatoId: string, tipo: string, texto: string, extra: { situacao?: string; waId?: string; em?: Date } = {}) {
  const [a] = await q(
    `INSERT INTO activities (contact_id, kind, body, status, wa_id, created_at) VALUES ($1, $2, $3, $4, $5, coalesce($6, now()))
     ON CONFLICT (wa_id) DO NOTHING RETURNING id`,
    [contatoId, tipo, texto, extra.situacao ?? '', extra.waId ?? null, extra.em ?? null],
  );
  if (a && tipo !== 'sistema' && tipo !== 'nota')
    await q('UPDATE contacts SET last_contact_at = greatest(last_contact_at, coalesce($2, now())), updated_at = now() WHERE id = $1', [contatoId, extra.em ?? null]);
  return a as { id: string } | undefined;
}

export async function painel(q: Consulta) {
  const ajustes = await lerAjustes(q);
  const [[n], [conversao], funil, origens, meses, [rec]] = await Promise.all([
    q(`SELECT
        (SELECT count(*)::int FROM contacts WHERE ${mesDe('created_at')} = ${MES_ATUAL}) AS "leadsMes",
        (SELECT count(*)::int FROM contacts WHERE ${mesDe('created_at')} = ${MES_ATUAL} - interval '1 month') AS "leadsMesAnterior",
        (SELECT count(*)::int FROM contracts WHERE status <> 'cancelado' AND date_trunc('month', signed_on) = ${MES_ATUAL}) AS "contratosMes",
        (SELECT coalesce(sum(value_cents), 0)::float8 FROM contracts WHERE status <> 'cancelado' AND date_trunc('month', signed_on) = ${MES_ATUAL}) AS "vendidoMesCentavos",
        (SELECT coalesce(sum(amount_cents), 0)::float8 FROM commissions WHERE paid_on IS NULL AND canceled_at IS NULL) AS "comissaoAReceberCentavos",
        (SELECT coalesce(sum(amount_cents), 0)::float8 FROM commissions WHERE paid_on IS NULL AND canceled_at IS NULL AND due_on < ${HOJE}) AS "comissaoAtrasadaCentavos",
        (SELECT coalesce(sum(amount_cents), 0)::float8 FROM commissions WHERE date_trunc('month', paid_on) = ${MES_ATUAL}) AS "comissaoRecebidaMesCentavos"`),
    q(`WITH l AS (SELECT id, stage FROM contacts WHERE created_at > now() - interval '90 days'),
        h AS (SELECT l.id, l.stage,
          EXISTS (SELECT 1 FROM contracts k WHERE k.contact_id = l.id AND k.status <> 'cancelado') AS contrato,
          EXISTS (SELECT 1 FROM proposals p WHERE p.contact_id = l.id AND p.status <> 'rascunho') OR EXISTS (SELECT 1 FROM stage_history s WHERE s.contact_id = l.id AND s.to_stage IN ('proposta', 'negociacao')) AS proposta,
          EXISTS (SELECT 1 FROM stage_history s WHERE s.contact_id = l.id AND s.to_stage = 'conversa') OR EXISTS (SELECT 1 FROM activities a WHERE a.contact_id = l.id AND a.kind IN ('ligacao', 'reuniao', 'whatsapp_recebido')) AS conversa
          FROM l)
       SELECT count(*)::int AS leads, count(*) FILTER (WHERE conversa OR proposta OR contrato)::int AS conversa,
         count(*) FILTER (WHERE proposta OR contrato)::int AS proposta, count(*) FILTER (WHERE contrato)::int AS contrato FROM h`),
    q(`SELECT stage AS etapa, count(*)::int AS quantidade, coalesce(sum(plan_value_cents), 0)::float8 AS "valorCentavos" FROM contacts GROUP BY stage`),
    q(`SELECT c.source AS origem, count(*)::int AS leads,
         count(*) FILTER (WHERE EXISTS (SELECT 1 FROM contracts k WHERE k.contact_id = c.id AND k.status <> 'cancelado'))::int AS contratos
       FROM contacts c WHERE c.created_at > now() - interval '90 days' GROUP BY c.source ORDER BY leads DESC`),
    q(`SELECT to_char(m, 'YYYY-MM') AS mes,
         (SELECT count(*)::int FROM contacts WHERE ${mesDe('created_at')} = m) AS leads,
         (SELECT count(*)::int FROM contracts WHERE status <> 'cancelado' AND date_trunc('month', signed_on) = m) AS contratos
       FROM generate_series(${MES_ATUAL} - interval '5 months', ${MES_ATUAL}, interval '1 month') m ORDER BY m`),
    q(`SELECT count(*)::int AS n FROM contacts c WHERE ${PARA_RECUPERAR}`, [ajustes.diasSemContato]),
  ]);
  return { ...n, conversao, funil, origens, meses, metaCentavos: ajustes.metaCentavos, paraRecuperar: rec.n };
}
