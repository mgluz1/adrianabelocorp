import { WHATSAPP_URL } from '../content';
import { WhatsAppIcon } from './icons';

export function Hero() {
  return (
    <section className="hero" id="topo">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Adriana · Planos Programados Belocorp</p>
          <h1>
            Planeje sua cirurgia com <em>clareza</em>, no seu tempo.
          </h1>
          <p className="hero-lede">
            Converse com a Adriana para entender as opções de pagamento, as etapas e as condições do Plano Programado Belocorp.
          </p>

          <div className="hero-actions">
            <a href={WHATSAPP_URL} className="btn btn-primary" target="_blank" rel="noreferrer" aria-label="Conversar com a Adriana pelo WhatsApp">
              <WhatsAppIcon className="btn-icon" />
              Conversar com a Adriana
            </a>
            <a href="#como-funciona" className="btn btn-ghost">
              Como funciona o plano
            </a>
          </div>

          <p className="hero-note">Atendimento voltado ao planejamento e à orientação sobre o plano.</p>
        </div>

        <div className="hero-media">
          <img
            src="/adriana.jpg"
            alt="Adriana Belocorp, especialista em planos programados para cirurgia plástica, sorrindo"
            width={640}
            height={640}
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
