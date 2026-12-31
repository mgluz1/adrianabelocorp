import { passos, contatos } from '../content';
import { useInView } from '../hooks/useInView';
import { WhatsAppIcon } from './icons';

// O "fio de planejamento": uma linha que se desenha uma vez e conecta as etapas.
export function Process() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <section className="section process" id="como-funciona">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Passo a passo</p>
          <h2>Do primeiro contato ao planejamento da cirurgia</h2>
          <p className="section-lede">O Plano Programado Belocorp permite organizar o pagamento no boleto. Veja as etapas antes de tomar sua decisão.</p>
        </header>

        <div className={`steps reveal${inView ? ' is-visible' : ''}`} ref={ref}>
          <span className="fio" aria-hidden="true" />
          {passos.map((p, i) => (
            <div className="step" key={p.titulo}>
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="step-body">
                <h3>
                  <span className="visually-hidden">Etapa {i + 1}: </span>
                  {p.titulo}
                </h3>
                <p>{p.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="section-cta">
          <a href={contatos.etapas} className="btn btn-primary" target="_blank" rel="noreferrer" aria-label="Conversar com a Adriana sobre as etapas pelo WhatsApp">
            <WhatsAppIcon className="btn-icon" />
            Entender meu planejamento
          </a>
          <a href="#simulacao" className="btn btn-ghost">
            Simular as parcelas
          </a>
        </div>
      </div>
    </section>
  );
}

