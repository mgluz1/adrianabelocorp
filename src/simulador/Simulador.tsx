import { useState, type FocusEvent } from 'react';
import { procedimentos } from '../content';
import { WhatsAppIcon } from '../components/icons';
import { formatarReais, parseValor, simular, TABELA, whatsappNumero } from './calc.ts';
import { textoProposta, type DadosProposta } from './proposta.ts';
import { Proposta } from './Proposta.tsx';

const TODOS: number[] = TABELA.map((t) => t.prazo);
const VALOR_MAXIMO = 10_000_000;

const VAZIO = { valor: '', entrada: '', cliente: '', telefone: '', procedimento: '', observacao: '' };

/** Ao sair do campo, mostra o número com separador de milhar. */
function formatarCampo(texto: string): string {
  const n = parseValor(texto);
  if (n === null) return texto;
  return n.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}

export function Simulador() {
  const [campos, setCampos] = useState(VAZIO);
  const [incluidos, setIncluidos] = useState<number[]>(TODOS);
  const [destaque, setDestaque] = useState<number | null>(null);
  const [aviso, setAviso] = useState('');

  const valor = parseValor(campos.valor);
  const entrada = parseValor(campos.entrada);
  const valorValido = valor !== null && valor > 0 && valor <= VALOR_MAXIMO;
  const opcoes = valorValido ? simular(valor) : [];

  const erroValor = campos.valor.trim() && !valorValido ? 'Digite um valor como 25.000.' : '';
  let erroEntrada = '';
  if (campos.entrada.trim()) {
    if (entrada === null) erroEntrada = 'Digite um valor como 1.200.';
    else if (valorValido && entrada >= valor) erroEntrada = 'A entrada precisa ser menor que o valor do plano.';
  }
  const telefone = whatsappNumero(campos.telefone);

  const dados: DadosProposta | null =
    valorValido && !erroEntrada && incluidos.length
      ? {
          valor,
          entrada,
          cliente: campos.cliente.trim(),
          procedimento: campos.procedimento,
          observacao: campos.observacao,
          opcoes: opcoes.filter((o) => incluidos.includes(o.prazo)),
          destaque,
        }
      : null;

  function campo(nome: keyof typeof VAZIO) {
    return {
      id: nome,
      value: campos[nome],
      onChange: (e: { target: { value: string } }) => {
        setCampos((c) => ({ ...c, [nome]: e.target.value }));
        setAviso('');
      },
    };
  }

  function aoSair(nome: 'valor' | 'entrada') {
    return (e: FocusEvent<HTMLInputElement>) => {
      const texto = formatarCampo(e.target.value);
      setCampos((c) => ({ ...c, [nome]: texto }));
    };
  }

  function alternarInclusao(prazo: number) {
    const incluido = incluidos.includes(prazo);
    setIncluidos(incluido ? incluidos.filter((p) => p !== prazo) : [...incluidos, prazo]);
    if (incluido && destaque === prazo) setDestaque(null);
  }

  function alternarDestaque(prazo: number) {
    setDestaque(destaque === prazo ? null : prazo);
    if (!incluidos.includes(prazo)) setIncluidos([...incluidos, prazo]);
  }

  function novaSimulacao() {
    setCampos(VAZIO);
    setIncluidos(TODOS);
    setDestaque(null);
    setAviso('');
    window.scrollTo({ top: 0 });
  }

  function salvarPdf() {
    // O título da aba vira o nome sugerido do arquivo.
    const titulo = document.title;
    document.title = `Proposta Belocorp${dados?.cliente ? ` - ${dados.cliente}` : ''}`;
    window.print();
    document.title = titulo;
  }

  async function copiar() {
    if (!dados) return;
    try {
      await navigator.clipboard.writeText(textoProposta(dados));
      setAviso('Texto da proposta copiado.');
    } catch {
      setAviso('Não foi possível copiar. Use o botão do WhatsApp ou salve em PDF.');
    }
  }

  return (
    <>
      <main className="container sim-main">
        <div className="sim-titulo no-print">
          <h1>Simulador de planos</h1>
          <button type="button" className="btn btn-ghost btn-sm" onClick={novaSimulacao}>
            Nova simulação
          </button>
        </div>

        <div className="sim-grid no-print">
          <form className="sim-painel sim-form" onSubmit={(e) => e.preventDefault()} autoComplete="off">
            <div className="campo campo-valor">
              <label htmlFor="valor">Valor do plano</label>
              <div className="campo-moeda">
                <span aria-hidden="true">R$</span>
                <input {...campo('valor')} onBlur={aoSair('valor')} inputMode="decimal" placeholder="0" aria-invalid={!!erroValor} aria-describedby="erro-valor" />
              </div>
              <p className="campo-erro" id="erro-valor">{erroValor}</p>
            </div>

            <div className="campo">
              <label htmlFor="entrada">Entrada (opcional)</label>
              <div className="campo-moeda">
                <span aria-hidden="true">R$</span>
                <input {...campo('entrada')} onBlur={aoSair('entrada')} inputMode="decimal" placeholder="0" aria-invalid={!!erroEntrada} aria-describedby="ajuda-entrada" />
              </div>
              <p className={erroEntrada ? 'campo-erro' : 'campo-ajuda'} id="ajuda-entrada">
                {erroEntrada ||
                  (entrada && valorValido
                    ? `${((entrada / valor) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do valor do plano. Não altera as parcelas.`
                    : 'Não altera o valor das parcelas.')}
              </p>
            </div>

            <div className="campo">
              <label htmlFor="cliente">Nome na proposta</label>
              <input {...campo('cliente')} />
            </div>

            <div className="campo">
              <label htmlFor="telefone">WhatsApp para enviar</label>
              <input {...campo('telefone')} type="tel" inputMode="tel" placeholder="(62) 90000-0000" aria-describedby="ajuda-telefone" />
              <p className="campo-ajuda" id="ajuda-telefone">
                {campos.telefone.trim() && !telefone
                  ? 'Inclua o DDD. Sem isso, você escolhe o contato no WhatsApp.'
                  : 'Com DDD. Se deixar vazio, você escolhe o contato no WhatsApp.'}
              </p>
            </div>

            <div className="campo">
              <label htmlFor="procedimento">Procedimento</label>
              <select {...campo('procedimento')}>
                <option value="">Não informar</option>
                {procedimentos.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="observacao">Observação na proposta</label>
              <textarea {...campo('observacao')} rows={3} />
            </div>
          </form>

          <section className="sim-painel sim-opcoes" aria-labelledby="opcoes-titulo">
            <div className="opcoes-topo">
              <h2 id="opcoes-titulo">Parcelamento</h2>
              {valorValido && (
                <button type="button" className="link-botao" onClick={() => { setIncluidos(incluidos.length ? [] : TODOS); setDestaque(null); }}>
                  {incluidos.length ? 'Desmarcar todas' : 'Marcar todas'}
                </button>
              )}
            </div>

            {!valorValido ? (
              <p className="opcoes-vazio">Informe o valor do plano para ver as 11 opções, de 12x a 120x.</p>
            ) : (
              <>
                <p className="opcoes-ajuda">Marque o que vai para a proposta. A estrela destaca uma opção.</p>
                <ul className="opcoes-lista">
                  {opcoes.map((o) => (
                    <li key={o.prazo} className={destaque === o.prazo ? 'opcao em-destaque' : 'opcao'}>
                      <label>
                        <input type="checkbox" checked={incluidos.includes(o.prazo)} onChange={() => alternarInclusao(o.prazo)} />
                        <span className="opcao-prazo">
                          {o.prazo}x
                          <small>{o.taxaMes} ao mês</small>
                        </span>
                        <span className="opcao-valor">
                          {formatarReais(o.parcela)}
                          <small>soma {formatarReais(o.soma)}</small>
                        </span>
                      </label>
                      <button type="button" className="estrela" aria-pressed={destaque === o.prazo} aria-label={`Destacar ${o.prazo}x na proposta`} onClick={() => alternarDestaque(o.prazo)}>
                        {destaque === o.prazo ? '★' : '☆'}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="opcoes-nota">
                  Valores estimados, sujeitos a alterações. As condições válidas são as do contrato.
                </p>
              </>
            )}
          </section>
        </div>

        {dados && (
          <section className="sim-proposta" aria-labelledby="proposta-titulo">
            <div className="proposta-acoes no-print">
              <h2 id="proposta-titulo">Proposta</h2>
              <a className="btn btn-whatsapp" href={`https://wa.me/${telefone ?? ''}?text=${encodeURIComponent(textoProposta(dados))}`} target="_blank" rel="noreferrer">
                <WhatsAppIcon className="btn-icon" />
                Enviar pelo WhatsApp
              </a>
              <button type="button" className="btn btn-primary" onClick={salvarPdf}>Salvar em PDF</button>
              <button type="button" className="btn btn-ghost" onClick={copiar}>Copiar texto</button>
              <p role="status" className="proposta-aviso">{aviso}</p>
            </div>
            <Proposta dados={dados} />
          </section>
        )}
      </main>
    </>
  );
}
