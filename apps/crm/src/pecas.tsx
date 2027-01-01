// Peças usadas em mais de uma tela.
import { useState, type FormEvent, type ReactNode } from 'react';
import { ETAPAS, MOTIVOS_DE_PERDA, ORIGENS, PRAZOS, formatarTelefone, nomeDaEtapa, preencherModelo, type Ajustes, type Contato, type Contrato, type Etapa, type Proposta, type Tarefa } from '@adriana/types';
import { entradaReferencia, planoValido, simular } from '@adriana/simulator';
import { Botao, Campo, Icone, Janela, WhatsAppIcon } from '@adriana/ui';
import { api, avisar, ErroApi, useAcao, useDados } from './api';
import { DICA_PLANO, daquiA, dia, diaLocal, horaLocal, lerCentavos, lerPercentual, linkWhats, paraCampo, reais, redondo, rotuloDoDia } from './formato';

export function Cabecalho({ titulo, sub, children }: { titulo: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <header className="cabecalho">
      <div><h1>{titulo}</h1>{sub && <p>{sub}</p>}</div>
      {children && <div className="acoes">{children}</div>}
    </header>
  );
}

/** Enquanto carrega ou se falhar; depois, o conteúdo. */
export function Carregar<T>({ de, children }: { de: { dados?: T; erro?: string; recarregar: () => Promise<void> }; children: (d: T) => ReactNode }) {
  if (de.dados !== undefined) return <>{children(de.dados)}</>;
  if (de.erro) return <div className="ui-vazio"><p className="ui-vazio-titulo">{de.erro}</p><Botao tom="linha" onClick={() => void de.recarregar()}>Tentar de novo</Botao></div>;
  return <p className="carregando" role="status">Carregando…</p>;
}

export const Selo = ({ etapa }: { etapa: string }) => <span className={`selo selo-${etapa}`}>{nomeDaEtapa(etapa)}</span>;

const SITUACOES: Record<string, string> = { rascunho: 'Rascunho', enviada: 'Enviada', aceita: 'Aceita', recusada: 'Recusada', ativo: 'Ativo', concluido: 'Concluído', cancelado: 'Cancelado' };
export const Situacao = ({ de }: { de: string }) => <span className={`selo selo-${de}`}>{SITUACOES[de] ?? de}</span>;

function Rodape({ ocupado, aoFechar, texto = 'Salvar', children }: { ocupado: boolean; aoFechar: () => void; texto?: string; children?: ReactNode }) {
  return (
    <div className="rodape-form ui-largo">
      {children}
      <Botao tom="texto" onClick={aoFechar}>Voltar</Botao>
      <Botao type="submit" disabled={ocupado}>{ocupado ? 'Salvando…' : texto}</Botao>
    </div>
  );
}

const Prazo = (p: { valor: number | ''; mudar?: (n: number) => void; vazio?: boolean }) => (
  <select className="ui-entrada" name="prazo" {...(p.mudar ? { value: p.valor, onChange: (e) => p.mudar!(Number(e.target.value)) } : { defaultValue: p.valor })}>
    {p.vazio && <option value="">A definir</option>}
    {PRAZOS.map((n) => <option key={n} value={n}>{n}x</option>)}
  </select>
);

