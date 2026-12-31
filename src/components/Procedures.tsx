import { procedimentos } from '../content';

export function Procedures() {
  return (
    <section className="section procedures" aria-labelledby="procedimentos-titulo">
      <div className="container">
        <header className="section-head" data-rv>
          <p className="eyebrow">Procedimentos</p>
          <h2 id="procedimentos-titulo">Procedimentos atendidos</h2>
          <p className="section-lede">Confirme na conversa a disponibilidade de cada procedimento na sua cidade.</p>
        </header>

        <ul className="procedure-list" data-rv>
          {procedimentos.map((nome) => (
            <li key={nome}>{nome}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
