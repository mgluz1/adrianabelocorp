import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { entradaReferencia, formatarReais, simular } from '@adriana/simulator';

const VALOR = 20_000;
const PRAZOS = [36, 60, 120];
const opcoes = simular(VALOR).filter((o) => PRAZOS.includes(o.prazo));
const ENTRADA = entradaReferencia(VALOR);
const semCentavos = (v: number) => formatarReais(v).replace(/,00$/, '');

// Conta do número atual até o novo; com movimento reduzido, troca direto.
function useContagem(alvo: number) {
  const [numero, setNumero] = useState(alvo);
  const atual = useRef(alvo);

  useEffect(() => {
    const de = atual.current;
    if (de === alvo) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      atual.current = alvo;
      setNumero(alvo);
      return;
    }
    let quadro = 0;
    let inicio: number | undefined;
    const passo = (agora: number) => {
      inicio ??= agora;
      const t = Math.min(1, (agora - inicio) / 450);
      atual.current = Math.round(de + (alvo - de) * (1 - (1 - t) ** 4));
      setNumero(atual.current);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo]);

  return numero;
}

export function MiniSimulacao() {
  const [prazo, setPrazo] = useState(60);
  const opcao = opcoes.find((o) => o.prazo === prazo) ?? opcoes[0];
  const parcela = useContagem(opcao.parcela);

  return (
    <div className="mini">
      <p className="mini-titulo">Exemplo: plano de {semCentavos(VALOR)}</p>
      <div className="mini-prazos" role="group" aria-label="Número de parcelas" style={{ '--i': PRAZOS.indexOf(prazo) } as CSSProperties}>
        {opcoes.map((o) => (
          <button key={o.prazo} type="button" aria-pressed={o.prazo === prazo} onClick={() => setPrazo(o.prazo)}>
            {o.prazo}x
          </button>
        ))}
      </div>
      <p className="mini-valor" aria-hidden="true">
        {semCentavos(parcela)} <span>por mês</span>
      </p>
      <p className="visually-hidden" role="status">
        {opcao.prazo} parcelas de {semCentavos(opcao.parcela)}
      </p>
      {ENTRADA !== null && <p className="mini-nota">Entrada de referência: {semCentavos(ENTRADA)}, a confirmar</p>}
      <a href="#simulacao" className="link-seta">
        Simular outro valor
      </a>
    </div>
  );
}