/* ─── Cliente ─── */
export function FormContato({ contato, aoFechar, aoSalvar }: { contato?: Contato; aoFechar: () => void; aoSalvar: (id: string) => void }) {
  const [ocupado, executar] = useAcao();
  function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (k: string) => String(f.get(k) ?? '');
    void executar(async () => {
      const corpo = {
        nome: t('nome'), telefone: t('telefone'), email: t('email').trim(), cidade: t('cidade'), procedimento: t('procedimento'), origem: t('origem'),
        valorCentavos: lerCentavos(f.get('valor')), prazo: Number(t('prazo')) || null, observacoes: t('observacoes'),
      };
      if (contato) {
        await api('PATCH', `/contacts/${contato.id}`, corpo);
        aoSalvar(contato.id);
      } else aoSalvar((await api<{ id: string }>('POST', '/contacts', corpo)).id);
    }, contato ? 'Cadastro atualizado.' : 'Cliente adicionada.');
  }
  return (
    <Janela titulo={contato ? 'Editar cadastro' : 'Nova cliente'} aoFechar={aoFechar}>
      <form className="grade-form" onSubmit={salvar}>
        <Campo rotulo="Nome"><input className="ui-entrada" name="nome" required minLength={2} maxLength={120} defaultValue={contato?.nome} autoComplete="off" /></Campo>
        <Campo rotulo="WhatsApp"><input className="ui-entrada" name="telefone" type="tel" required placeholder="(62) 90000-0000" defaultValue={contato && formatarTelefone(contato.telefone)} autoComplete="off" /></Campo>
        <Campo rotulo="Valor do plano"><input className="ui-entrada" name="valor" inputMode="decimal" placeholder="20.000" defaultValue={paraCampo(contato?.valorCentavos)} /></Campo>
        <Campo rotulo="Prazo"><Prazo valor={contato?.prazo ?? ''} vazio /></Campo>
        <Campo rotulo="Como chegou">
          <select className="ui-entrada" name="origem" defaultValue={contato?.origem ?? 'whatsapp'}>{ORIGENS.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}</select>
        </Campo>
        <Campo rotulo="Cidade"><input className="ui-entrada" name="cidade" maxLength={80} defaultValue={contato?.cidade} /></Campo>
        <Campo rotulo="Procedimento de interesse" dica="Informação de saúde. Anote só se a cliente contou e for útil."><input className="ui-entrada" name="procedimento" maxLength={80} defaultValue={contato?.procedimento} /></Campo>
        <Campo rotulo="E-mail"><input className="ui-entrada" name="email" type="email" maxLength={160} defaultValue={contato?.email} /></Campo>
        <Campo rotulo="Observações" largo><textarea className="ui-entrada" name="observacoes" maxLength={4000} defaultValue={contato?.observacoes} /></Campo>
        <Rodape ocupado={ocupado} aoFechar={aoFechar} texto={contato ? 'Salvar' : 'Adicionar cliente'} />
      </form>
    </Janela>
  );
}

/* ─── Mudar de etapa ─── */
export function useMover(aoMudar: () => void) {
  const [pedido, setPedido] = useState<{ tipo: 'perda' | 'contrato'; contato: Contato } | null>(null);
  const [ocupado, executar] = useAcao();
  async function mover(contato: Contato, etapa: Etapa, antesDe?: string | null) {
    if (etapa === 'perdido' && contato.etapa !== 'perdido') return setPedido({ tipo: 'perda', contato });
    try {
      await api('POST', `/contacts/${contato.id}/move`, { etapa, antesDe });
    } catch (e) {
      // Fechar sem contrato: em vez de só negar, abre o registro do contrato.
      if (etapa === 'fechado' && e instanceof ErroApi && e.status === 409) setPedido({ tipo: 'contrato', contato });
      else avisar((e as Error).message, true);
    }
    aoMudar();
  }
  const fechar = () => setPedido(null);
  const janelas = pedido && (pedido.tipo === 'contrato'
    ? <FormContrato contato={pedido.contato} aoFechar={fechar} aoSalvar={() => { fechar(); aoMudar(); }} />
    : (
      <Janela titulo={`Por que ${pedido.contato.nome.split(' ')[0]} não seguiu?`} aoFechar={fechar}>
        <form className="grade-form" onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const motivo = [f.get('motivo'), String(f.get('detalhe')).trim()].filter(Boolean).join(': ');
          if (await executar(() => api('POST', `/contacts/${pedido.contato.id}/move`, { etapa: 'perdido', motivo }), 'Motivo registrado.')) { fechar(); aoMudar(); }
        }}>
          <Campo rotulo="Motivo" largo><select className="ui-entrada" name="motivo">{MOTIVOS_DE_PERDA.map((m) => <option key={m}>{m}</option>)}</select></Campo>
          <Campo rotulo="Detalhe (opcional)" dica="Depois de 30 dias, ela aparece em Recuperar." largo><input className="ui-entrada" name="detalhe" maxLength={200} /></Campo>
          <Rodape ocupado={ocupado} aoFechar={fechar} texto="Marcar como perdida" />
        </form>
      </Janela>
    ));
  return { mover, janelas };
}

