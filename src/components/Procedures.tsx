import { procedimentos } from '../content';

export function Procedures() {
  return (
    <section className="section procedures" aria-labelledby="procedimentos-titulo">
      <div className="container">
        <header className="section-head" data-rv>
          <p className="eyebrow">Procedimentos</p>
          <h2 id="procedimentos-titulo">Planejamento para diferentes procedimentos</h2>
          <p className="section-lede">Conheça algumas possibilidades. A indicação e a realização de cada procedimento dependem da avaliação médica e da disponibilidade do plano.</p>
        </header>

        <ul className="procedure-list" data-rv>
          {procedimentos.map((nome) => (
            <li key={nome}>{nome}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
