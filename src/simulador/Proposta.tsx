import { formatarReais } from './calc.ts';
import { CONDICOES, type DadosProposta } from './proposta.ts';

/** Folha da proposta: é exatamente o que vai para o PDF. */
export function Proposta({ dados }: { dados: DadosProposta }) {
  const destaque = dados.opcoes.find((o) => o.prazo === dados.destaque);
  const observacao = dados.observacao.trim();

  return (
    <article className="folha">
      <header className="folha-topo">
        <img src="/logo-640.webp" alt="Adriana Belocorp - Planos Programados" width={640} height={427} />
        <div>
          <h3>Proposta de Plano Programado</h3>
          <p>{new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
      </header>

      <dl className="folha-dados">
        {dados.cliente && (
          <div>
            <dt>Preparada para</dt>
            <dd>{dados.cliente}</dd>
          </div>
        )}
        {dados.procedimento && (
          <div>
            <dt>Procedimento</dt>
            <dd>{dados.procedimento}</dd>
          </div>
        )}
        <div>
          <dt>Valor do plano</dt>
          <dd>{formatarReais(dados.valor)}</dd>
        </div>
        {!!dados.entrada && (
          <div>
            <dt>Entrada</dt>
            <dd>{formatarReais(dados.entrada)}</dd>
          </div>
        )}
      </dl>

      {destaque && (
        <div className="folha-destaque">
          <p className="folha-destaque-parcela">
            <span>{destaque.prazo}x de</span> {formatarReais(destaque.parcela)}
          </p>
          <p>
            {dados.entrada
              ? `Entrada mais parcelas: ${formatarReais(dados.entrada + destaque.soma)}`
              : `Soma das parcelas: ${formatarReais(destaque.soma)}`}
          </p>
        </div>
      )}

      <table className="folha-tabela">
        <thead>
          <tr>
            <th scope="col">Prazo</th>
            <th scope="col">Parcela</th>
            <th scope="col">Taxa adm. ao mês</th>
            <th scope="col">Soma das parcelas</th>
          </tr>
        </thead>
        <tbody>
          {dados.opcoes.map((o) => (
            <tr key={o.prazo} className={o === destaque ? 'em-destaque' : undefined}>
              <th scope="row">{o.prazo}x</th>
              <td>{formatarReais(o.parcela)}</td>
              <td>{o.taxaMes}</td>
              <td>{formatarReais(o.soma)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {observacao && <p className="folha-observacao">{observacao}</p>}

      <footer className="folha-rodape">
        <ul>
          {!!dados.entrada && <li>A soma das parcelas não inclui a entrada.</li>}
          {CONDICOES.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p>
          Adriana Belocorp, especialista em Planos Programados para Cirurgia Plástica. Instagram @adrianalhuz. A empresa atua
          com plano programado e orientação no processo, não sendo clínica ou hospital.
        </p>
      </footer>
    </article>
  );
}
