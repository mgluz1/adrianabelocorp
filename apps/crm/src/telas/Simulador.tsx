import { useState } from 'react';
import type { Contato } from '@adriana/types';
import { PLANO_MAX, PLANO_MIN } from '@adriana/types';
import { entradaReferencia, simular } from '@adriana/simulator';
import { Botao, Campo } from '@adriana/ui';
import { avisar } from '../api';
import { lerCentavos, reais } from '../formato';
import { Cabecalho, EscolherContato, FormProposta } from '../pecas';

export function Simulador() {
  const [texto, setTexto] = useState('20.000');
  const [prazo, setPrazo] = useState(60);
  const [escolher, setEscolher] = useState(false);
  const [contato, setContato] = useState<Contato | null>(null);
  let valor: number | null = null;
  try { valor = lerCentavos(texto); } catch { /* ainda digitando */ }
  const valido = valor !== null && valor >= PLANO_MIN && valor <= PLANO_MAX;
  const opcoes = valido ? simular(valor! / 100) : [];
  const entrada = valido ? entradaReferencia(valor! / 100) : null;
  async function copiar() {
    try {
      await navigator.clipboard.writeText([`Plano de ${reais(valor!)}`, ...opcoes.map((o) => `${o.prazo}x de ${reais(o.parcela * 100)}`), '', 'Estimativa. As parcelas não incluem a entrada.'].join('\n'));
      avisar('Parcelas copiadas.');
    } catch { avisar('Este navegador não deixou copiar.', true); }
  }
  return (
    <>
      <Cabecalho titulo="Simulador" sub="As mesmas parcelas do site. Escolha o prazo e transforme em proposta." />
      <section className="simulador">
        <div>
          <Campo rotulo="Valor do plano" dica={valido ? undefined : 'De R$ 2 mil a R$ 100 mil.'}><input className="ui-entrada grande" inputMode="decimal" value={texto} onChange={(e) => setTexto(e.target.value)} /></Campo>
          <div className="fichas" role="group" aria-label="Valores comuns">{['10.000', '15.000', '20.000', '25.000', '30.000'].map((v) => <button key={v} type="button" aria-pressed={texto === v} onClick={() => setTexto(v)}>R$ {v}</button>)}</div>
          <p className="entrada-ref">Entrada: <strong>{entrada === null ? 'a confirmar' : `${reais(entrada * 100)} (referência)`}</strong></p>
          <div className="acoes"><Botao disabled={!valido} onClick={() => setEscolher(true)}>Criar proposta em {prazo}x</Botao><Botao tom="linha" disabled={!valido} onClick={copiar}>Copiar parcelas</Botao></div>
        </div>
        <fieldset><legend>Prazo e parcela</legend>
          {opcoes.map((o) => <label key={o.prazo}><input type="radio" name="sim-prazo" checked={o.prazo === prazo} onChange={() => setPrazo(o.prazo)} /><span>{o.prazo}x</span><strong>{reais(o.parcela * 100)}</strong></label>)}
          {!valido && <p>Informe um valor para ver as parcelas.</p>}
        </fieldset>
      </section>
      {escolher && <EscolherContato titulo="Para quem é a proposta?" aoFechar={() => setEscolher(false)} aoEscolher={(c) => { setEscolher(false); setContato(c); }} />}
      {contato && valor && <FormProposta contato={contato} inicial={{ valorCentavos: valor, prazo }} aoFechar={() => setContato(null)} aoSalvar={() => { window.location.hash = `#/clientes/${contato.id}`; }} />}
    </>
  );
}