export function SeletorEtapa({ contato, mover, className = '' }: { contato: Contato; mover: (c: Contato, e: Etapa) => void; className?: string }) {
  return (
    <select className={`seletor-etapa ${className}`} aria-label={`Etapa de ${contato.nome}`} value={contato.etapa} onChange={(e) => mover(contato, e.target.value as Etapa)}>
      {ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
    </select>
  );
}

/* ─── WhatsApp ─── */
export function JanelaWhatsApp({ contato, modelo = 'followup', link, whatsappApi, aoFechar, aoRegistrar }: {
  contato: { id: string; nome: string; telefone: string }; modelo?: string; link?: string; whatsappApi?: boolean; aoFechar: () => void; aoRegistrar?: () => void;
}) {
  const ajustes = useDados<Ajustes>('/settings');
  return (
    <Janela titulo={`Mensagem para ${contato.nome.split(' ')[0]}`} aoFechar={aoFechar}>
      <Carregar de={ajustes}>{(a) => <Mensagem {...{ contato, modelo, link, whatsappApi, aoFechar, aoRegistrar }} modelos={a.modelos} />}</Carregar>
    </Janela>
  );
}
function Mensagem({ contato, modelo, link, whatsappApi, modelos, aoFechar, aoRegistrar }: Parameters<typeof JanelaWhatsApp>[0] & { modelos: Ajustes['modelos'] }) {
  // Modelo com {link} só serve quando há uma proposta para enviar.
  const uteis = modelos.filter((m) => link || !m.texto.includes('{link}'));
  const [texto, setTexto] = useState(() => {
    const m = uteis.find((x) => x.id === modelo) ?? uteis[0];
    const t = m ? preencherModelo(m.texto, { nome: contato.nome, link }) : '';
    return link && !t.includes(link) ? `${t}\n\n${link}`.trim() : t;
  });
  const [ocupado, executar] = useAcao();
  const registrar = (via: 'link' | 'api') => api('POST', `/contacts/${contato.id}/whatsapp`, { texto, via });
  return (
    <div className="mensagem">
      {uteis.length > 0 && (
        <div className="fichas" role="group" aria-label="Mensagens prontas">
          {uteis.map((m) => <button key={m.id} type="button" onClick={() => setTexto(preencherModelo(m.texto, { nome: contato.nome, link }))}>{m.nome}</button>)}
        </div>
      )}
      <Campo rotulo="Mensagem"><textarea className="ui-entrada alta" value={texto} maxLength={4000} onChange={(e) => setTexto(e.target.value)} /></Campo>
      <div className="rodape-form">
        {whatsappApi && (
          <Botao tom="linha" disabled={ocupado || !texto.trim()} onClick={async () => { if (await executar(() => registrar('api'), 'Mensagem enviada.')) { aoRegistrar?.(); aoFechar(); } }}>{ocupado ? 'Enviando…' : 'Enviar pelo CRM'}</Botao>
        )}
        {/* É um link de verdade: abre o aplicativo na hora, sem depender do registro. */}
        <a
          className="ui-botao ui-whatsapp"
          href={linkWhats(contato.telefone, texto)}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!texto.trim()}
          onClick={(e) => {
            if (!texto.trim()) return e.preventDefault();
            registrar('link').then(() => aoRegistrar?.(), (x: Error) => avisar(`A conversa abriu, mas não entrou no histórico. ${x.message}`, true));
            // Fecha depois do clique: remover o link agora cancelaria a abertura.
            setTimeout(aoFechar, 50);
          }}
        ><WhatsAppIcon />Abrir no WhatsApp</a>
      </div>
      <p className="ui-dica">Você revisa e toca em enviar dentro do WhatsApp. O histórico guarda que a conversa foi aberta.</p>
    </div>
  );
}

