import { useState, type CSSProperties } from 'react';
import { WhatsAppIcon } from '../components/icons';
import { PLANO_MAXIMO as MAXIMO, PLANO_MINIMO as MINIMO, PLANO_PASSO as PASSO, arredondarPlano, entradaReferencia, formatarReais, parseValor, planoValido, simular } from '@adriana/simulator';
import { PedirContato } from './PedirContato.tsx';
import { linkWhatsApp, textoSimulacao } from './texto.ts';

export function Simulador() {
  const [valor, setValor] = useState(20_000);
  const [prazo, setPrazo] = useState(60);
  // Texto em digitação; null quando o campo só mostra o valor formatado.
  const [rascunho, setRascunho] = useState<string | null>(null);
  const [avisoValor, setAvisoValor] = useState('');
  const [avisoCopia, setAvisoCopia] = useState('');

  const opcoes = simular(valor);
  const entrada = entradaReferencia(valor);
  const escolhida = opcoes.find((o) => o.prazo === prazo)!;
  const posicao = ((valor - MINIMO) / (MAXIMO - MINIMO)) * 100;

  function mudarValor(novo: number) {
    setValor(arredondarPlano(novo));
    setAvisoValor('');
    setAvisoCopia('');
  }

  function digitar(texto: string) {
    setRascunho(texto);
    const n = parseValor(texto);
    if (n !== null && planoValido(n)) mudarValor(n);
  }

  function terminarDigitacao() {
    const texto = rascunho ?? '';
    const n = parseValor(texto);
    setRascunho(null);
    if (n === null) {
      setAvisoValor(texto.trim() ? 'Digite só o valor, como 25.000.' : '');
      return;
    }
    mudarValor(n);
    if (n < MINIMO || n > MAXIMO) setAvisoValor('A simulação vai de R$ 2 mil a R$ 100 mil.');
    else if (!planoValido(n)) setAvisoValor(`Os planos vão de mil em mil. Ajustamos para ${formatarReais(arredondarPlano(n))}.`);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoSimulacao(valor, opcoes));
      setAvisoCopia('Simulação copiada. Confira os valores antes de compartilhar.');
    } catch {
      setAvisoCopia('Não foi possível copiar neste navegador.');
    }
  }

  return (
    <main className="sim-fundo">
      <section className="sim-cartao" aria-labelledby="sim-titulo">
        <div className="sim-ajuste">
          <h1 id="sim-titulo">Compare os planos para sua cirurgia</h1>
          <p className="sim-intro">Escolha o valor e compare as parcelas no boleto. Confira a entrada e as condições atualizadas com a Adriana.</p>

          <label className="sim-rotulo" htmlFor="sim-valor">Valor do plano</label>
          <div className="sim-valor-linha">
            <input
              id="sim-valor"
              className="sim-valor"
              inputMode="decimal"
              autoComplete="off"
              aria-describedby="sim-aviso-valor"
              value={rascunho ?? formatarReais(valor)}
              placeholder={formatarReais(valor)}
              onFocus={() => setRascunho('')}
              onChange={(e) => digitar(e.target.value)}
              onBlur={terminarDigitacao}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            />
            <button type="button" className="sim-passo" aria-label="Diminuir R$ 1.000" disabled={valor <= MINIMO} onClick={() => mudarValor(valor - PASSO)}>
              −
            </button>
            <button type="button" className="sim-passo" aria-label="Aumentar R$ 1.000" disabled={valor >= MAXIMO} onClick={() => mudarValor(valor + PASSO)}>
              +
            </button>
          </div>

          <input
            type="range"
            className="sim-barra"
            style={{ '--p': posicao } as CSSProperties}
            aria-label="Ajustar o valor do plano"
            aria-valuetext={formatarReais(valor)}
            min={MINIMO}
            max={MAXIMO}
            step={PASSO}
            value={valor}
            onChange={(e) => mudarValor(Number(e.target.value))}
          />
          <div className="sim-escala" aria-hidden="true">
            <span>R$ 2 mil</span>
            <span>R$ 50 mil</span>
            <span>R$ 100 mil</span>
          </div>
          <p className="sim-aviso" id="sim-aviso-valor" role="status">{avisoValor}</p>
          <div className="sim-entrada" aria-live="polite">
            <span>Entrada de referência</span>
            <strong>{entrada === null ? 'A confirmar' : formatarReais(entrada)}</strong>
            <p>{entrada === null
              ? 'Ainda não temos o valor de entrada validado para este crédito. Solicite a confirmação com a Adriana.'
              : 'Valor informado no exemplo de simulação. Confirme a entrada atual antes de contratar.'}</p>
          </div>
        </div>

        <fieldset className="sim-prazos">
          <legend>Escolha em quantas vezes pagar</legend>
          <div className="sim-colunas" aria-hidden="true">
            <span>Prazo</span>
            <span>Parcela</span>
          </div>
          {opcoes.map((o) => (
            <label key={o.prazo} className="sim-opcao">
              <input
                type="radio"
                name="prazo"
                className="visually-hidden"
                checked={o.prazo === prazo}
                onChange={() => setPrazo(o.prazo)}
                aria-label={`${o.prazo} vezes de ${formatarReais(o.parcela)}`}
              />
              <span>{o.prazo}x</span>
              <strong>{formatarReais(o.parcela)}</strong>
            </label>
          ))}
        </fieldset>

        <div className="sim-resumo">
          <p>
            <span className="sim-resumo-prazo">{escolhida.prazo}x de</span>
            <strong>{formatarReais(escolhida.parcela)}</strong>
          </p>
          <a className="sim-botao sim-botao-cheio" href={linkWhatsApp(valor, escolhida)} aria-label="Confirmar valores no WhatsApp" target="_blank" rel="noreferrer">
            <WhatsAppIcon />
            <span>Confirmar<span className="sim-so-largo"> valores no WhatsApp</span></span>
          </a>
        </div>

        <PedirContato valor={valor} opcao={escolhida} />

        <div className="sim-rodape">
          <button type="button" className="sim-botao" onClick={copiar}>Copiar simulação</button>
          <p className="sim-aviso" role="status">{avisoCopia}</p>
          <p className="sim-nota">
            Estimativa baseada nas simulações de referência. As parcelas não incluem a entrada. Confirme o custo total, a entrada, as taxas, a carência e as condições de liberação com a Adriana.
          </p>
        </div>
      </section>
    </main>
  );
}
