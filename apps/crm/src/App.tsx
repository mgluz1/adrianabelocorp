import { useEffect, useState, type ReactNode } from 'react';
import type { Sessao } from '@adriana/types';
import { Botao, Icone, Janela, type NomeIcone } from '@adriana/ui';
import { api, avisar, useDados, type Aviso } from './api';
import { Ajustes } from './telas/Ajustes';
import { Clientes } from './telas/Clientes';
import { Contratos } from './telas/Contratos';
import { Entrar } from './telas/Entrar';
import { Ficha } from './telas/Ficha';
import { Funil } from './telas/Funil';
import { Inicio } from './telas/Inicio';
import { Lembretes } from './telas/Lembretes';
import { Propostas } from './telas/Propostas';
import { Recuperar } from './telas/Recuperar';
import { Simulador } from './telas/Simulador';

const MENU: { rota: string; nome: string; icone: NomeIcone }[] = [
  { rota: 'inicio', nome: 'Início', icone: 'inicio' },
  { rota: 'funil', nome: 'Funil', icone: 'funil' },
  { rota: 'clientes', nome: 'Clientes', icone: 'clientes' },
  { rota: 'lembretes', nome: 'Lembretes', icone: 'sino' },
  { rota: 'recuperar', nome: 'Recuperar', icone: 'recuperar' },
  { rota: 'simulador', nome: 'Simulador', icone: 'simulador' },
  { rota: 'propostas', nome: 'Propostas', icone: 'proposta' },
  { rota: 'contratos', nome: 'Contratos e comissões', icone: 'contrato' },
  { rota: 'ajustes', nome: 'Ajustes', icone: 'ajustes' },
];
const NO_CELULAR = ['inicio', 'funil', 'clientes', 'lembretes'];

const rotaAtual = () => window.location.hash.replace(/^#\/?/, '').split('/');

export function App() {
  const { dados: sessao, erro, recarregar } = useDados<Sessao>('/auth/me');
  const [[rota = 'inicio', id], setRota] = useState(rotaAtual);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    const aoMudar = () => {
      setRota(rotaAtual());
      setMenuAberto(false);
      window.scrollTo(0, 0);
    };
    const aoSair = () => void recarregar();
    window.addEventListener('hashchange', aoMudar);
    window.addEventListener('sessao-encerrada', aoSair);
    return () => {
      window.removeEventListener('hashchange', aoMudar);
      window.removeEventListener('sessao-encerrada', aoSair);
    };
  }, [recarregar]);

  if (!sessao) {
    return (
      <main className="abrindo">
        {erro ? (<><p>{erro}</p><Botao tom="linha" onClick={() => void recarregar()}>Tentar de novo</Botao></>) : <p role="status">Abrindo…</p>}
      </main>
    );
  }
  if (!sessao.usuario) return <><Entrar primeira={sessao.precisaCriarConta} aoEntrar={recarregar} /><Avisos /></>;

  async function sair() {
    try {
      await api('POST', '/auth/logout');
      await recarregar();
    } catch (e) {
      avisar((e as Error).message, true);
    }
  }

  const telas: Record<string, ReactNode> = {
    funil: <Funil />,
    clientes: id ? <Ficha key={id} id={id} whatsappApi={sessao.whatsappApi} /> : <Clientes />,
    lembretes: <Lembretes />,
    recuperar: <Recuperar />,
    simulador: <Simulador />,
    propostas: <Propostas />,
    contratos: <Contratos />,
    ajustes: <Ajustes usuario={sessao.usuario} whatsappApi={sessao.whatsappApi} />,
  };
  const link = (m: (typeof MENU)[number]) => (
    <a key={m.rota} href={`#/${m.rota}`} aria-current={rota === m.rota ? 'page' : undefined}><Icone nome={m.icone} /><span>{m.nome}</span></a>
  );

  return (
    <div className="app">
      <nav className="lateral" aria-label="Principal">
        <a className="marca" href="#/inicio"><span>Adriana</span> Belocorp</a>
        {MENU.map(link)}
        <button type="button" className="sair" onClick={sair}><Icone nome="sair" /><span>Sair</span></button>
      </nav>
      <main className="conteudo">{telas[rota] ?? <Inicio nome={sessao.usuario.nome} />}</main>
      <nav className="barra" aria-label="Principal">
        {MENU.filter((m) => NO_CELULAR.includes(m.rota)).map(link)}
        <button type="button" aria-current={NO_CELULAR.includes(rota || 'inicio') ? undefined : 'page'} onClick={() => setMenuAberto(true)}><Icone nome="mais" /><span>Mais</span></button>
      </nav>
      {menuAberto && (
        <Janela titulo="Mais opções" aoFechar={() => setMenuAberto(false)}>
          <div className="menu-mais">
            {MENU.filter((m) => !NO_CELULAR.includes(m.rota)).map(link)}
            <button type="button" onClick={sair}><Icone nome="sair" /><span>Sair</span></button>
          </div>
        </Janela>
      )}
      <Avisos />
    </div>
  );
}

function Avisos() {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  useEffect(() => {
    let t = 0;
    const ouvir = (e: Event) => {
      const a = (e as CustomEvent<Aviso>).detail;
      setAviso(a);
      clearTimeout(t);
      t = window.setTimeout(() => setAviso(null), a.erro ? 7000 : 3500);
    };
    window.addEventListener('aviso', ouvir);
    return () => {
      window.removeEventListener('aviso', ouvir);
      clearTimeout(t);
    };
  }, []);
  // popover="manual" põe o aviso acima das janelas abertas.
  return <div role="status" aria-live="polite" ref={(el) => { if (el) { if (el.matches(':popover-open')) el.hidePopover(); if (aviso) el.showPopover(); } }} popover="manual" className={`aviso ${aviso?.erro ? 'aviso-erro' : ''}`}>{aviso?.texto}</div>;
}
