import { esclarecer } from '../content';

export function Clarify() {
  return (
    <section className="section clarify" aria-labelledby="esclarecer-titulo">
      <div className="container">
        <header className="section-head" data-rv>
          <p className="eyebrow">Antes de decidir</p>
          <h2 id="esclarecer-titulo">O que você precisa saber antes de contratar</h2>
        </header>

        <div className="clarify-grid" data-rv>
          {esclarecer.map((bloco) => (
            <article className="card clarify-card" key={bloco.titulo}>
              <h3>{bloco.titulo}</h3>
              <ul className="check-list">
                {bloco.itens.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