/* ─── Lembretes ─── */
export function FormTarefa({ contato, aoFechar, aoSalvar }: { contato?: { id: string; nome: string }; aoFechar: () => void; aoSalvar: () => void }) {
  const [em, setEm] = useState(horaLocal(daquiA(1, 9)));
  const [ocupado, executar] = useAcao();
  return (
    <Janela titulo={contato ? `Lembrete sobre ${contato.nome.split(' ')[0]}` : 'Novo lembrete'} aoFechar={aoFechar}>
      <form className="grade-form" onSubmit={async (e) => {
        e.preventDefault();
        const titulo = String(new FormData(e.currentTarget).get('titulo'));
        if (await executar(() => api('POST', '/tasks', { contatoId: contato?.id, titulo, quando: new Date(em).toISOString() }), 'Lembrete criado.')) aoSalvar();
      }}>
        <Campo rotulo="O que fazer" largo><input className="ui-entrada" name="titulo" required maxLength={200} defaultValue={contato ? 'Retomar a conversa' : ''} /></Campo>
        <div className="fichas ui-largo" role="group" aria-label="Quando">
          {[['Amanhã', 1], ['Em 3 dias', 3], ['Em 1 semana', 7], ['Em 1 mês', 30]].map(([n, d]) => <button key={n} type="button" onClick={() => setEm(horaLocal(daquiA(Number(d), 9)))}>{n}</button>)}
        </div>
        <Campo rotulo="Dia e hora" largo><input className="ui-entrada" type="datetime-local" required value={em} onChange={(e) => setEm(e.target.value)} /></Campo>
        <Rodape ocupado={ocupado} aoFechar={aoFechar} texto="Criar lembrete" />
      </form>
    </Janela>
  );
}

export function LinhaTarefa({ tarefa: t, semNome, aoMudar }: { tarefa: Tarefa; semNome?: boolean; aoMudar: () => void }) {
  const [ocupado, executar] = useAcao();
  const [conversa, setConversa] = useState(false);
  const atrasada = !t.feitaEm && new Date(t.quando) < new Date();
  const alterar = (corpo: object, ok: string) => void executar(() => api('PATCH', `/tasks/${t.id}`, corpo).then(aoMudar), ok);
  return (
    <li className={`tarefa ${t.feitaEm ? 'feita' : ''}`}>
      <button type="button" className="marcar" disabled={ocupado} aria-pressed={!!t.feitaEm} aria-label={`${t.feitaEm ? 'Reabrir' : 'Concluir'}: ${t.titulo}`} onClick={() => alterar({ feita: !t.feitaEm }, t.feitaEm ? 'Lembrete reaberto.' : 'Feito.')}>
        <Icone nome="certo" />
      </button>
      <div className="tarefa-texto">
        <strong>{t.titulo}</strong>
        <span>
          {!semNome && t.contatoId && <><a href={`#/clientes/${t.contatoId}`}>{t.contatoNome}</a>, </>}
          <span className={atrasada ? 'atrasada' : ''}>{atrasada ? 'atrasado, ' : ''}{rotuloDoDia(t.quando)}</span>
        </span>
      </div>
      {!t.feitaEm && (
        <div className="tarefa-acoes">
          <Botao tom="texto" pequeno disabled={ocupado} onClick={() => alterar({ quando: daquiA(1, 9).toISOString() }, 'Adiado para amanhã às 9h.')}>Adiar</Botao>
          {t.contatoId && !semNome && <button type="button" className="ui-so-icone zap" aria-label={`Mensagem para ${t.contatoNome}`} onClick={() => setConversa(true)}><WhatsAppIcon className="ui-icone" /></button>}
        </div>
      )}
      {conversa && <JanelaWhatsApp contato={{ id: t.contatoId!, nome: t.contatoNome!, telefone: t.contatoTelefone! }} aoFechar={() => setConversa(false)} aoRegistrar={aoMudar} />}
    </li>
  );
}

