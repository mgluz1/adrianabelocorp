import { useState } from 'react';
import { formatarTelefone, nomeDaOrigem, type FichaDoContato } from '@adriana/types';
import { Botao, Icone, WhatsAppIcon } from '@adriana/ui';
import { api, useAcao, useDados } from '../api';
import { dia, diaLocal, haQuanto, quando, reais } from '../formato';
import { CartaoContrato, CartaoProposta, Carregar, FormContato, FormContrato, FormProposta, FormTarefa, JanelaWhatsApp, LinhaTarefa, SeletorEtapa, useMover } from '../pecas';

const TIPOS: Record<string, string> = { nota: 'Anotação', ligacao: 'Ligação', reuniao: 'Reunião', whatsapp_enviado: 'WhatsApp', whatsapp_recebido: 'Resposta no WhatsApp', sistema: 'Registro', etapa: 'Etapa' };
const ENVIO: Record<string, string> = { aberto: 'conversa aberta', enviado: 'enviada', entregue: 'entregue', lido: 'lida', falhou: 'não entregue' };

export function Ficha({ id, whatsappApi }: { id: string; whatsappApi: boolean }) {
  const ficha = useDados<FichaDoContato>(`/contacts/${id}`);
  const recarregar = () => void ficha.recarregar();
  const { mover, janelas } = useMover(recarregar);
  const [janela, setJanela] = useState<'' | 'editar' | 'whats' | 'tarefa' | 'proposta' | 'contrato'>('');
  const [tipo, setTipo] = useState('nota');
  const [texto, setTexto] = useState('');
  const [ocupado, executar] = useAcao();
  const fechar = () => setJanela('');
  const pronto = () => { fechar(); recarregar(); };

  return (
    <>
      <a className="voltar" href="#/clientes"><Icone nome="voltar" />Clientes</a>
      <Carregar de={ficha}>{({ contato: c, atividades, tarefas, propostas, contratos }) => (
        <>
          <header className="ficha-topo">
            <div><h1>{c.nome}</h1><p><a href={`tel:+${c.telefone}`}>{formatarTelefone(c.telefone)}</a>{c.cidade && `, ${c.cidade}`}</p></div>
            <SeletorEtapa contato={c} mover={(x, e) => void mover(x, e)} />
            <div className="acoes">
              <Botao tom="whatsapp" onClick={() => setJanela('whats')}><WhatsAppIcon />Mensagem</Botao>
              <Botao onClick={() => setJanela('proposta')}>Nova proposta</Botao>
              <Botao tom="linha" onClick={() => setJanela('tarefa')}>Lembrete</Botao>
            </div>
          </header>

          <div className="ficha">
            <div>
              {tarefas.some((t) => !t.feitaEm) && <section className="painel" aria-labelledby="f-lemb"><h2 id="f-lemb">Lembretes</h2><ul className="lista">{tarefas.filter((t) => !t.feitaEm).map((t) => <LinhaTarefa key={t.id} tarefa={t} semNome aoMudar={recarregar} />)}</ul></section>}
              <section className="painel" aria-labelledby="f-prop"><div className="painel-topo"><h2 id="f-prop">Propostas</h2></div>
                {propostas.length ? <ul className="cartoes">{propostas.map((p) => <CartaoProposta key={p.id} proposta={p} whatsappApi={whatsappApi} aoMudar={recarregar} />)}</ul> : <p className="apoio">Nenhuma proposta ainda.</p>}</section>
              <section className="painel" aria-labelledby="f-cont"><div className="painel-topo"><h2 id="f-cont">Contratos</h2><Botao tom="texto" pequeno onClick={() => setJanela('contrato')}>Registrar</Botao></div>
                {contratos.length ? <ul className="cartoes">{contratos.map((k) => <CartaoContrato key={k.id} contrato={k} aoMudar={recarregar} />)}</ul> : <p className="apoio">Nenhum contrato ainda.</p>}</section>
              <section className="painel" aria-labelledby="f-dados"><div className="painel-topo"><h2 id="f-dados">Cadastro</h2><Botao tom="texto" pequeno onClick={() => setJanela('editar')}>Editar</Botao></div>
                <dl>
                  <div><dt>Plano</dt><dd>{c.valorCentavos ? `${reais(c.valorCentavos)}${c.prazo ? ` em ${c.prazo}x` : ''}` : 'A definir'}</dd></div>
                  <div><dt>Chegou por</dt><dd>{nomeDaOrigem(c.origem)}, em {dia(diaLocal(new Date(c.criadoEm)))}</dd></div>
                  {c.procedimento && <div><dt>Procedimento</dt><dd>{c.procedimento}</dd></div>}
                  {c.email && <div><dt>E-mail</dt><dd>{c.email}</dd></div>}
                  {c.motivoPerda && <div><dt>Motivo da perda</dt><dd>{c.motivoPerda}</dd></div>}
                  {c.observacoes && <div><dt>Observações</dt><dd className="livre">{c.observacoes}</dd></div>}
                </dl>
                {contratos.length === 0 && <Botao tom="perigo" pequeno disabled={ocupado} onClick={async () => { if (confirm(`Excluir ${c.nome} e todo o histórico? Isso não pode ser desfeito.`) && await executar(() => api('DELETE', `/contacts/${id}`), 'Cadastro excluído.')) window.location.hash = '#/clientes'; }}>Excluir cadastro</Botao>}
              </section>
            </div>

            <section className="painel historico" aria-labelledby="f-hist">
              <h2 id="f-hist">Histórico</h2>
              <p className="apoio">{c.ultimoContato ? `Último contato ${haQuanto(c.ultimoContato)}.` : 'Ainda sem contato.'}</p>
              <form onSubmit={async (e) => { e.preventDefault(); if (await executar(() => api('POST', `/contacts/${id}/activities`, { tipo, texto }), 'Registrado.')) { setTexto(''); recarregar(); } }}>
                <div className="fichas" role="group" aria-label="Tipo de registro">{['nota', 'ligacao', 'reuniao'].map((t) => <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}>{TIPOS[t]}</button>)}</div>
                <textarea className="ui-entrada" aria-label="O que aconteceu" placeholder="O que aconteceu?" required maxLength={4000} value={texto} onChange={(e) => setTexto(e.target.value)} />
                <Botao type="submit" pequeno disabled={ocupado}>Registrar</Botao>
              </form>
              <ol className="linha-tempo">{atividades.map((a) => (
                <li key={a.id} className={`t-${a.tipo}`}><div><strong>{TIPOS[a.tipo] ?? a.tipo}{a.situacao && `, ${ENVIO[a.situacao]}`}</strong><time dateTime={a.em}>{quando(a.em)}</time></div><p>{a.texto}</p></li>))}
              </ol>
            </section>
          </div>

          {janelas}
          {janela === 'editar' && <FormContato contato={c} aoFechar={fechar} aoSalvar={pronto} />}
          {janela === 'whats' && <JanelaWhatsApp contato={c} modelo={c.etapa === 'perdido' ? 'retomar' : c.ultimoContato ? 'followup' : 'primeiro'} whatsappApi={whatsappApi} aoFechar={fechar} aoRegistrar={recarregar} />}
          {janela === 'tarefa' && <FormTarefa contato={c} aoFechar={fechar} aoSalvar={pronto} />}
          {janela === 'proposta' && <FormProposta contato={c} aoFechar={fechar} aoSalvar={pronto} />}
          {janela === 'contrato' && <FormContrato contato={c} aoFechar={fechar} aoSalvar={pronto} />}
        </>
      )}</Carregar>
    </>
  );
}
