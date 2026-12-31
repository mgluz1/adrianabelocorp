import { Fragment, type CSSProperties } from 'react';
import { heroTitulo, WHATSAPP_URL } from '../content';
import { MiniSimulacao } from './MiniSimulacao';
import { WhatsAppIcon } from './icons';

export function Hero() {
  let ordem = 0;
  return (
    <section className="hero" id="topo">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1>
            {/* Cada palavra sobe de dentro da própria máscara. */}
            {heroTitulo.map(({ texto, destaque }) => (
              <span className="titulo-linha" key={texto}>
                {texto.split(' ').map((palavra) => {
                  const i = ordem++;
                  return (
                    <Fragment key={i}>
                      <span className="palavra" style={{ '--i': i } as CSSProperties}>
                        <span>{destaque ? <em>{palavra}</em> : palavra}</span>
                      </span>{' '}
                    </Fragment>
                  );
                })}
              </span>
            ))}
          </h1>
          <p className="hero-lede">
            Divida em 12 a 120 parcelas e entenda cada regra do plano antes de assinar. Quem explica é a Adriana, direto no WhatsApp.
          </p>

          <div className="hero-actions">
            <a href={WHATSAPP_URL} className="btn btn-primary" target="_blank" rel="noreferrer">
              <WhatsAppIcon className="btn-icon" />
              Conversar com a Adriana
            </a>
            <a href="#como-funciona" className="btn btn-ghost">
              Como funciona o plano
            </a>
          </div>
        </div>

        <div className="hero-media">
          <div className="hero-foto">
            <img
              src="/adriana.jpg"
              alt="Adriana Belocorp, especialista em planos programados para cirurgia plástica, sorrindo"
              width={640}
              height={640}
              fetchPriority="high"
            />
          </div>
          <MiniSimulacao />
        </div>
      </div>
    </section>
  );
}
