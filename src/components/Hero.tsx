import { Fragment, type CSSProperties } from 'react';
import { contatos, heroTitulo } from '../content';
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
            Quer começar a organizar o pagamento da sua cirurgia? Com os planos programados da Belocorp, você pode comparar as parcelas e conversar diretamente comigo sobre entrada, prazos e condições.
          </p>

          <div className="hero-actions">
            <a href={contatos.simulacao} className="btn btn-primary" target="_blank" rel="noreferrer">
              <WhatsAppIcon className="btn-icon" />
              Quero minha simulação
            </a>
            <a href="#simulacao" className="btn btn-ghost">
              Ver opções de parcelas
            </a>
          </div>

          <p className="hero-note">Atendimento com Adriana, há 9 anos na Belocorp. Valores e prazos sujeitos às condições do plano.</p>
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
