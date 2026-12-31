import { useState } from 'react';
import type { Contato } from '@adriana/types';
import { Botao, Vazio, WhatsAppIcon } from '@adriana/ui';
import { useDados } from '../api';
import { haQuanto, reais } from '../formato';
import { Cabecalho, Carregar, FormTarefa, JanelaWhatsApp, Selo } from '../pecas';

export function Recuperar() {
  const lista = useDados<Contato[]>('/recovery');
  const [conversa, setConversa] = useState<Contato | null>(null);
  const [lembrar, setLembrar] = useState<Contato | null>(null);
  const recarregar = () => void lista.recarregar();
  return (
    <>
      <Cabecalho titulo="Recuperar" sub="Pessoas sem contato recente e sem lembrete marcado. Depois da mensagem, elas saem desta lista." />
      <Carregar de={lista}>{(l) => l.length === 0
        ? <Vazio titulo="Ninguém ficou para trás."><p>Quem passar dos dias definidos em Ajustes sem contato aparece aqui.</p></Vazio>
        : <ul className="cartoes">{l.map((c) => (
          <li key={c.id} className="cartao-linha">
            <div className="cartao-topo"><div><a className="nome" href={`#/clientes/${c.id}`}>{c.nome}</a>
              <span className="apoio">{c.valorCentavos ? `Plano de ${reais(c.valorCentavos)}. ` : ''}{c.ultimoContato ? `Último contato ${haQuanto(c.ultimoContato)}.` : `Chegou ${haQuanto(c.criadoEm)} e ninguém respondeu.`}{c.motivoPerda && ` Motivo: ${c.motivoPerda}.`}</span></div><Selo etapa={c.etapa} /></div>
            <div className="acoes"><Botao pequeno tom="whatsapp" onClick={() => setConversa(c)}><WhatsAppIcon />Retomar</Botao><Botao pequeno tom="linha" onClick={() => setLembrar(c)}>Lembrar depois</Botao></div>
          </li>))}</ul>}
      </Carregar>
      {conversa && <JanelaWhatsApp contato={conversa} modelo={conversa.ultimoContato ? 'retomar' : 'primeiro'} aoFechar={() => setConversa(null)} aoRegistrar={recarregar} />}
      {lembrar && <FormTarefa contato={lembrar} aoFechar={() => setLembrar(null)} aoSalvar={() => { setLembrar(null); recarregar(); }} />}
    </>
  );
}