/* ─── Escolher cliente ─── */
export function EscolherContato({ titulo, aoFechar, aoEscolher }: { titulo: string; aoFechar: () => void; aoEscolher: (c: Contato) => void }) {
  const [busca, setBusca] = useState('');
  const [novo, setNovo] = useState(false);
  const lista = useDados<Contato[]>(`/contacts?busca=${encodeURIComponent(busca)}`);
  if (novo) return <FormContato aoFechar={() => setNovo(false)} aoSalvar={async (id) => aoEscolher((await api<{ contato: Contato }>('GET', `/contacts/${id}`)).contato)} />;
  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      <div className="escolher">
        <input className="ui-entrada" type="search" aria-label="Buscar cliente" placeholder="Nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <ul>
          {lista.dados?.slice(0, 30).map((c) => <li key={c.id}><button type="button" onClick={() => aoEscolher(c)}><strong>{c.nome}</strong><span>{formatarTelefone(c.telefone)}</span></button></li>)}
          {lista.dados?.length === 0 && <li className="carregando">Ninguém com esse nome.</li>}
        </ul>
        <Botao tom="linha" onClick={() => setNovo(true)}><Icone nome="somar" />Nova cliente</Botao>
      </div>
    </Janela>
  );
}

/* ─── Proposta ─── */
export function FormProposta({ contato, proposta, inicial, aoFechar, aoSalvar }: {
  contato: { id: string; nome: string; valorCentavos?: number | null; prazo?: number | null }; proposta?: Proposta; inicial?: { valorCentavos: number; prazo: number }; aoFechar: () => void; aoSalvar: () => void;
}) {
  const ajustes = useDados<Ajustes>('/settings');
  const base = proposta ?? inicial ?? contato;
  const [valor, setValor] = useState(paraCampo(base.valorCentavos ?? 2_000_000));
  const [prazo, setPrazo] = useState(base.prazo ?? 60);
  const [ocupado, executar] = useAcao();
  let centavos: number | null = null;
  try { centavos = lerCentavos(valor); } catch { /* ainda digitando */ }
  const parcela = centavos && planoValido(centavos / 100) ? simular(centavos / 100).find((o) => o.prazo === prazo)?.parcela : undefined;
  const referencia = centavos ? entradaReferencia(centavos / 100) : null;
  return (
    <Janela titulo={proposta ? `Editar proposta nº ${proposta.numero}` : `Proposta para ${contato.nome.split(' ')[0]}`} aoFechar={aoFechar}>
      <Carregar de={ajustes}>{(a) => (
        <form className="grade-form" onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const ok = await executar(async () => {
            const corpo = { valorCentavos: lerCentavos(valor), prazo, entradaCentavos: lerCentavos(f.get('entrada')), mensagem: String(f.get('mensagem')), validade: f.get('validade') };
            await (proposta ? api('PUT', `/proposals/${proposta.id}`, corpo) : api('POST', '/proposals', { ...corpo, contatoId: contato.id }));
          }, proposta ? 'Rascunho atualizado.' : 'Rascunho criado. Confira e libere o envio.');
          if (ok) aoSalvar();
        }}>
          <Campo rotulo="Valor do plano" dica={DICA_PLANO}><input className="ui-entrada" inputMode="decimal" required value={valor} onChange={(e) => setValor(e.target.value)} onBlur={() => setValor(redondo(valor))} /></Campo>
          <Campo rotulo="Prazo"><Prazo valor={prazo} mudar={setPrazo} /></Campo>
          <p className="previa ui-largo" aria-live="polite">{parcela ? <><span>{prazo}x de</span> <strong>{reais(parcela * 100)}</strong></> : 'Informe um valor redondo para ver a parcela.'}</p>
          <Campo rotulo="Entrada" dica={referencia ? `Referência para este valor: ${reais(referencia * 100)}. Confirme antes de usar.` : 'Deixe vazio para mostrar “a confirmar”.'}>
            <input className="ui-entrada" name="entrada" inputMode="decimal" placeholder="A confirmar" defaultValue={paraCampo(proposta?.entradaCentavos)} />
          </Campo>
          <Campo rotulo="Válida até"><input className="ui-entrada" type="date" name="validade" required min={diaLocal(new Date())} defaultValue={proposta?.validade ?? diaLocal(daquiA(a.validadeDias))} /></Campo>
          <Campo rotulo="Recado para a cliente" largo>
            <textarea className="ui-entrada" name="mensagem" maxLength={1500} defaultValue={proposta?.mensagem ?? 'Preparei esta proposta a partir da nossa conversa. Se quiser mudar o valor ou o prazo, é só me chamar.'} />
          </Campo>
          <Rodape ocupado={ocupado} aoFechar={aoFechar} texto={proposta ? 'Salvar rascunho' : 'Criar proposta'} />
        </form>
      )}</Carregar>
    </Janela>
  );
}

