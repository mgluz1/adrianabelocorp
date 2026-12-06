import { trustItems } from '../content';
import { useInView } from '../hooks/useInView';

export function Trust() {
  const { ref, inView } = useInView<HTMLElement>();

  return (
    <section className={`trust reveal${inView ? ' is-visible' : ''}`} ref={ref} aria-label="Experiência da Adriana">
      <div className="container trust-grid">
        {trustItems.map((item) => (
          <div className="trust-item" key={item.label}>
            <span className="trust-value">{item.value}</span>
            <span className="trust-label">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
