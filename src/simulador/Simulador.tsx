import { useState } from 'react';
import { formatarReais, parseValor, simular } from './calc.ts';
import { textoSimulacao } from './texto.ts';

const MINIMO = 2_000;
const MAXIMO = 100_000;

export function Simulador() {
  const [valor, setValor] = useState(65_000);
  // Texto em digitação; null quando o campo só mostra o valor formatado.
  const [rascunho, setRascunho] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const opcoes = simular(valor);

  function mudarValor(novo: number) {
    setValor(novo);
    setAviso('');
  }

  function digitar(texto: string) {
    setRascunho(texto);
    const n = parseValor(texto);
    if (n !== null && n >= MINIMO && n <= MAXIMO) mudarValor(n);
  }

  function terminarDigitacao() {
    const n = parseValor(rascunho ?? '');
    setRascunho(null);
    if (n === null) return;
    const limitado = Math.min(MAXIMO, Math.max(MINIMO, n));
    setValor(limitado);
    setAviso(limitado === n ? '' : 'A simulação vai de R$ 2 mil a R$ 100 mil.');
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoSimulacao(valor, opcoes));
      setAviso('Simulação copiada.');
    } catch {
      setAviso('Não foi possível copiar neste navegador.');
    }
  }

  return (
    <main className="sim-fundo">
      <section className="sim-cartao" aria-labelledby="sim-titulo">
        <p className="sim-marca">BELOCORP · SIMULADOR EXPERIMENTAL</p>
        <h1 id="sim-titulo">Proposta de plano programado</h1>

        <label className="sim-rotulo" htmlFor="sim-valor">Valor do plano</label>
        <input
          id="sim-valor"
          className="sim-valor"
          inputMode="decimal"
          autoComplete="off"
          value={rascunho ?? formatarReais(valor)}
          placeholder={formatarReais(valor)}
          onFocus={() => setRascunho('')}
          onChange={(e) => digitar(e.target.value)}
          onBlur={terminarDigitacao}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />

        <input
          type="range"
          className="sim-barra"
          aria-label="Ajustar o valor do plano"
          aria-valuetext={formatarReais(valor)}
          min={MINIMO}
          max={MAXIMO}
          step={500}
          value={valor}
          onChange={(e) => mudarValor(Number(e.target.value))}
        />
        <div className="sim-escala" aria-hidden="true">
          <span>R$ 2 mil</span>
          <span>R$ 50 mil</span>
          <span>R$ 100 mil</span>
        </div>

        <table className="sim-tabela">
          <thead>
            <tr>
              <th scope="col">Prazo</th>
              <th scope="col">Parcela</th>
              <th scope="col">Total das parcelas</th>
            </tr>
          </thead>
          <tbody>
            {opcoes.map((o) => (
              <tr key={o.prazo}>
                <th scope="row">{o.prazo}x</th>
                <td>{formatarReais(o.parcela)}</td>
                <td>{formatarReais(o.soma)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <button type="button" className="sim-copiar" onClick={copiar}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M9 9h11v11H9zM5 15H4V4h11v1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          Copiar simulação
        </button>

        <p className="sim-nota">Estimativa baseada nas taxas inferidas. O total exibido não inclui a entrada.</p>
        <p className="sim-aviso" role="status">{aviso}</p>
      </section>
    </main>
  );
}
