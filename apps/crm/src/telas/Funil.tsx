import { useState } from 'react';
import { ETAPAS, type Contato, type Etapa } from '@adriana/types';
import { Botao, Icone, WhatsAppIcon } from '@adriana/ui';
import { useDados } from '../api';
import { haQuanto, reais, rotuloDoDia } from '../formato';
import { Cabecalho, Carregar, FormContato, JanelaWhatsApp, SeletorEtapa, useMover } from '../pecas';

export function Funil() {
  const lista = useDados<Contato[]>('/contacts');
  const { mover, janelas } = useMover(() => void lista.recarregar());
  const [aba, setAba] = useState<Etapa>('novo');
  const [novo, setNovo] = useState(false);
  const [conversa, setConversa] = useState<Contato | null>(null);
  const [arrastando, setArrastando] = useState<Contato | null>(null);
  const [alvo, setAlvo] = useState<{ etapa: Etapa; antesDe: string | null } | null>(null);

  function soltar() {
    if (arrastando && alvo && alvo.antesDe !== arrastando.id) {
      const { etapa, antesDe } = alvo;
      // Mostra no lugar novo antes da resposta; se a API recusar, a recarga desfaz.
      if (etapa !== 'perdido' && etapa !== 'fechado')
        lista.mudar((l) => {
          const resto = l.filter((c) => c.id !== arrastando.id);
          const i = antesDe ? resto.findIndex((c) => c.id === antesDe) : resto.length;
          return [...resto.slice(0, i), { ...arrastando, etapa }, ...resto.slice(i)];
        });
      void mover(arrastando, etapa, antesDe);
    }
    setArrastando(null);
    setAlvo(null);
  }

  return (
    <>
      <Cabecalho titulo="Funil" sub={<span className="so-largo">Arraste o cartão ou troque a etapa por ele.</span>}><Botao onClick={() => setNovo(true)}><Icone nome="somar" />Nova cliente</Botao></Cabecalho>
      <Carregar de={lista}>{(todos) => (
        <>
          <div className="abas so-estreito" role="group" aria-label="Etapa mostrada">
            {ETAPAS.map((e) => <button key={e.id} type="button" aria-pressed={aba === e.id} onClick={() => setAba(e.id)}>{e.nome} <b>{todos.filter((c) => c.etapa === e.id).length}</b></button>)}
          </div>
          <div className="quadro">
            {ETAPAS.map((e) => {
              const itens = todos.filter((c) => c.etapa === e.id);
              return (
                <section key={e.id} className={`coluna ${aba === e.id ? 'aberta' : ''} ${alvo?.etapa === e.id ? 'alvo' : ''}`} aria-label={e.nome}
                  onDragOver={(ev) => { ev.preventDefault(); if (ev.target === ev.currentTarget || !(ev.target as Element).closest('.cartao')) setAlvo({ etapa: e.id, antesDe: null }); }}
                  onDrop={(ev) => { ev.preventDefault(); soltar(); }}>
                  <h2>{e.nome} <b>{itens.length}</b></h2>
                  <p className="apoio">{reais(itens.reduce((s, c) => s + (c.valorCentavos ?? 0), 0))}</p>
                  {itens.map((c) => (
                    <article key={c.id} className={`cartao ${arrastando?.id === c.id ? 'arrastando' : ''} ${alvo?.antesDe === c.id ? 'antes' : ''}`} draggable
                      onDragStart={(ev) => { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', c.nome); setArrastando(c); }}
                      onDragEnd={() => { setArrastando(null); setAlvo(null); }}
                      onDragOver={(ev) => { ev.preventDefault(); setAlvo({ etapa: e.id, antesDe: c.id }); }}>
                      <div className="cartao-nome"><a href={`#/clientes/${c.id}`} draggable={false}>{c.nome}</a>
                        <button type="button" className="ui-so-icone zap" aria-label={`Mensagem para ${c.nome}`} onClick={() => setConversa(c)}><WhatsAppIcon className="ui-icone" /></button></div>
                      <p>{c.valorCentavos ? `${reais(c.valorCentavos)}${c.prazo ? ` em ${c.prazo}x` : ''}` : 'Valor a definir'}</p>
                      <p className="apoio">{c.proximaTarefa
                        ? <span className={new Date(c.proximaTarefa) < new Date() ? 'atrasada' : ''}>Lembrete: {rotuloDoDia(c.proximaTarefa)}</span>
                        : c.etapa === 'perdido' ? c.motivoPerda : c.ultimoContato ? `Último contato ${haQuanto(c.ultimoContato)}` : `Chegou ${haQuanto(c.criadoEm)}, sem contato`}</p>
                      <SeletorEtapa contato={c} mover={(x, et) => void mover(x, et)} />
                    </article>
                  ))}
                  {itens.length === 0 && <p className="coluna-vazia">Ninguém nesta etapa.</p>}
                </section>
              );
            })}
          </div>
        </>
      )}</Carregar>
      {janelas}
      {novo && <FormContato aoFechar={() => setNovo(false)} aoSalvar={() => { setNovo(false); void lista.recarregar(); }} />}
      {conversa && <JanelaWhatsApp contato={conversa} modelo={conversa.ultimoContato ? 'followup' : 'primeiro'} aoFechar={() => setConversa(null)} aoRegistrar={() => void lista.recarregar()} />}
    </>
  );
}
