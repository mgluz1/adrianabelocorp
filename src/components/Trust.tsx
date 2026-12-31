import { trustItems } from '../content';

export function Trust() {
  return (
    <section className="trust" data-rv aria-label="Experiência da Adriana">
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