export function CartaoProposta({ proposta: p, comNome, whatsappApi, aoMudar }: { proposta: Proposta; comNome?: boolean; whatsappApi?: boolean; aoMudar: () => void }) {
  const [janela, setJanela] = useState<'' | 'editar' | 'enviar' | 'contrato'>('');
  const [ocupado, executar] = useAcao();
  const link = `${window.location.origin}/proposta/${p.token}`;
  const situacao = (s: string, ok: string) => executar(() => api('POST', `/proposals/${p.id}/status`, { situacao: s }).then(aoMudar), ok);
  const contato = { id: p.contatoId, nome: p.contatoNome, telefone: p.contatoTelefone, valorCentavos: p.valorCentavos, prazo: p.prazo };
  const fechar = () => setJanela('');
  return (
    <li className="cartao-linha">
      <div className="cartao-topo">
        <div>
          {comNome && <a className="nome" href={`#/clientes/${p.contatoId}`}>{p.contatoNome}</a>}
          <strong className="cifra">{p.prazo}x de {reais(p.parcelaCentavos)}</strong>
          <span className="apoio">Nº {p.numero}, plano de {reais(p.valorCentavos)}. Entrada {p.entradaCentavos === null ? 'a confirmar' : reais(p.entradaCentavos)}.</span>
          <span className="apoio">{p.vencida ? <b className="atrasada">Venceu em {dia(p.validade)}</b> : `Válida até ${dia(p.validade)}`}{p.situacao !== 'rascunho' && (p.vistaEm ? `. A cliente abriu: ${rotuloDoDia(p.vistaEm).toLowerCase()}` : '. A cliente ainda não abriu')}</span>
        </div>
        <Situacao de={p.situacao} />
      </div>
      <div className="acoes">
        {p.situacao === 'rascunho' && <>
          <Botao pequeno disabled={ocupado} onClick={async () => { if (await situacao('enviada', 'Link liberado.')) setJanela('enviar'); }}>Liberar e enviar</Botao>
          <Botao pequeno tom="linha" onClick={() => setJanela('editar')}>Editar</Botao>
          <Botao pequeno tom="perigo" disabled={ocupado} onClick={() => { if (confirm(`Excluir o rascunho nº ${p.numero}?`)) void executar(() => api('DELETE', `/proposals/${p.id}`).then(aoMudar), 'Rascunho excluído.'); }}>Excluir</Botao>
        </>}
        {p.situacao !== 'rascunho' && <>
          {p.situacao !== 'recusada' && !p.temContrato && <Botao pequeno onClick={() => setJanela('contrato')}>Registrar contrato</Botao>}
          {p.situacao === 'enviada' && <Botao pequeno tom="linha" onClick={() => setJanela('enviar')}><WhatsAppIcon />Enviar</Botao>}
          <a className="ui-botao ui-linha ui-pequeno" href={link} target="_blank" rel="noreferrer">Ver</a>
          {p.situacao === 'enviada' && <>
            <Botao pequeno tom="texto" disabled={ocupado} onClick={() => void situacao('aceita', 'Proposta aceita.')}>Aceitou</Botao>
            <Botao pequeno tom="perigo" disabled={ocupado} onClick={() => void situacao('recusada', 'Proposta recusada.')}>Recusou</Botao>
          </>}
        </>}
      </div>
      {janela === 'editar' && <FormProposta contato={contato} proposta={p} aoFechar={fechar} aoSalvar={() => { fechar(); aoMudar(); }} />}
      {janela === 'enviar' && <JanelaWhatsApp contato={contato} modelo="proposta" link={link} whatsappApi={whatsappApi} aoFechar={fechar} aoRegistrar={aoMudar} />}
      {janela === 'contrato' && <FormContrato contato={contato} proposta={p} aoFechar={fechar} aoSalvar={() => { fechar(); aoMudar(); }} />}
    </li>
  );
}

