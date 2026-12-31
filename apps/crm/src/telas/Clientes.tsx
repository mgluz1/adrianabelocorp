import { useEffect, useState } from 'react';
import { ETAPAS, formatarTelefone, type Contato } from '@adriana/types';
import { Botao, Icone, Vazio } from '@adriana/ui';
import { useDados } from '../api';
import { haQuanto, reais } from '../formato';
import { Cabecalho, Carregar, FormContato, Selo } from '../pecas';

export function Clientes() {
  const [texto, setTexto] = useState('');
  const [busca, setBusca] = useState('');
  const [etapa, setEtapa] = useState('');
  const [novo, setNovo] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setBusca(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);
  const lista = useDados<Contato[]>(`/contacts?busca=${encodeURIComponent(busca)}&etapa=${etapa}`);
  return (
    <>
      <Cabecalho titulo="Clientes">
        <a className="ui-botao ui-linha" href="/api/contacts/export.csv">Baixar planilha</a>
        <Botao onClick={() => setNovo(true)}><Icone nome="somar" />Nova cliente</Botao>
      </Cabecalho>
      <div className="filtros">
        <input className="ui-entrada" type="search" aria-label="Buscar" placeholder="Nome, telefone ou cidade" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <select className="ui-entrada" aria-label="Etapa" value={etapa} onChange={(e) => setEtapa(e.target.value)}><option value="">Todas as etapas</option>{ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}</select>
      </div>
      <Carregar de={lista}>{(l) => l.length === 0
        ? <Vazio titulo={busca || etapa ? 'Ninguém encontrado com esse filtro.' : 'Nenhuma cliente ainda.'}><p>{busca || etapa ? 'Tente outro nome ou outra etapa.' : 'Quem pedir contato pelo site aparece aqui sozinho.'}</p></Vazio>
        : <ul className="lista clientes">{l.map((c) => (
          <li key={c.id}><a href={`#/clientes/${c.id}`}>
            <span className="pessoa"><strong>{c.nome}</strong><span>{formatarTelefone(c.telefone)}{c.cidade && `, ${c.cidade}`}</span></span>
            <span className="plano">{c.valorCentavos ? reais(c.valorCentavos) : ''}<span>{c.ultimoContato ? `Contato ${haQuanto(c.ultimoContato)}` : 'Sem contato'}</span></span>
            <Selo etapa={c.etapa} />
          </a></li>))}</ul>}
      </Carregar>
      {novo && <FormContato aoFechar={() => setNovo(false)} aoSalvar={(id) => { window.location.hash = `#/clientes/${id}`; }} />}
    </>
  );
}
