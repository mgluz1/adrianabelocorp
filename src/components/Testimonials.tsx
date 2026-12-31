import { depoimentos, videos } from '../content';
import { VideoCard } from './VideoCard';

export function Testimonials() {
  return (
    <section className="section testimonials" id="depoimentos" aria-labelledby="depoimentos-titulo">
      <div className="container">
        <header className="section-head" data-rv>
          <p className="eyebrow">Prova</p>
          <h2 id="depoimentos-titulo">Depoimentos</h2>
          <p className="section-lede">Vídeos e relatos publicados pela Adriana.</p>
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
      </div>
    </section>
  );
}
