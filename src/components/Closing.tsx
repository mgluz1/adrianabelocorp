import { contatos, INSTAGRAM_URL, navItems } from '../content';
import { Curvas } from './Curvas';
import { InstagramIcon, WhatsAppIcon } from './icons';

export function Closing() {
  return (
    <section className="closing" aria-labelledby="convite-titulo" data-rv>
      <Curvas className="closing-curvas" />
      <div className="container closing-inner">
        <h2 id="convite-titulo">Vamos dar o primeiro passo no seu planejamento?</h2>
        <div className="closing-acao">
          <p>Me conte qual valor você pretende planejar. Vou te apresentar as opções de entrada, parcelas e prazos para que você possa avaliar tudo com calma.</p>
          <a href={contatos.simulacao} className="btn btn-light" target="_blank" rel="noreferrer">
            <WhatsAppIcon className="btn-icon" />
            Quero minha simulação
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
              <a href={contatos.simulacao} target="_blank" rel="noreferrer">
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
          <p>A Belocorp atua na intermediação financeira por meio de planos programados e não é clínica nem hospital. Procedimentos e indicações são responsabilidade dos profissionais de saúde.</p>
          <p>&copy; 2026 Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
