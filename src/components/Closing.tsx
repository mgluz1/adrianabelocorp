import { contatos } from '../content';
import { WhatsAppIcon } from './icons';

export function Closing() {
  return (
    <>
      <section className="closing" aria-labelledby="convite-titulo">
        <div className="container closing-inner">
          <h2 id="convite-titulo">Vamos dar o primeiro passo no seu planejamento?</h2>
          <p>
            Me conte qual valor você pretende planejar. Vou te apresentar as opções de entrada, parcelas e prazos para que você possa avaliar tudo com calma.
          </p>
          <a href={contatos.simulacao} className="btn btn-light" target="_blank" rel="noreferrer" aria-label="Conversar com a Adriana pelo WhatsApp">
            <WhatsAppIcon className="btn-icon" />
            Quero minha simulação
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container">
          <p className="footer-brand">Adriana Belocorp</p>
          <p>Especialista em Planos Programados para Cirurgia Plástica</p>
          <hr className="footer-divider" />
          <p>A Belocorp atua na intermediação financeira por meio de planos programados. Procedimentos e indicações são responsabilidade dos profissionais de saúde.</p>
          <p className="footer-copy">&copy; 2026 Todos os direitos reservados.</p>
        </div>
      </footer>
    </>
  );
}

