// Página que a cliente abre pelo link. Também é a versão de impressão / PDF.
import type { PropostaPublica } from '@adriana/types';
import { Botao, WHATSAPP_URL, WhatsAppIcon } from '@adriana/ui';
import { useDados } from '../api';
import { dia, reais } from '../formato';

export function PropostaDaCliente({ token }: { token: string }) {
  const { dados: p, erro } = useDados<PropostaPublica>(`/public/proposals/${token}`);
  const falar = (texto: string) => `${WHATSAPP_URL}?text=${encodeURIComponent(texto)}`;
  if (!p) {
    return (
      <main className="folha-fundo"><div className="folha">
        {erro ? <><h1>Não encontramos esta proposta</h1><p>O endereço pode estar incompleto. A Adriana envia um novo para você.</p><a className="ui-botao ui-whatsapp" href={falar('Olá, Adriana! O link da minha proposta não abriu.')}><WhatsAppIcon />Falar com a Adriana</a></> : <p role="status">Abrindo a proposta…</p>}
      </div></main>
    );
  }
  return (
    <main className="folha-fundo">
      <article className="folha">
        <header><img src="/logo-336.webp" alt="Adriana Belocorp" width={150} /><p>Proposta nº {p.numero}<br />{p.vencida ? 'Venceu em' : 'Válida até'} {dia(p.validade)}</p></header>
        <h1>{p.nome}, este é o seu plano</h1>
        {p.mensagem && <p className="recado">{p.mensagem}</p>}
        <section className="destaque" aria-label="Condição proposta">
          <div className="destaque-parcela"><span>{p.prazo}x no boleto de</span><strong>{reais(p.parcelaCentavos)}</strong></div>
          <dl><div><dt>Valor do plano</dt><dd>{reais(p.valorCentavos)}</dd></div><div><dt>Entrada</dt><dd>{p.entradaCentavos === null ? 'A confirmar' : reais(p.entradaCentavos)}</dd></div></dl>
        </section>
        {p.vencida && <p className="aviso-vencida">O prazo desta proposta passou. Peça à Adriana os valores atualizados.</p>}
        <a className="ui-botao ui-whatsapp nao-imprime" href={falar(`Olá, Adriana! Vi a proposta nº ${p.numero}: plano de ${reais(p.valorCentavos)} em ${p.prazo}x de ${reais(p.parcelaCentavos)}. ${p.vencida ? 'Pode atualizar os valores?' : 'Quero seguir.'}`)}><WhatsAppIcon />{p.vencida ? 'Pedir proposta atualizada' : 'Quero seguir com esta proposta'}</a>
        <h2>Se preferir outro prazo</h2>
        <ul className="prazos">{p.opcoes.map((o) => <li key={o.prazo} className={o.prazo === p.prazo ? 'atual' : ''}><span>{o.prazo}x</span><strong>{reais(o.parcela * 100)}</strong></li>)}</ul>
        <p className="condicoes">As parcelas não incluem a entrada. Os valores são uma estimativa e dependem da confirmação das taxas, da carência e das condições de liberação, que constam no contrato. Leia o contrato antes de assinar.</p>
        <Botao tom="linha" className="nao-imprime" onClick={() => window.print()}>Salvar em PDF ou imprimir</Botao>
      </article>
    </main>
  );
}
