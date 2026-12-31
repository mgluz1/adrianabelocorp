import { contatos, depoimentos, videos } from '../content';
import { VideoCard } from './VideoCard';

export function Testimonials() {
  return (
    <section className="section testimonials" id="depoimentos" aria-labelledby="depoimentos-titulo">
      <div className="container">
        <header className="section-head" data-rv>
          <p className="eyebrow">Histórias reais</p>
          <h2 id="depoimentos-titulo">Quem já passou por esse planejamento</h2>
          <p className="section-lede">Conheça experiências compartilhadas por clientes. Cada plano e cada procedimento têm suas próprias condições.</p>
        </header>

        <div className="video-grid" data-rv>
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>

        <div className="written-grid" data-rv>
          {depoimentos.map((d) => (
            <article className="card testimonial" key={d.nome}>
              <h3 className="testimonial-name">{d.nome}</h3>
              <div className="testimonial-stars" aria-hidden="true">
                {'★★★★★'}
              </div>
              <p className="testimonial-text">{d.texto}</p>
            </article>
          ))}
        </div>

        <div className="section-cta">
          <a href={contatos.depoimentos} className="btn btn-primary" target="_blank" rel="noreferrer">
            Conversar com a Adriana
          </a>
        </div>
      </div>
    </section>
  );
}