/* ─── Contrato ─── */
export function FormContrato({ contato, proposta, aoFechar, aoSalvar }: { contato: { id: string; nome: string; valorCentavos?: number | null; prazo?: number | null }; proposta?: Proposta; aoFechar: () => void; aoSalvar: () => void }) {
  const ajustes = useDados<Ajustes>('/settings');
  return (
    <Janela titulo={`Contrato de ${contato.nome.split(' ')[0]}`} aoFechar={aoFechar}>
      <Carregar de={ajustes}>{(a) => <CamposContrato {...{ contato, proposta, aoFechar, aoSalvar }} ajustes={a} />}</Carregar>
    </Janela>
  );
}
function CamposContrato({ contato, proposta, ajustes, aoFechar, aoSalvar }: Parameters<typeof FormContrato>[0] & { ajustes: Ajustes }) {
  const [ocupado, executar] = useAcao();
  const [v, setV] = useState({
    valor: paraCampo(proposta?.valorCentavos ?? contato.valorCentavos), prazo: proposta?.prazo ?? contato.prazo ?? 60,
    comissao: ajustes.comissaoBp === null ? '' : String(ajustes.comissaoBp / 100).replace('.', ','), vezes: ajustes.comissaoVezes,
  });
  const ler = <T,>(fn: () => T) => { try { return fn(); } catch { return null; } };
  const valor = ler(() => lerCentavos(v.valor));
  const bp = ler(() => lerPercentual(v.comissao));
  const parcela = valor ? (simular(valor / 100).find((o) => o.prazo === v.prazo)?.parcela ?? 0) * 100 : null;
  return (
    <form className="grade-form" onSubmit={async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const ok = await executar(() => {
        const comissaoBp = lerPercentual(v.comissao);
        if (comissaoBp === null) throw new Error('Informe a comissão. Use 0 se não houver.');
        return api('POST', '/contracts', {
          contatoId: contato.id, propostaId: proposta?.id, numero: String(f.get('numero')), valorCentavos: lerCentavos(v.valor), prazo: v.prazo,
          parcelaCentavos: lerCentavos(f.get('parcela')), entradaCentavos: lerCentavos(f.get('entrada')), assinadoEm: f.get('assinado'),
          comissaoBp, comissaoVezes: v.vezes, comissaoPrimeira: f.get('primeira'), observacoes: String(f.get('observacoes')),
        });
      }, 'Contrato registrado. Venda fechada!');
      if (ok) aoSalvar();
    }}>
      <Campo rotulo="Valor do plano"><input className="ui-entrada" inputMode="decimal" required value={v.valor} onChange={(e) => setV({ ...v, valor: e.target.value })} /></Campo>
      <Campo rotulo="Prazo"><Prazo valor={v.prazo} mudar={(prazo) => setV({ ...v, prazo })} /></Campo>
      <Campo rotulo="Parcela" dica="Confira com o contrato assinado."><input key={`${valor}-${v.prazo}`} className="ui-entrada" name="parcela" inputMode="decimal" required defaultValue={paraCampo(parcela)} /></Campo>
      <Campo rotulo="Entrada"><input className="ui-entrada" name="entrada" inputMode="decimal" defaultValue={paraCampo(proposta?.entradaCentavos)} /></Campo>
      <Campo rotulo="Assinado em"><input className="ui-entrada" type="date" name="assinado" required max={diaLocal(new Date())} defaultValue={diaLocal(new Date())} /></Campo>
      <Campo rotulo="Número do contrato"><input className="ui-entrada" name="numero" maxLength={60} /></Campo>
      <fieldset className="bloco-form ui-largo">
        <legend>Sua comissão</legend>
        <Campo rotulo="Percentual" dica={bp !== null && valor ? `Total de ${reais(Math.round((valor * bp) / 10_000))}` : 'Sobre o valor do plano.'}><input className="ui-entrada" inputMode="decimal" required placeholder="%" value={v.comissao} onChange={(e) => setV({ ...v, comissao: e.target.value })} /></Campo>
        <Campo rotulo="Recebe em"><select className="ui-entrada" value={v.vezes} onChange={(e) => setV({ ...v, vezes: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, i) => <option key={i} value={i + 1}>{i + 1}x</option>)}</select></Campo>
        <Campo rotulo="Primeiro recebimento"><input className="ui-entrada" type="date" name="primeira" required defaultValue={diaLocal(daquiA(30))} /></Campo>
      </fieldset>
      <Campo rotulo="Observações" largo><textarea className="ui-entrada" name="observacoes" maxLength={2000} /></Campo>
      <Rodape ocupado={ocupado} aoFechar={aoFechar} texto="Registrar contrato" />
    </form>
  );
}

