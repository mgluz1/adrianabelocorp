import { useState } from 'react';
import type { Comissao, Contato, Contrato } from '@adriana/types';
import { Botao, Icone, Vazio } from '@adriana/ui';
import { api, useAcao, useDados } from '../api';
import { dia, diaLocal, reais } from '../formato';
import { Cabecalho, Carregar, CartaoContrato, EscolherContato, FormContrato } from '../pecas';

export function Contratos() {
  const contratos = useDados<Contrato[]>('/contracts');
  const comissoes = useDados<Comissao[]>('/commissions');
  const [aba, setAba] = useState<'comissoes' | 'contratos'>('comissoes');
  const [escolher, setEscolher] = useState(false);
  const [contato, setContato] = useState<Contato | null>(null);
  const [ocupado, executar] = useAcao();
  const recarregar = () => { void contratos.recarregar(); void comissoes.recarregar(); };
  const soma = (l: Comissao[]) => reais(l.reduce((s, m) => s + m.valorCentavos, 0));
  return (
    <>
      <Cabecalho titulo="Contratos e comissões"><Botao onClick={() => setEscolher(true)}><Icone nome="somar" />Registrar contrato</Botao></Cabecalho>
      <div className="abas" role="group" aria-label="Mostrar"><button type="button" aria-pressed={aba === 'comissoes'} onClick={() => setAba('comissoes')}>Comissões</button><button type="button" aria-pressed={aba === 'contratos'} onClick={() => setAba('contratos')}>Contratos</button></div>
      {aba === 'contratos'
        ? <Carregar de={contratos}>{(l) => l.length ? <ul className="cartoes">{l.map((k) => <CartaoContrato key={k.id} contrato={k} comNome aoMudar={recarregar} />)}</ul> : <Vazio titulo="Nenhum contrato registrado."><p>Registre quando a cliente assinar. A comissão é calculada junto.</p></Vazio>}</Carregar>
        : <Carregar de={comissoes}>{(l) => {
          const validas = l.filter((m) => !m.cancelada);
          const mes = diaLocal(new Date()).slice(0, 7);
          return validas.length === 0 ? <Vazio titulo="Nenhuma comissão ainda."><p>Elas aparecem quando você registra um contrato.</p></Vazio> : <>
            <section className="numeros tres" aria-label="Resumo">
              <div><span>A receber</span><strong>{soma(validas.filter((m) => !m.pagaEm))}</strong></div>
              <div><span>Em atraso</span><strong>{soma(validas.filter((m) => m.atrasada))}</strong></div>
              <div><span>Recebido neste mês</span><strong>{soma(validas.filter((m) => m.pagaEm?.startsWith(mes)))}</strong></div>
            </section>
            <ul className="lista comissoes">{validas.map((m) => (
              <li key={m.id}>
                <span className="pessoa"><strong>{m.contatoNome}</strong><span>{m.de > 1 && `Parte ${m.parcela} de ${m.de}. `}{m.pagaEm ? `Recebida em ${dia(m.pagaEm)}` : <span className={m.atrasada ? 'atrasada' : ''}>{m.atrasada ? 'Venceu' : 'Vence'} em {dia(m.vence)}</span>}</span></span>
                <strong className="cifra">{reais(m.valorCentavos)}</strong>
                <Botao pequeno tom={m.pagaEm ? 'texto' : 'linha'} disabled={ocupado} onClick={() => void executar(() => api('PATCH', `/commissions/${m.id}`, { pagaEm: m.pagaEm ? null : diaLocal(new Date()) }).then(recarregar), m.pagaEm ? 'Voltou para a receber.' : 'Comissão recebida.')}>{m.pagaEm ? 'Desfazer' : 'Recebi'}</Botao>
              </li>))}</ul></>;
        }}</Carregar>}
      {escolher && <EscolherContato titulo="De quem é o contrato?" aoFechar={() => setEscolher(false)} aoEscolher={(c) => { setEscolher(false); setContato(c); }} />}
      {contato && <FormContrato contato={contato} aoFechar={() => setContato(null)} aoSalvar={() => { setContato(null); recarregar(); }} />}
    </>
  );
}
