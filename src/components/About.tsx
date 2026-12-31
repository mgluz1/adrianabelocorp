import { INSTAGRAM_URL, sobreParagrafos } from '../content';

export function About() {
  return (
    <section className="section about" aria-labelledby="sobre-titulo">
      <div className="container about-grid">
        <div className="about-head" data-rv>
          <p className="eyebrow">Sobre</p>
          <h2 id="sobre-titulo">Muito prazer, eu sou Adriana Belocorp.</h2>
          <p className="about-role">Especialista em Planos Programados para Cirurgia Plástica</p>
        </div>

        <div className="about-body" data-rv>
          {sobreParagrafos.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}

          <a href={INSTAGRAM_URL} className="btn btn-ghost" target="_blank" rel="noreferrer" aria-label="Seguir Adriana no Instagram">
            Seguir @adrianalhuz no Instagram
          </a>
        </div>
      </div>
    </section>
  );
}
