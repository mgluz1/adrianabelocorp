import { INSTAGRAM_URL, navItems, WHATSAPP_URL } from '../content';
import { Curvas } from './Curvas';
import { InstagramIcon, WhatsAppIcon } from './icons';

export function Closing() {
  return (
    <section className="closing" aria-labelledby="convite-titulo" data-rv>
      <Curvas className="closing-curvas" />
      <div className="container closing-inner">
        <h2 id="convite-titulo">Tire suas dúvidas com a Adriana antes de decidir.</h2>
        <div className="closing-acao">
          <p>Conte qual cirurgia você quer fazer. Ela explica as parcelas, os prazos e as condições para o seu caso.</p>
          <a href={WHATSAPP_URL} className="btn btn-light" target="_blank" rel="noreferrer">
            <WhatsAppIcon className="btn-icon" />
            Conversar com a Adriana
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-brand">Adriana Belocorp</p>
            <p>Especialista em Planos Programados para Cirurgia Plástica</p>
          </div>
          <nav aria-label="Rodapé">
            <ul>
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
              <li>
                <a href="#simulacao">Simulação</a>
              </li>
            </ul>
          </nav>
          <ul className="footer-contato">
            <li>
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                <WhatsAppIcon />
                WhatsApp
              </a>
            </li>
            <li>
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                <InstagramIcon />
                @adrianalhuz
              </a>
            </li>
          </ul>
        </div>
        <div className="footer-legal">
          <p>A empresa atua com plano programado e orientação no processo, não sendo clínica ou hospital.</p>
          <p>&copy; 2026 Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
