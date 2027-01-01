// Roda contra um Postgres real, num banco criado e apagado a cada execução.
// TEST_DATABASE_URL aponta para um servidor local. Nunca use o banco de produção aqui.
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { conectar, type Banco } from '@adriana/database';
import { migrar } from '../../../packages/database/src/migrate.ts';
import { criarApp } from '../src/app.ts';
import { salvarConta } from '../src/conta.ts';
import { csv } from '../src/csv.ts';

const servidor = process.env.TEST_DATABASE_URL;
const pular = servidor ? false : 'defina TEST_DATABASE_URL para rodar';
const nomeBanco = `crm_teste_${randomBytes(4).toString('hex')}`;
const wa = { numeroId: '111', token: 't', segredo: 'segredo-do-app', verificacao: 'palavra' };

let banco: Banco;
let app: ReturnType<typeof criarApp>;
let cookie = '';

async function admin(sql: string) {
  const c = new pg.Client({ connectionString: servidor });
  await c.connect();
  await c.query(sql);
  await c.end();
}
async function api(metodo: string, caminho: string, corpo?: unknown, headers: Record<string, string> = {}) {
  const r = await app.request(`http://crm.test/api${caminho}`, {
    method: metodo,
    headers: { 'content-type': 'application/json', cookie, ...headers },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const texto = await r.text();
  return { status: r.status, headers: r.headers, texto, corpo: r.headers.get('content-type')?.includes('json') ? JSON.parse(texto) : null };
}
let n = 0;
const telefone = () => `62 9${String(80000000 + ++n)}`;
async function novoContato(nome = 'Maria Souza', tel = telefone()) {
  const r = await api('POST', '/contacts', { nome, telefone: tel });
  assert.equal(r.status, 201, r.texto);
  return r.corpo.id as string;
}
const ficha = async (id: string) => (await api('GET', `/contacts/${id}`)).corpo;
const proposta = (contatoId: string, extra = {}) => ({ contatoId, valorCentavos: 2_000_000, prazo: 60, entradaCentavos: null, mensagem: '', validade: '2099-01-01', ...extra });
const contrato = (contatoId: string, extra = {}) => ({
  contatoId, numero: '', valorCentavos: 2_000_000, prazo: 60, parcelaCentavos: 49_300, entradaCentavos: null, assinadoEm: '2026-12-10',
  comissaoBp: 333, comissaoVezes: 3, comissaoPrimeira: '2027-01-31', observacoes: '', ...extra,
});

before(async () => {
  if (!servidor) return;
  assert.ok(!new URL(servidor).hostname.endsWith('.neon.tech'), 'Os testes não rodam no Neon.');
  await admin(`CREATE DATABASE ${nomeBanco}`);
  const url = new URL(servidor);
  url.pathname = `/${nomeBanco}`;
  banco = conectar(url.href);
  await migrar(banco);
  app = criarApp({ banco, whatsapp: wa });
});
after(async () => {
  if (!banco) return;
  await banco.fechar();
  await admin(`DROP DATABASE ${nomeBanco}`);
});

test('CRM', { skip: pular }, async (t) => {
  await t.test('sem login, nada dos clientes é lido', async () => {
    for (const c of ['/contacts', '/dashboard', '/proposals', '/contracts', '/commissions', '/tasks', '/settings', '/recovery', '/contacts/export.csv'])
      assert.equal((await api('GET', c)).status, 401, c);
  });

  await t.test('a conta é criada pelo comando e o usuário não diferencia maiúsculas', async () => {
    await assert.rejects(salvarConta(banco.q, { nome: 'Adriana', usuario: 'adriana', senha: 'curta1' }), /10 caracteres/);
    await assert.rejects(salvarConta(banco.q, { nome: 'Adriana', usuario: 'com espaço', senha: 'planos-2027' }), /usuário/i);
    await salvarConta(banco.q, { nome: 'Adriana', usuario: 'Adriana', senha: 'senha-antiga-1' });
    assert.equal((await api('POST', '/auth/login', { usuario: 'adriana', senha: 'senha-antiga-1' })).status, 200);
    // Rodar de novo troca a senha e desconecta quem estava dentro.
    await salvarConta(banco.q, { nome: 'Adriana', usuario: 'adriana', senha: 'planos-2027' });
    assert.equal((await banco.q('SELECT 1 FROM users')).length, 1);
    assert.equal((await banco.q('SELECT 1 FROM sessions')).length, 0);
    const r = await api('POST', '/auth/login', { usuario: ' ADRIANA ', senha: 'planos-2027' });
    assert.equal(r.status, 200, r.texto);
    assert.match(r.headers.get('set-cookie')!, /HttpOnly/i);
    cookie = r.headers.get('set-cookie')!.split(';')[0];
    assert.deepEqual((await api('GET', '/auth/me')).corpo.usuario, { nome: 'Adriana', usuario: 'adriana' });
  });

  await t.test('ninguém cria conta pela internet', async () => {
    assert.equal((await api('POST', '/auth/setup', { nome: 'X', usuario: 'x', senha: 'planos-2027' }, { cookie: '' })).status, 401);
  });

  await t.test('login certo entra, errado não, e o excesso é barrado', async () => {
    const ip = { 'x-nf-client-connection-ip': '9.9.9.9' };
    for (let i = 0; i < 8; i++) assert.equal((await api('POST', '/auth/login', { usuario: 'adriana', senha: 'errada' }, ip)).status, 401);
    assert.equal((await api('POST', '/auth/login', { usuario: 'adriana', senha: 'planos-2027' }, ip)).status, 429);
    const r = await api('POST', '/auth/login', { usuario: 'adriana', senha: 'planos-2027' });
    assert.equal(r.status, 200, r.texto);
    cookie = r.headers.get('set-cookie')!.split(';')[0];
    assert.equal((await api('GET', '/contacts')).status, 200);
  });

  await t.test('comando vindo de outro site é recusado', async () => {
    assert.equal((await api('POST', '/contacts', { nome: 'X Y', telefone: telefone() }, { origin: 'https://outro.com' })).status, 403);
  });

  await t.test('o mesmo telefone em outro formato não duplica o cadastro', async () => {
    await novoContato('Ana Lima', '(62) 98111-2222');
    const r = await api('POST', '/contacts', { nome: 'Ana L.', telefone: '556281112222' });
    assert.equal(r.status, 409);
    assert.match(r.corpo.erro, /Ana Lima/);
  });

  await t.test('lead do site entra no funil; repetido não altera o cadastro nem revela que existe', async () => {
    const lead = { nome: 'Clara Dias', telefone: '62 99999-1111', aceite: true, valorCentavos: 2_500_000, prazo: 48 };
    assert.equal((await api('POST', '/public/leads', { ...lead, aceite: false })).status, 400);
    const um = await api('POST', '/public/leads', lead);
    const dois = await api('POST', '/public/leads', { ...lead, nome: 'Nome Trocado' });
    assert.deepEqual([um.status, um.corpo], [dois.status, dois.corpo]);
    const [c, ...resto] = (await api('GET', '/contacts?busca=99999-1111')).corpo;
    assert.equal(resto.length, 0);
    assert.deepEqual([c.nome, c.etapa, c.origem, c.valorCentavos], ['Clara Dias', 'novo', 'site', 2_500_000]);
    assert.equal((await ficha(c.id)).atividades.filter((a: any) => a.tipo === 'sistema').length, 2);
  });

  await t.test('proposta recusa valor quebrado', async () => {
    const id = await novoContato('Valor Quebrado');
    const r = await api('POST', '/proposals', proposta(id, { valorCentavos: 2_050_000 }));
    assert.equal(r.status, 400);
    assert.match(r.corpo.erro, /5 em 5 mil/);
    assert.equal((await api('POST', '/proposals', proposta(id, { valorCentavos: 2_500_000 }))).status, 201);
  });

  await t.test('robô que preenche o campo invisível não vira lead', async () => {
    assert.equal((await api('POST', '/public/leads', { nome: 'Robo Bot', telefone: '62 99999-0000', aceite: true, empresa: 'spam' })).status, 201);
    assert.equal((await api('GET', '/contacts?busca=Robo')).corpo.length, 0);
  });

  await t.test('curinga na busca é tratado como texto', async () => {
    assert.equal((await api('GET', '/contacts?busca=%25')).corpo.length, 0);
  });

  await t.test('funil: perder exige motivo, fechar exige contrato e a ordem é respeitada', async () => {
    const [a, b, c] = [await novoContato('Aa Um'), await novoContato('Bb Dois'), await novoContato('Cc Tres')];
    for (const id of [a, b]) assert.equal((await api('POST', `/contacts/${id}/move`, { etapa: 'negociacao' })).status, 200);
    await api('POST', `/contacts/${c}/move`, { etapa: 'negociacao', antesDe: b });
    assert.deepEqual((await api('GET', '/contacts?etapa=negociacao')).corpo.map((x: any) => x.id), [a, c, b]);
    assert.equal((await api('POST', `/contacts/${a}/move`, { etapa: 'perdido' })).status, 400);
    assert.equal((await api('POST', `/contacts/${a}/move`, { etapa: 'fechado' })).status, 409);
    await api('POST', `/contacts/${a}/move`, { etapa: 'perdido', motivo: 'Não respondeu' });
    const f = await ficha(a);
    assert.equal(f.contato.motivoPerda, 'Não respondeu');
    assert.match(f.atividades[0].texto, /Negociação → Perdido/);
  });

  await t.test('proposta: parcela vem da regra, rascunho não é público e o link registra a visita', async () => {
    const id = await novoContato('Paula Reis');
    const p = (await api('POST', '/proposals', proposta(id))).corpo;
    assert.equal((await api('GET', `/public/proposals/${p.token}`)).status, 404);
    assert.equal((await api('POST', `/proposals/${p.id}/status`, { situacao: 'aceita' })).status, 409);
    await api('POST', `/proposals/${p.id}/status`, { situacao: 'enviada' });
    assert.equal((await ficha(id)).contato.etapa, 'proposta');
    assert.equal((await api('PUT', `/proposals/${p.id}`, proposta(id))).status, 409);

    await api('GET', `/public/proposals/${p.token}`);
    assert.equal((await ficha(id)).propostas[0].vistaEm, null, 'a visita da própria Adriana não conta');
    const publica = await api('GET', `/public/proposals/${p.token}`, undefined, { cookie: '' });
    assert.equal(publica.corpo.parcelaCentavos, 49_300);
    assert.equal(publica.corpo.opcoes.length, 11);
    assert.equal(publica.corpo.nome, 'Paula');
    assert.ok(!publica.texto.includes('Reis') && !publica.texto.includes('telefone'), 'o link não expõe dados pessoais');
    assert.ok((await ficha(id)).propostas[0].vistaEm);
  });

  await t.test('contrato fecha a venda, gera a comissão exata e não duplica', async () => {
    const id = await novoContato('Rita Melo');
    const p = (await api('POST', '/proposals', proposta(id))).corpo;
    await api('POST', `/proposals/${p.id}/status`, { situacao: 'enviada' });
    const envios = await Promise.all([1, 2].map(() => api('POST', '/contracts', contrato(id, { propostaId: p.id }))));
    assert.deepEqual(envios.map((e) => e.status).sort(), [201, 409], 'dois cliques, um contrato');
    const f = await ficha(id);
    assert.deepEqual([f.contato.etapa, f.propostas[0].situacao, f.contratos.length], ['fechado', 'aceita', 1]);
    assert.equal(f.contratos[0].comissaoCentavos, 66_600);
    const comissoes = (await api('GET', '/commissions')).corpo.filter((m: any) => m.contratoId === f.contratos[0].id);
    assert.deepEqual(comissoes.map((m: any) => m.vence), ['2027-01-31', '2027-02-28', '2027-03-31']);
    assert.equal((await api('DELETE', `/contacts/${id}`)).status, 409);

    await api('PATCH', `/commissions/${comissoes[0].id}`, { pagaEm: '2027-01-31' });
    await api('PATCH', `/contracts/${f.contratos[0].id}`, { situacao: 'cancelado' });
    const depois = (await ficha(id)).contratos[0];
    assert.equal(depois.recebidoCentavos, comissoes[0].valorCentavos, 'o que foi recebido continua');
    assert.equal(depois.comissaoCentavos, depois.recebidoCentavos, 'o que estava em aberto cai');
    assert.equal((await ficha(id)).contato.etapa, 'perdido');
  });

  await t.test('a sobra dos centavos entra na primeira comissão', async () => {
    const id = await novoContato('Lia Prado');
    await api('POST', '/contracts', contrato(id, { valorCentavos: 1_000_100, comissaoBp: 100 }));
    const k = (await ficha(id)).contratos[0];
    const v = (await api('GET', '/commissions')).corpo.filter((m: any) => m.contratoId === k.id).map((m: any) => m.valorCentavos);
    assert.deepEqual(v, [3335, 3333, 3333]);
  });

  await t.test('recuperação lista quem parou, menos quem tem lembrete marcado', async () => {
    const [a, b] = [await novoContato('Parada Um'), await novoContato('Parada Dois')];
    await banco.q(`UPDATE contacts SET created_at = now() - interval '20 days' WHERE id = ANY($1)`, [[a, b]]);
    await api('POST', '/tasks', { contatoId: b, titulo: 'Ligar', quando: '2099-01-01T12:00:00Z' });
    const lista = (await api('GET', '/recovery')).corpo.map((c: any) => c.id);
    assert.ok(lista.includes(a) && !lista.includes(b));
    await api('POST', `/contacts/${a}/whatsapp`, { texto: 'Oi!', via: 'link' });
    assert.ok(!(await api('GET', '/recovery')).corpo.some((c: any) => c.id === a), 'depois do contato, sai da lista');
  });

  await t.test('WhatsApp por link registra como aberto, sem afirmar que foi enviado', async () => {
    const id = await novoContato('Zilda Nunes', '62 97777-1234');
    const r = await api('POST', `/contacts/${id}/whatsapp`, { texto: 'Olá & tudo bem?', via: 'link' });
    assert.equal(r.corpo.link, 'https://wa.me/5562977771234?text=Ol%C3%A1%20%26%20tudo%20bem%3F');
    assert.equal((await ficha(id)).atividades[0].situacao, 'aberto');
  });

  await t.test('webhook da Meta: assinatura obrigatória, reenvio não duplica, "lido" não regride', async () => {
    const enviar = async (valor: object, segredo = wa.segredo) => {
      const corpo = JSON.stringify({ entry: [{ changes: [{ value: { metadata: { phone_number_id: '111' }, ...valor } }] }] });
      return app.request('http://crm.test/api/whatsapp/webhook', { method: 'POST', body: corpo, headers: { 'x-hub-signature-256': `sha256=${createHmac('sha256', segredo).update(corpo).digest('hex')}` } });
    };
    const msg = { contacts: [{ wa_id: '556288887777', profile: { name: 'Bia' } }], messages: [{ from: '556288887777', id: 'wamid.1', type: 'text', timestamp: '1767200000', text: { body: 'Quero saber do plano' } }] };
    assert.equal((await enviar(msg, 'falso')).status, 401);
    assert.equal((await enviar(msg)).status, 200);
    assert.equal((await enviar(msg)).status, 200);
    const [c] = (await api('GET', '/contacts?busca=Bia')).corpo;
    assert.equal(c.origem, 'whatsapp');
    assert.equal((await ficha(c.id)).atividades.filter((a: any) => a.tipo === 'whatsapp_recebido').length, 1);
    await banco.q(`INSERT INTO activities (contact_id, kind, body, status, wa_id) VALUES ($1, 'whatsapp_enviado', 'oi', 'enviado', 'wamid.2')`, [c.id]);
    await enviar({ statuses: [{ id: 'wamid.2', status: 'read' }] });
    await enviar({ statuses: [{ id: 'wamid.2', status: 'delivered' }] });
    assert.equal((await banco.q(`SELECT status FROM activities WHERE wa_id = 'wamid.2'`))[0].status, 'lido');
    assert.equal(await (await app.request('http://crm.test/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=palavra&hub.challenge=42')).text(), '42');
  });

  await t.test('painel conta o que existe, sem duplicar', async () => {
    const p = (await api('GET', '/dashboard')).corpo;
    const total = (await api('GET', '/contacts')).corpo.length;
    assert.equal(p.funil.reduce((s: number, f: any) => s + f.quantidade, 0), total);
    assert.equal(p.conversao.leads, total);
    assert.equal(p.conversao.contrato, 1, 'contrato cancelado não conta');
    assert.ok(p.conversao.proposta >= p.conversao.contrato && p.conversao.conversa >= p.conversao.proposta);
    assert.equal(p.meses.length, 6);
  });

  await t.test('trocar a senha desconecta as outras sessões', async () => {
    const antigo = cookie;
    const r = await api('POST', '/auth/password', { atual: 'planos-2027', nova: 'outra-senha-9' });
    assert.equal(r.status, 200, r.texto);
    assert.equal((await api('GET', '/contacts')).status, 401);
    cookie = r.headers.get('set-cookie')!.split(';')[0];
    assert.notEqual(cookie, antigo);
    assert.equal((await api('GET', '/contacts')).status, 200);
  });
});

test('planilha não executa fórmula vinda de um lead', () => {
  assert.ok(csv([['=HYPERLINK("http://x")', '+55 62 98122', 'a;b']]).endsWith(`"'=HYPERLINK(""http://x"")";+55 62 98122;"a;b"`));
});
