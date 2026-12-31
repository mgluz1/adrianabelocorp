import { contatos } from '../content';
import { WhatsAppIcon } from './icons';

export function Hero() {
  return (
    <section className="hero" id="topo">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Adriana · Planos Programados Belocorp</p>
          <h1>
            Planeje sua cirurgia plástica em <em>até 120x no boleto.</em>
          </h1>
          <p className="hero-lede">
            Quer começar a organizar o pagamento da sua cirurgia? Com os planos programados da Belocorp, você pode comparar as parcelas e conversar diretamente comigo sobre entrada, prazos e condições.
          </p>

          <div className="hero-actions">
            <a href={contatos.simulacao} className="btn btn-primary" target="_blank" rel="noreferrer" aria-label="Solicitar uma simulação personalizada pelo WhatsApp">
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