export function CartaoContrato({ contrato: k, comNome, aoMudar }: { contrato: Contrato; comNome?: boolean; aoMudar: () => void }) {
  const [ocupado, executar] = useAcao();
  const mudar = (situacao: string, ok: string) => void executar(() => api('PATCH', `/contracts/${k.id}`, { situacao }).then(aoMudar), ok);
  return (
    <li className="cartao-linha">
      <div className="cartao-topo">
        <div>
          {comNome && <a className="nome" href={`#/clientes/${k.contatoId}`}>{k.contatoNome}</a>}
          <strong className="cifra">{reais(k.valorCentavos)}</strong>
          <span className="apoio">{k.prazo}x de {reais(k.parcelaCentavos)}. Assinado em {dia(k.assinadoEm)}{k.numero && `, nº ${k.numero}`}.</span>
          <span className="apoio">Comissão de {reais(k.comissaoCentavos)}, recebido {reais(k.recebidoCentavos)}.</span>
        </div>
        <Situacao de={k.situacao} />
      </div>
      {k.situacao !== 'cancelado' && (
        <div className="acoes">
          {k.situacao === 'ativo' && <Botao pequeno tom="linha" disabled={ocupado} onClick={() => mudar('concluido', 'Contrato concluído.')}>Concluir</Botao>}
          <Botao pequeno tom="perigo" disabled={ocupado} onClick={() => { if (confirm(`Cancelar o contrato de ${k.contatoNome}? As comissões em aberto serão canceladas e isso não pode ser desfeito.`)) mudar('cancelado', 'Contrato cancelado.'); }}>Cancelar contrato</Botao>
        </div>
      )}
    </li>
  );
}
