import { Hono, type Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { z } from 'zod';
import { COOKIE, DURACAO_MS, conferirSenha, criarHash, iguais, novoToken, senhaFraca, sha256 } from '@adriana/auth';
import type { Banco, Consulta } from '@adriana/database';
import { simular } from '@adriana/simulator';
import * as T from '@adriana/types/entradas';
import { ATIVIDADE, COMISSAO, CONTATO, CONTRATO, PARA_RECUPERAR, PROPOSTA, TAREFA, avancarEtapa, lerAjustes, moverEtapa, painel, registrar } from './consultas.ts';
import { csv } from './csv.ts';
import { assinaturaValida, enviarTexto, lerWebhook, type ConfigWhatsApp } from './whatsapp.ts';

export type Opcoes = { banco: Banco; codigoInstalacao?: string; whatsapp?: ConfigWhatsApp | null };
type Usuario = { id: string; name: string; email: string; password_hash: string };
type Env = { Variables: { usuario: Usuario } };

class Falha extends Error {
  status: 400 | 401 | 403 | 404 | 409 | 429 | 502;
  constructor(status: Falha['status'], mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}
const achar = <X>(x: X | undefined, oque = 'Registro'): X => {
  if (!x) throw new Falha(404, `${oque} não encontrado.`);
  return x;
};

async function ler<S extends z.ZodType>(c: Context, esquema: S): Promise<z.output<S>> {
  const r = esquema.safeParse(await c.req.json().catch(() => null));
  if (!r.success) throw new Falha(400, r.error.issues[0]?.message ?? 'Dados inválidos.');
  return r.data;
}
const uuid = (c: Context, nome = 'id') => {
  const r = z.uuid().safeParse(c.req.param(nome));
  if (!r.success) throw new Falha(404, 'Registro não encontrado.');
  return r.data;
};

/** Monta "coluna = $n" só com o que veio, a partir de uma lista fixa de colunas. */
function campos(dados: Record<string, unknown>, mapa: Record<string, string>) {
  const chaves = Object.keys(mapa).filter((k) => dados[k] !== undefined);
  return { colunas: chaves.map((k) => mapa[k]), valores: chaves.map((k) => dados[k]) };
}
async function atualizar(q: Consulta, tabela: string, id: string, dados: Record<string, unknown>, mapa: Record<string, string>) {
  const { colunas, valores } = campos(dados, mapa);
  if (colunas.length) await q(`UPDATE ${tabela} SET ${colunas.map((c, i) => `${c} = $${i + 2}`).join(', ')} WHERE id = $1`, [id, ...valores]);
}

const COLUNAS_CONTATO = {
  nome: 'name', telefone: 'phone', email: 'email', cidade: 'city', procedimento: 'procedure_interest', origem: 'source',
  valorCentavos: 'plan_value_cents', prazo: 'plan_term', observacoes: 'notes',
};
const reais = (centavos: number) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function criarApp({ banco, codigoInstalacao, whatsapp = null }: Opcoes) {
  const { q, transacao } = banco;
  const app = new Hono<Env>().basePath('/api');

  /* ─── Limites ─── */
  // O IP confiável é o que a Netlify informa; X-Forwarded-For pode ser forjado.
  const ipDe = (c: Context) => c.req.header('x-nf-client-connection-ip') ?? 'local';
  async function limitar(chave: string, maximo: number, minutos: number) {
    const [l] = await q(
      `INSERT INTO rate_limits AS r (key, hits, resets_at) VALUES ($1, 1, now() + make_interval(mins => $2::int))
       ON CONFLICT (key) DO UPDATE SET
         hits = CASE WHEN r.resets_at < now() THEN 1 ELSE r.hits + 1 END,
         resets_at = CASE WHEN r.resets_at < now() THEN excluded.resets_at ELSE r.resets_at END
       RETURNING hits`,
      [sha256(chave), minutos],
    );
    if (l.hits > maximo) throw new Falha(429, 'Muitas tentativas. Aguarde alguns minutos e tente de novo.');
  }

  /* ─── Sessão ─── */
  async function abrirSessao(c: Context, usuarioId: string) {
    const token = novoToken();
    await q('DELETE FROM sessions WHERE expires_at < now()');
    await q('DELETE FROM rate_limits WHERE resets_at < now()');
    await q('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [sha256(token), usuarioId, new Date(Date.now() + DURACAO_MS)]);
    setCookie(c, COOKIE, token, { httpOnly: true, sameSite: 'Lax', path: '/api', secure: new URL(c.req.url).protocol === 'https:', maxAge: DURACAO_MS / 1000 });
  }
  async function usuarioDaSessao(c: Context): Promise<Usuario | undefined> {
    const token = getCookie(c, COOKIE);
    if (!token) return undefined;
    const [u] = await q<Usuario>('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > now()', [sha256(token)]);
    return u;
  }

  app.onError((e, c) => {
    if (e instanceof Falha) return c.json({ erro: e.message }, e.status);
    const codigo = (e as { code?: string }).code;
    if (codigo === '23505') return c.json({ erro: 'Já existe um cadastro com esses dados.' }, 409);
    console.error('[api]', codigo ?? '', e.message);
    return c.json({ erro: 'Algo falhou do nosso lado. Tente de novo.' }, 500);
  });
  app.notFound((c) => c.json({ erro: 'Caminho não encontrado.' }, 404));

  app.use('*', async (c, proximo) => {
    await proximo();
    c.header('Cache-Control', 'no-store');
    c.header('X-Content-Type-Options', 'nosniff');
  });
  // Outro site não pode mandar comandos com o cookie dela. O webhook da Meta é conferido pela assinatura.
  app.use('*', async (c, proximo) => {
    const origem = c.req.header('origin');
    if (!['GET', 'HEAD'].includes(c.req.method) && origem && !c.req.path.startsWith('/api/whatsapp/')) {
      const host = c.req.header('host') ?? new URL(c.req.url).host;
      if (!URL.canParse(origem) || new URL(origem).host !== host) throw new Falha(403, 'Origem não permitida.');
    }
    await proximo();
  });

  /* ─── Público: leads do site ─── */
  app.post('/public/leads', async (c) => {
    const d = await ler(c, T.LeadDoSite);
    if (d.empresa) return c.json({ ok: true }, 201);
    await limitar(`lead:${ipDe(c)}`, 10, 60);
    await limitar(`lead-tel:${d.telefone}`, 5, 60);
    await transacao(async (q) => {
      const plano = d.valorCentavos ? `Plano de ${reais(d.valorCentavos)}${d.prazo ? ` em ${d.prazo}x` : ''}.` : 'Sem simulação.';
      const [novo] = await q(
        `INSERT INTO contacts (name, phone, source, utm, plan_value_cents, plan_term, consent_at, position)
         VALUES ($1, $2, $3, $4, $5, $6, now(), (SELECT coalesce(min(position), 0) - 1 FROM contacts WHERE stage = 'novo'))
         ON CONFLICT (phone) DO NOTHING RETURNING id`,
        [d.nome, d.telefone, d.utm?.utm_medium && /cpc|ads|paid/i.test(d.utm.utm_medium) ? 'anuncio' : 'site', JSON.stringify(d.utm ?? {}), d.valorCentavos ?? null, d.prazo ?? null],
      );
      if (novo) {
        await q(`INSERT INTO stage_history (contact_id, to_stage, note) VALUES ($1, 'novo', 'Formulário do site')`, [novo.id]);
        await registrar(q, novo.id, 'sistema', `Pediu contato pelo site. ${plano}`);
        return;
      }
      // Já é cliente: o formulário é público, então não altera nome nem dados do cadastro.
      const [atual] = await q('SELECT id, stage FROM contacts WHERE phone = $1', [d.telefone]);
      if (!atual) return;
      await registrar(q, atual.id, 'sistema', `Pediu contato de novo pelo site, com o nome "${d.nome}". ${plano}`);
      if (atual.stage === 'perdido') await moverEtapa(q, atual.id, 'novo', { nota: 'Voltou pelo site' });
    });
    // Mesma resposta para quem já é cliente: não revela quem está no cadastro.
    return c.json({ ok: true }, 201);
  });

  app.get('/public/proposals/:token', async (c) => {
    const [p] = await q(
      `SELECT p.id, ${PROPOSTA.replace('p.id,', '')}, p.options AS opcoes FROM proposals p JOIN contacts c ON c.id = p.contact_id
       WHERE p.token = $1 AND p.status <> 'rascunho'`,
      [c.req.param('token')],
    );
    achar(p, 'Proposta');
    // A própria Adriana conferindo o link não conta como visualização da cliente.
    if (!p.vistaEm && !(await usuarioDaSessao(c))) {
      const [marcou] = await q('UPDATE proposals SET viewed_at = now() WHERE id = $1 AND viewed_at IS NULL RETURNING contact_id', [p.id]);
      if (marcou) await registrar(q, marcou.contact_id, 'sistema', `Abriu a proposta nº ${p.numero}.`);
    }
    const { numero, valorCentavos, prazo, parcelaCentavos, entradaCentavos, mensagem, validade, vencida, opcoes } = p;
    return c.json({ numero, valorCentavos, prazo, parcelaCentavos, entradaCentavos, mensagem, validade, vencida, opcoes, nome: p.contatoNome.split(/\s+/)[0] } satisfies T.PropostaPublica);
  });

  /* ─── Webhook oficial da Meta ─── */
  app.get('/whatsapp/webhook', (c) => {
    if (whatsapp && c.req.query('hub.mode') === 'subscribe' && iguais(c.req.query('hub.verify_token') ?? '', whatsapp.verificacao)) return c.text(c.req.query('hub.challenge') ?? '');
    return c.json({ erro: 'Não autorizado.' }, 403);
  });
  app.post('/whatsapp/webhook', async (c) => {
    const corpo = await c.req.text();
    if (!whatsapp || !assinaturaValida(whatsapp, corpo, c.req.header('x-hub-signature-256'))) return c.json({ erro: 'Assinatura inválida.' }, 401);
    const { mensagens, situacoes } = lerWebhook(JSON.parse(corpo), whatsapp.numeroId);
    for (const m of mensagens) {
      const telefone = T.normalizarTelefone(m.telefone);
      if (!telefone) continue;
      await transacao(async (q) => {
        const [novo] = await q(
          `INSERT INTO contacts (name, phone, source, stage, position) VALUES ($1, $2, 'whatsapp', 'novo', (SELECT coalesce(min(position), 0) - 1 FROM contacts WHERE stage = 'novo'))
           ON CONFLICT (phone) DO NOTHING RETURNING id`,
          [m.nome || T.formatarTelefone(telefone), telefone],
        );
        if (novo) await q(`INSERT INTO stage_history (contact_id, to_stage, note) VALUES ($1, 'novo', 'Mensagem no WhatsApp')`, [novo.id]);
        const [ct] = novo ? [{ id: novo.id, stage: 'novo' }] : await q('SELECT id, stage FROM contacts WHERE phone = $1', [telefone]);
        // A Meta reenvia avisos: wa_id repetido não entra duas vezes nem move etapa.
        const entrou = await registrar(q, ct.id, 'whatsapp_recebido', m.texto, { waId: m.waId, em: m.em });
        if (entrou && ct.stage === 'perdido') await moverEtapa(q, ct.id, 'conversa', { nota: 'Voltou a escrever' });
      });
    }
    // Os avisos podem chegar fora de ordem: "lido" não volta para "entregue".
    for (const s of situacoes)
      await q(
        `UPDATE activities SET status = $2 WHERE wa_id = $1 AND array_position(ARRAY['', 'aberto', 'enviado', 'falhou', 'entregue', 'lido'], status) < array_position(ARRAY['', 'aberto', 'enviado', 'falhou', 'entregue', 'lido'], $2)`,
        [s.waId, s.situacao],
      );
    return c.json({ ok: true });
  });

  /* ─── Entrada ─── */
  const semConta = async () => (await q('SELECT 1 FROM users LIMIT 1')).length === 0;
  app.get('/auth/me', async (c) => {
    const u = await usuarioDaSessao(c);
    return c.json({ usuario: u ? { nome: u.name, email: u.email } : null, precisaCriarConta: !u && (await semConta()), whatsappApi: !!whatsapp && !!u } satisfies T.Sessao);
  });
  app.post('/auth/setup', async (c) => {
    await limitar(`setup:${ipDe(c)}`, 10, 15);
    const d = await ler(c, T.PrimeiraConta);
    // Sem o código, quem achasse o endereço primeiro ficaria com a conta.
    if (!codigoInstalacao || !iguais(d.codigo, codigoInstalacao)) throw new Falha(403, 'Código de instalação incorreto.');
    const fraca = senhaFraca(d.senha);
    if (fraca) throw new Falha(400, fraca);
    const hash = await criarHash(d.senha);
    const [u] = await transacao(async (q) => {
      await q('LOCK TABLE users IN EXCLUSIVE MODE');
      return q('INSERT INTO users (name, email, password_hash) SELECT $1, $2, $3 WHERE NOT EXISTS (SELECT 1 FROM users) RETURNING id', [d.nome, d.email, hash]);
    });
    if (!u) throw new Falha(409, 'A conta já foi criada. Entre com o seu e-mail e senha.');
    await abrirSessao(c, u.id);
    return c.json({ ok: true }, 201);
  });
  const HASH_VAZIO = criarHash(novoToken());
  app.post('/auth/login', async (c) => {
    const d = await ler(c, T.Entrar);
    await limitar(`login-ip:${ipDe(c)}`, 20, 15);
    await limitar(`login:${d.email}:${ipDe(c)}`, 8, 15);
    const [u] = await q<Usuario>('SELECT * FROM users WHERE email = $1', [d.email]);
    // Confere sempre um hash, para o tempo de resposta não revelar se o e-mail existe.
    const certa = await conferirSenha(d.senha, u?.password_hash ?? (await HASH_VAZIO));
    if (!u || !certa) throw new Falha(401, 'E-mail ou senha incorretos.');
    await q('DELETE FROM rate_limits WHERE key = $1', [sha256(`login:${d.email}:${ipDe(c)}`)]);
    await abrirSessao(c, u.id);
    return c.json({ ok: true });
  });
  app.post('/auth/logout', async (c) => {
    const token = getCookie(c, COOKIE);
    if (token) await q('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)]);
    deleteCookie(c, COOKIE, { path: '/api' });
    return c.json({ ok: true });
  });

  /* ─── Daqui para baixo, só com login ─── */
  app.use('*', async (c, proximo) => {
    const u = await usuarioDaSessao(c);
    if (!u) throw new Falha(401, 'Entre para continuar.');
    c.set('usuario', u);
    await proximo();
  });

  app.post('/auth/password', async (c) => {
    const u = c.get('usuario');
    await limitar(`senha:${u.id}`, 8, 15);
    const d = await ler(c, T.TrocarSenha);
    if (!(await conferirSenha(d.atual, u.password_hash))) throw new Falha(400, 'A senha atual não confere.');
    const fraca = senhaFraca(d.nova);
    if (fraca) throw new Falha(400, fraca);
    await q('UPDATE users SET password_hash = $2 WHERE id = $1', [u.id, await criarHash(d.nova)]);
    // Trocar a senha desconecta os outros aparelhos.
    await q('DELETE FROM sessions WHERE user_id = $1', [u.id]);
    await abrirSessao(c, u.id);
    return c.json({ ok: true });
  });

  app.get('/dashboard', async (c) => c.json(await painel(q)));
  app.get('/settings', async (c) => c.json(await lerAjustes(q)));
  app.put('/settings', async (c) => {
    const d = await ler(c, T.AjustesEntrada);
    await q(`INSERT INTO settings (key, value) VALUES ('crm', $1) ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = now()`, [JSON.stringify(d)]);
    return c.json(d);
  });

  /* ─── Contatos ─── */
  app.get('/contacts', async (c) => {
    const busca = (c.req.query('busca') ?? '').trim().slice(0, 80);
    const etapa = c.req.query('etapa') ?? '';
    const numeros = busca.replace(/\D/g, '');
    const curinga = (s: string) => `%${s.replace(/[\\%_]/g, '\\$&')}%`;
    const lista = await q(
      `SELECT ${CONTATO} FROM contacts c
       WHERE ($1 = '' OR c.stage = $1) AND ($2 = '%%' OR c.name ILIKE $2 OR c.city ILIKE $2 OR c.email ILIKE $2 OR ($3 <> '%%' AND c.phone LIKE $3))
       ORDER BY c.stage, c.position, c.created_at DESC LIMIT 1000`,
      [etapa, curinga(busca), numeros.length >= 3 ? curinga(numeros) : '%%'],
    );
    return c.json(lista);
  });
  app.get('/contacts/export.csv', async (c) => {
    const l = await q(`SELECT ${CONTATO} FROM contacts c ORDER BY c.created_at DESC`);
    const dia = (d: Date | null) => (d ? d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : '');
    const linhas = l.map((x) => [x.nome, T.formatarTelefone(x.telefone), x.email, x.cidade, x.procedimento, T.nomeDaOrigem(x.origem), T.nomeDaEtapa(x.etapa), x.valorCentavos ? (x.valorCentavos / 100).toFixed(2).replace('.', ',') : '', x.prazo, x.motivoPerda, dia(x.ultimoContato), dia(x.criadoEm), x.observacoes]);
    return c.body(csv([['Nome', 'Telefone', 'E-mail', 'Cidade', 'Procedimento', 'Origem', 'Etapa', 'Valor do plano', 'Prazo', 'Motivo da perda', 'Último contato', 'Cadastro', 'Observações'], ...linhas]), 200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="clientes.csv"',
    });
  });
  app.post('/contacts', async (c) => {
    const d = await ler(c, T.NovoContato);
    const [ja] = await q('SELECT name FROM contacts WHERE phone = $1', [d.telefone]);
    if (ja) throw new Falha(409, `Este telefone já está no cadastro de ${ja.name}.`);
    const id = await transacao(async (q) => {
      const { colunas, valores } = campos(d, COLUNAS_CONTATO);
      const [n] = await q(
        `INSERT INTO contacts (${colunas.join(', ')}, position) VALUES (${colunas.map((_, i) => `$${i + 1}`).join(', ')}, (SELECT coalesce(min(position), 0) - 1 FROM contacts WHERE stage = 'novo')) RETURNING id`,
        valores,
      );
      await q(`INSERT INTO stage_history (contact_id, to_stage, note) VALUES ($1, 'novo', 'Cadastro manual')`, [n.id]);
      return n.id;
    });
    return c.json({ id }, 201);
  });
  app.get('/contacts/:id', async (c) => {
    const id = uuid(c);
    const [[contato], atividades, etapas, tarefas, propostas, contratos] = await Promise.all([
      q(`SELECT ${CONTATO} FROM contacts c WHERE c.id = $1`, [id]),
      q(`SELECT ${ATIVIDADE} FROM activities a WHERE a.contact_id = $1 ORDER BY a.created_at DESC LIMIT 300`, [id]),
      q(`SELECT 'e' || id AS id, 'etapa' AS tipo, from_stage, to_stage, note, created_at AS em FROM stage_history WHERE contact_id = $1 ORDER BY id DESC LIMIT 100`, [id]),
      q(`SELECT ${TAREFA} FROM tasks t LEFT JOIN contacts c ON c.id = t.contact_id WHERE t.contact_id = $1 ORDER BY t.done_at IS NOT NULL, t.due_at LIMIT 100`, [id]),
      q(`SELECT ${PROPOSTA} FROM proposals p JOIN contacts c ON c.id = p.contact_id WHERE p.contact_id = $1 ORDER BY p.number DESC`, [id]),
      q(`SELECT ${CONTRATO} FROM contracts k JOIN contacts c ON c.id = k.contact_id WHERE k.contact_id = $1 ORDER BY k.signed_on DESC`, [id]),
    ]);
    achar(contato, 'Cliente');
    const mudancas = etapas.map((e) => ({
      id: e.id, tipo: 'etapa', situacao: '', em: e.em,
      texto: `${e.from_stage ? `${T.nomeDaEtapa(e.from_stage)} → ${T.nomeDaEtapa(e.to_stage)}` : `Entrou em ${T.nomeDaEtapa(e.to_stage)}`}${e.note ? `. ${e.note}` : ''}`,
    }));
    return c.json({ contato, tarefas, propostas, contratos, atividades: [...atividades, ...mudancas].sort((a: any, b: any) => +b.em - +a.em) });
  });
  app.patch('/contacts/:id', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.EditarContato);
    if (d.telefone) {
      const [ja] = await q('SELECT name FROM contacts WHERE phone = $1 AND id <> $2', [d.telefone, id]);
      if (ja) throw new Falha(409, `Este telefone já está no cadastro de ${ja.name}.`);
    }
    achar((await q('UPDATE contacts SET updated_at = now() WHERE id = $1 RETURNING id', [id]))[0], 'Cliente');
    await atualizar(q, 'contacts', id, d, COLUNAS_CONTATO);
    return c.json({ ok: true });
  });
  app.delete('/contacts/:id', async (c) => {
    const id = uuid(c);
    if ((await q('SELECT 1 FROM contracts WHERE contact_id = $1 LIMIT 1', [id])).length) throw new Falha(409, 'Cliente com contrato não pode ser excluído: o histórico de comissões depende dele.');
    achar((await q('DELETE FROM contacts WHERE id = $1 RETURNING id', [id]))[0], 'Cliente');
    return c.json({ ok: true });
  });
  app.post('/contacts/:id/move', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.MoverContato);
    await transacao(async (q) => {
      const ct = achar((await q('SELECT stage FROM contacts WHERE id = $1 FOR UPDATE', [id]))[0], 'Cliente');
      if (d.etapa === 'fechado' && ct.stage !== 'fechado' && !(await q(`SELECT 1 FROM contracts WHERE contact_id = $1 AND status <> 'cancelado' LIMIT 1`, [id])).length)
        throw new Falha(409, 'Registre o contrato para marcar como fechado.');
      if (d.etapa === 'perdido' && ct.stage !== 'perdido' && !d.motivo) throw new Falha(400, 'Informe o motivo da perda.');
      let posicao: number | undefined;
      if (d.antesDe && d.antesDe !== id) {
        const [alvo] = await q('SELECT position FROM contacts WHERE id = $1 AND stage = $2', [d.antesDe, d.etapa]);
        if (alvo) {
          const [acima] = await q('SELECT max(position) AS p FROM contacts WHERE stage = $1 AND position < $2 AND id <> $3', [d.etapa, alvo.position, id]);
          posicao = acima.p === null ? alvo.position - 1 : (acima.p + alvo.position) / 2;
        }
      }
      await moverEtapa(q, id, d.etapa, { posicao, motivo: d.motivo });
    });
    return c.json({ ok: true });
  });
  app.post('/contacts/:id/activities', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.NovaAtividade);
    achar((await q('SELECT 1 FROM contacts WHERE id = $1', [id]))[0], 'Cliente');
    await transacao(async (q) => {
      await registrar(q, id, d.tipo, d.texto);
      if (d.tipo !== 'nota') await avancarEtapa(q, id, 'conversa', 'Primeiro atendimento');
    });
    return c.json({ ok: true }, 201);
  });
  app.post('/contacts/:id/whatsapp', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.EnviarWhatsApp);
    const ct = achar((await q('SELECT phone FROM contacts WHERE id = $1', [id]))[0], 'Cliente');
    if (d.via === 'link') {
      await registrar(q, id, 'whatsapp_enviado', d.texto, { situacao: 'aberto' });
      return c.json({ situacao: 'aberto', link: `https://wa.me/${ct.phone}?text=${encodeURIComponent(d.texto)}` }, 201);
    }
    if (!whatsapp) throw new Falha(409, 'A API oficial do WhatsApp ainda não está configurada.');
    const r = await enviarTexto(whatsapp, ct.phone, d.texto);
    if ('erro' in r) throw new Falha(502, r.erro);
    await registrar(q, id, 'whatsapp_enviado', d.texto, { situacao: 'enviado', waId: r.waId });
    return c.json({ situacao: 'enviado' }, 201);
  });

  app.get('/recovery', async (c) => {
    const { diasSemContato } = await lerAjustes(q);
    return c.json(await q(`SELECT ${CONTATO} FROM contacts c WHERE ${PARA_RECUPERAR} ORDER BY c.stage = 'perdido', c.plan_value_cents DESC NULLS LAST LIMIT 200`, [diasSemContato]));
  });

  /* ─── Lembretes ─── */
  app.get('/tasks', async (c) =>
    c.json(await q(`SELECT ${TAREFA} FROM tasks t LEFT JOIN contacts c ON c.id = t.contact_id WHERE t.done_at IS NULL OR t.done_at > now() - interval '1 day' ORDER BY t.done_at IS NOT NULL, t.due_at LIMIT 300`)));
  app.post('/tasks', async (c) => {
    const d = await ler(c, T.NovaTarefa);
    if (d.contatoId) achar((await q('SELECT 1 FROM contacts WHERE id = $1', [d.contatoId]))[0], 'Cliente');
    const [t] = await q('INSERT INTO tasks (contact_id, title, due_at) VALUES ($1, $2, $3) RETURNING id', [d.contatoId ?? null, d.titulo, d.quando]);
    return c.json(t, 201);
  });
  app.patch('/tasks/:id', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.EditarTarefa);
    achar((await q('SELECT 1 FROM tasks WHERE id = $1', [id]))[0], 'Lembrete');
    const feitaEm = d.feita === undefined ? undefined : d.feita ? new Date() : null;
    await atualizar(q, 'tasks', id, { titulo: d.titulo, quando: d.quando, feitaEm }, { titulo: 'title', quando: 'due_at', feitaEm: 'done_at' });
    return c.json({ ok: true });
  });
  app.delete('/tasks/:id', async (c) => {
    achar((await q('DELETE FROM tasks WHERE id = $1 RETURNING id', [uuid(c)]))[0], 'Lembrete');
    return c.json({ ok: true });
  });

  /* ─── Propostas ─── */
  // As parcelas vêm sempre da regra do simulador, nunca do navegador.
  const parcelas = (valorCentavos: number, prazo: number) => {
    const opcoes = simular(valorCentavos / 100);
    return { opcoes: JSON.stringify(opcoes), parcela: opcoes.find((o) => o.prazo === prazo)!.parcela * 100 };
  };
  app.get('/proposals', async (c) => c.json(await q(`SELECT ${PROPOSTA} FROM proposals p JOIN contacts c ON c.id = p.contact_id ORDER BY p.number DESC LIMIT 500`)));
  app.post('/proposals', async (c) => {
    const d = await ler(c, T.NovaProposta);
    achar((await q('SELECT 1 FROM contacts WHERE id = $1', [d.contatoId]))[0], 'Cliente');
    const { opcoes, parcela } = parcelas(d.valorCentavos, d.prazo);
    const p = await transacao(async (q) => {
      const [p] = await q(
        `INSERT INTO proposals (contact_id, value_cents, term, installment_cents, down_payment_cents, options, message, valid_until, token)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, token, number AS numero`,
        [d.contatoId, d.valorCentavos, d.prazo, parcela, d.entradaCentavos, opcoes, d.mensagem, d.validade, novoToken()],
      );
      await q('UPDATE contacts SET plan_value_cents = $2, plan_term = $3, updated_at = now() WHERE id = $1', [d.contatoId, d.valorCentavos, d.prazo]);
      return p;
    });
    return c.json(p, 201);
  });
  app.put('/proposals/:id', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.EditarProposta);
    const { opcoes, parcela } = parcelas(d.valorCentavos, d.prazo);
    const [p] = await q(
      `UPDATE proposals SET value_cents = $2, term = $3, installment_cents = $4, down_payment_cents = $5, options = $6, message = $7, valid_until = $8
       WHERE id = $1 AND status = 'rascunho' RETURNING id`,
      [id, d.valorCentavos, d.prazo, parcela, d.entradaCentavos, opcoes, d.mensagem, d.validade],
    );
    if (!p) throw new Falha(409, 'Só rascunho pode ser editado. Crie uma nova proposta.');
    return c.json({ ok: true });
  });
  app.post('/proposals/:id/status', async (c) => {
    const id = uuid(c);
    const { situacao } = await ler(c, T.SituacaoProposta);
    await transacao(async (q) => {
      const p = achar((await q('SELECT * FROM proposals WHERE id = $1 FOR UPDATE', [id]))[0], 'Proposta');
      if (p.status === situacao) return;
      if (situacao === 'enviada' && p.status !== 'rascunho') throw new Falha(409, 'Esta proposta já foi enviada.');
      if (situacao !== 'enviada' && p.status === 'rascunho') throw new Falha(409, 'Envie a proposta antes de registrar a resposta.');
      if ((await q('SELECT 1 FROM contracts WHERE proposal_id = $1', [id])).length) throw new Falha(409, 'Esta proposta já virou contrato.');
      await q(`UPDATE proposals SET status = $2, sent_at = CASE WHEN $2 = 'enviada' THEN now() ELSE sent_at END WHERE id = $1`, [id, situacao]);
      await registrar(q, p.contact_id, 'sistema', `Proposta nº ${p.number} ${situacao}.`);
      if (situacao === 'enviada') await avancarEtapa(q, p.contact_id, 'proposta', `Proposta nº ${p.number}`);
      if (situacao === 'aceita') await avancarEtapa(q, p.contact_id, 'negociacao', `Aceitou a proposta nº ${p.number}`);
    });
    return c.json({ ok: true });
  });
  app.delete('/proposals/:id', async (c) => {
    const [p] = await q(`DELETE FROM proposals WHERE id = $1 AND status = 'rascunho' RETURNING id`, [uuid(c)]);
    if (!p) throw new Falha(409, 'Só rascunho pode ser excluído.');
    return c.json({ ok: true });
  });

  /* ─── Contratos e comissões ─── */
  app.get('/contracts', async (c) => c.json(await q(`SELECT ${CONTRATO} FROM contracts k JOIN contacts c ON c.id = k.contact_id ORDER BY k.signed_on DESC, k.created_at DESC LIMIT 500`)));
  app.post('/contracts', async (c) => {
    const d = await ler(c, T.NovoContrato);
    const id = await transacao(async (q) => {
      achar((await q('SELECT 1 FROM contacts WHERE id = $1 FOR UPDATE', [d.contatoId]))[0], 'Cliente');
      if (d.propostaId) {
        const p = achar((await q('SELECT status FROM proposals WHERE id = $1 AND contact_id = $2 FOR UPDATE', [d.propostaId, d.contatoId]))[0], 'Proposta');
        if (p.status === 'recusada') throw new Falha(409, 'Esta proposta foi recusada.');
        if ((await q('SELECT 1 FROM contracts WHERE proposal_id = $1', [d.propostaId])).length) throw new Falha(409, 'Esta proposta já virou contrato.');
        await q(`UPDATE proposals SET status = 'aceita', sent_at = coalesce(sent_at, now()) WHERE id = $1`, [d.propostaId]);
      }
      const [k] = await q(
        `INSERT INTO contracts (contact_id, proposal_id, number, value_cents, term, installment_cents, down_payment_cents, signed_on, commission_bp, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
        [d.contatoId, d.propostaId ?? null, d.numero, d.valorCentavos, d.prazo, d.parcelaCentavos, d.entradaCentavos, d.assinadoEm, d.comissaoBp, d.observacoes],
      );
      const total = Math.round((d.valorCentavos * d.comissaoBp) / 10_000);
      if (total > 0) {
        // A sobra dos centavos vai na primeira parcela: a soma fecha com o total.
        const cada = Math.floor(total / d.comissaoVezes);
        await q(
          `INSERT INTO commissions (contract_id, installment, amount_cents, due_on)
           SELECT $1, n, $2::int + CASE WHEN n = 1 THEN $3::int ELSE 0 END, ($4::date + make_interval(months => n - 1))::date FROM generate_series(1, $5::int) n`,
          [k.id, cada, total - cada * d.comissaoVezes, d.comissaoPrimeira, d.comissaoVezes],
        );
      }
      await registrar(q, d.contatoId, 'sistema', `Contrato ${d.numero ? `${d.numero} ` : ''}registrado: ${reais(d.valorCentavos)} em ${d.prazo}x.`);
      await moverEtapa(q, d.contatoId, 'fechado', { nota: 'Contrato registrado' });
      return k.id;
    });
    return c.json({ id }, 201);
  });
  app.patch('/contracts/:id', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.EditarContrato);
    await transacao(async (q) => {
      const k = achar((await q('SELECT * FROM contracts WHERE id = $1 FOR UPDATE', [id]))[0], 'Contrato');
      if (k.status === 'cancelado' && d.situacao && d.situacao !== 'cancelado') throw new Falha(409, 'Contrato cancelado não volta. Registre um novo.');
      await atualizar(q, 'contracts', id, d, { numero: 'number', observacoes: 'notes', situacao: 'status' });
      if (d.situacao === 'cancelado' && k.status !== 'cancelado') {
        // O que já foi recebido fica no histórico; só as comissões em aberto caem.
        await q('UPDATE commissions SET canceled_at = now() WHERE contract_id = $1 AND paid_on IS NULL', [id]);
        await registrar(q, k.contact_id, 'sistema', `Contrato ${k.number} cancelado.`.replace('  ', ' '));
        const [outro] = await q(`SELECT 1 FROM contracts WHERE contact_id = $1 AND status <> 'cancelado' LIMIT 1`, [k.contact_id]);
        if (!outro) await moverEtapa(q, k.contact_id, 'perdido', { motivo: 'Contrato cancelado' });
      }
    });
    return c.json({ ok: true });
  });
  app.get('/commissions', async (c) =>
    c.json(await q(`SELECT ${COMISSAO} FROM commissions m JOIN contracts k ON k.id = m.contract_id JOIN contacts c ON c.id = k.contact_id ORDER BY m.paid_on IS NOT NULL OR m.canceled_at IS NOT NULL, m.due_on LIMIT 1000`)));
  app.patch('/commissions/:id', async (c) => {
    const id = uuid(c);
    const d = await ler(c, T.EditarComissao);
    const m = achar((await q('SELECT canceled_at FROM commissions WHERE id = $1', [id]))[0], 'Comissão');
    if (m.canceled_at) throw new Falha(409, 'Esta comissão foi cancelada com o contrato.');
    await atualizar(q, 'commissions', id, d, { pagaEm: 'paid_on', valorCentavos: 'amount_cents', vence: 'due_on' });
    return c.json({ ok: true });
  });

  return app;
}
