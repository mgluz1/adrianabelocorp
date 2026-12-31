import { useState } from 'react';
import type { Contato, Proposta } from '@adriana/types';
import { Botao, Icone, Vazio } from '@adriana/ui';
import { useDados } from '../api';
import { Cabecalho, Carregar, CartaoProposta, EscolherContato, FormProposta } from '../pecas';

const FILTROS = [['', 'Todas'], ['rascunho', 'Rascunhos'], ['enviada', 'Enviadas'], ['aceita', 'Aceitas'], ['recusada', 'Recusadas']];

export function Propostas() {
  const lista = useDados<Proposta[]>('/proposals');
  const [filtro, setFiltro] = useState('');
  const [escolher, setEscolher] = useState(false);
  const [contato, setContato] = useState<Contato | null>(null);
  const recarregar = () => void lista.recarregar();
  return (
    <>
      <Cabecalho titulo="Propostas"><Botao onClick={() => setEscolher(true)}><Icone nome="somar" />Nova proposta</Botao></Cabecalho>
      <div className="abas" role="group" aria-label="Situação">{FILTROS.map(([id, nome]) => <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{nome}</button>)}</div>
      <Carregar de={lista}>{(l) => { const itens = l.filter((p) => !filtro || p.situacao === filtro); return itens.length
        ? <ul className="cartoes">{itens.map((p) => <CartaoProposta key={p.id} proposta={p} comNome aoMudar={recarregar} />)}</ul>
        : <Vazio titulo="Nenhuma proposta aqui."><p>Escolha uma cliente, o valor e o prazo. A página da proposta fica pronta na hora.</p></Vazio>; }}</Carregar>
      {escolher && <EscolherContato titulo="Para quem é a proposta?" aoFechar={() => setEscolher(false)} aoEscolher={(c) => { setEscolher(false); setContato(c); }} />}
      {contato && <FormProposta contato={contato} aoFechar={() => setContato(null)} aoSalvar={() => { setContato(null); recarregar(); }} />}
    </>
  );
}
