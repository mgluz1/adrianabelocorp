import type { CSSProperties } from 'react';
import { esclarecer } from '../content';
import { useInView } from '../hooks/useInView';

export function Clarify() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <section className="section clarify" aria-labelledby="esclarecer-titulo">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Antes de decidir</p>
          <h2 id="esclarecer-titulo">O que você precisa saber antes de contratar</h2>
        </header>

        <div className="clarify-grid" ref={ref}>
          {esclarecer.map((bloco, i) => (
            <article
              className={`card clarify-card reveal${inView ? ' is-visible' : ''}`}
              key={bloco.titulo}
              style={{ '--d': `${i * 90}ms` } as CSSProperties}
            >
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

