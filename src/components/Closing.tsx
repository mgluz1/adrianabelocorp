import { WHATSAPP_URL } from '../content';
import { WhatsAppIcon } from './icons';

export function Closing() {
  return (
    <>
      <section className="closing" aria-labelledby="convite-titulo">
        <div className="container closing-inner">
          <h2 id="convite-titulo">Converse com a Adriana sobre o seu planejamento.</h2>
          <p>
            Você pode tirar dúvidas sobre o plano, as etapas e as condições antes de decidir. A conversa é pelo WhatsApp e serve para entender as opções disponíveis no seu caso.
          </p>
          <a href={WHATSAPP_URL} className="btn btn-light" target="_blank" rel="noreferrer" aria-label="Conversar com a Adriana pelo WhatsApp">
            <WhatsAppIcon className="btn-icon" />
            Conversar com a Adriana
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container">
          <p className="footer-brand">Adriana Belocorp</p>
          <p>Especialista em Planos Programados para Cirurgia Plástica</p>
          <hr className="footer-divider" />
          <p>A empresa atua com plano programado e orientação no processo, não sendo clínica ou hospital.</p>
          <p className="footer-copy">&copy; 2026 Todos os direitos reservados.</p>
        </div>
      </footer>
    </>
  );
}
