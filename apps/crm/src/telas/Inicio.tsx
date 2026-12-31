import { useState } from 'react';
import { nomeDaEtapa, nomeDaOrigem, type Painel, type Tarefa } from '@adriana/types';
import { Botao, Icone, Vazio } from '@adriana/ui';
import { useDados } from '../api';
import { diaLocal, reais } from '../formato';
import { Cabecalho, Carregar, FormContato, LinhaTarefa } from '../pecas';

const mesCurto = (m: string) => new Date(`${m}-15T12:00:00`).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');

export function Inicio({ nome }: { nome: string }) {
  const painel = useDados<Painel>('/dashboard');
  const tarefas = useDados<Tarefa[]>('/tasks');
  const [novo, setNovo] = useState(false);
  const recarregar = () => { void painel.recarregar(); void tarefas.recarregar(); };
  const deHoje = (l: Tarefa[]) => l.filter((t) => !t.feitaEm && diaLocal(new Date(t.quando)) <= diaLocal(new Date()));
  return (
    <>
      <Cabecalho titulo={`Olá, ${nome.split(' ')[0]}`} sub={new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}>
        <Botao onClick={() => setNovo(true)}><Icone nome="somar" />Nova cliente</Botao>
      </Cabecalho>

      <section className="painel" aria-labelledby="t-hoje">
        <div className="painel-topo"><h2 id="t-hoje">Para fazer hoje</h2><a href="#/lembretes">Ver todos</a></div>
        <Carregar de={tarefas}>{(l) => deHoje(l).length
          ? <ul className="lista">{deHoje(l).slice(0, 6).map((t) => <LinhaTarefa key={t.id} tarefa={t} aoMudar={recarregar} />)}</ul>
          : <p className="apoio">Nenhum lembrete para hoje.</p>}
        </Carregar>
        {!!painel.dados?.paraRecuperar && <a className="chamada" href="#/recuperar"><Icone nome="recuperar" />{painel.dados.paraRecuperar === 1 ? '1 pessoa está sem resposta' : `${painel.dados.paraRecuperar} pessoas estão sem resposta`}. Retomar contato</a>}
      </section>

      <Carregar de={painel}>{(p) => p.conversao.leads + p.funil.length === 0
        ? <Vazio titulo="Os números aparecem com a primeira cliente."><p>Cadastre alguém agora ou espere um pedido chegar pelo site.</p></Vazio>
        : <Numeros p={p} />}
      </Carregar>
      {novo && <FormContato aoFechar={() => setNovo(false)} aoSalvar={(id) => { window.location.hash = `#/clientes/${id}`; }} />}
    </>
  );
}

function Numeros({ p }: { p: Painel }) {
  const dif = p.leadsMes - p.leadsMesAnterior;
  const passos = [['Leads recebidos', p.conversao.leads], ['Conversaram', p.conversao.conversa], ['Receberam proposta', p.conversao.proposta], ['Fecharam contrato', p.conversao.contrato]] as const;
  const maximo = Math.max(1, ...p.meses.flatMap((m) => [m.leads, m.contratos]));
  const aberto = p.funil.filter((f) => ['proposta', 'negociacao'].includes(f.etapa));
  return (
    <>
      <section className="numeros" aria-label="Neste mês">
        <div><span>Vendido no mês</span><strong>{reais(p.vendidoMesCentavos)}</strong>
          {p.metaCentavos ? <><progress max={p.metaCentavos} value={p.vendidoMesCentavos} aria-label="Avanço da meta" /><small>{Math.round((p.vendidoMesCentavos / p.metaCentavos) * 100)}% da meta de {reais(p.metaCentavos)}</small></> : <small>{p.contratosMes === 1 ? '1 contrato' : `${p.contratosMes} contratos`}</small>}</div>
        <div><span>Leads no mês</span><strong>{p.leadsMes}</strong><small>{dif === 0 ? 'Igual ao mês passado' : `${Math.abs(dif)} a ${dif > 0 ? 'mais' : 'menos'} que no mês passado`}</small></div>
        <div><span>Em proposta e negociação</span><strong>{reais(aberto.reduce((s, f) => s + f.valorCentavos, 0))}</strong><small>{aberto.reduce((s, f) => s + f.quantidade, 0)} em andamento</small></div>
        <div><span>Comissão a receber</span><strong>{reais(p.comissaoAReceberCentavos)}</strong>
          {p.comissaoAtrasadaCentavos > 0 ? <small className="atrasada">{reais(p.comissaoAtrasadaCentavos)} em atraso</small> : <small>{reais(p.comissaoRecebidaMesCentavos)} recebidos no mês</small>}</div>
      </section>

      <div className="duas">
        <section className="painel" aria-labelledby="t-conv">
          <h2 id="t-conv">Conversão</h2>
          <p className="apoio">Quem chegou nos últimos 90 dias.</p>
          <ol className="conversao">
            {passos.map(([nome, n]) => {
              const pct = p.conversao.leads ? Math.round((n / p.conversao.leads) * 100) : 0;
              return <li key={nome} title={`${nome}: ${n} de ${p.conversao.leads}`}><span>{nome}</span><b>{n}</b><i style={{ width: `${Math.max(pct, n ? 1 : 0)}%` }} /><em>{pct}%</em></li>;
            })}
          </ol>
        </section>

        <section className="painel" aria-labelledby="t-meses">
          <h2 id="t-meses">Últimos 6 meses</h2>
          <p className="legenda"><span className="s1">Leads</span><span className="s2">Contratos</span></p>
          <div className="meses" role="img" aria-label={p.meses.map((m) => `${mesCurto(m.mes)}: ${m.leads} leads, ${m.contratos} contratos`).join('; ')}>
            {p.meses.map((m) => (
              <div key={m.mes} title={`${mesCurto(m.mes)}: ${m.leads} leads, ${m.contratos} contratos`}>
                <div className="colunas">
                  {[m.leads, m.contratos].map((n, i) => <span key={i} className={i ? 's2' : 's1'}><small>{n || ''}</small><i style={{ height: `${(n / maximo) * 100}%` }} /></span>)}
                </div>
                <small>{mesCurto(m.mes)}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="painel" aria-labelledby="t-funil">
          <div className="painel-topo"><h2 id="t-funil">Funil agora</h2><a href="#/funil">Abrir funil</a></div>
          <table><thead><tr><th>Etapa</th><th>Pessoas</th><th>Valor</th></tr></thead>
            <tbody>{(['novo', 'conversa', 'proposta', 'negociacao'] as const).map((e) => { const f = p.funil.find((x) => x.etapa === e); return <tr key={e}><td>{nomeDaEtapa(e)}</td><td>{f?.quantidade ?? 0}</td><td>{reais(f?.valorCentavos ?? 0)}</td></tr>; })}</tbody></table>
        </section>

        <section className="painel" aria-labelledby="t-origem">
          <h2 id="t-origem">De onde vieram</h2>
          <table><thead><tr><th>Origem, 90 dias</th><th>Leads</th><th>Contratos</th></tr></thead>
            <tbody>{p.origens.map((o) => <tr key={o.origem}><td>{nomeDaOrigem(o.origem)}</td><td>{o.leads}</td><td>{o.contratos}</td></tr>)}</tbody></table>
        </section>
      </div>
    </>
  );
}
