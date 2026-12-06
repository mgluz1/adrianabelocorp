import { useState } from 'react';
import { faqItems, WHATSAPP_URL } from '../content';

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="section faq" id="duvidas" aria-labelledby="faq-titulo">
      <div className="container faq-layout">
        <div className="faq-intro">
          <p className="eyebrow">Dúvidas</p>
          <h2 id="faq-titulo">Dúvidas frequentes</h2>
          <p className="section-lede">Respostas curtas para as perguntas mais comuns. Cada caso é analisado na conversa.</p>
          <a href={WHATSAPP_URL} className="btn btn-primary" target="_blank" rel="noreferrer">
            Tirar outra dúvida pelo WhatsApp
          </a>
        </div>

        <div className="faq-list">
          {faqItems.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div className={`faq-item${isOpen ? ' is-open' : ''}`} key={item.pergunta}>
                <h3 className="faq-title">
                  <button
                    type="button"
                    id={`faq-btn-${i}`}
                    className="faq-button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                  >
                    <span>{item.pergunta}</span>
                    <span className="faq-icon" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-btn-${i}`}
                  className="faq-answer"
                  hidden={!isOpen}
                >
                  <p>{item.resposta}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
