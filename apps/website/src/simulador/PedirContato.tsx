import { useState, type FormEvent } from 'react';
import { formatarReais, type Opcao } from '@adriana/simulator';
import { linkWhatsApp } from './texto.ts';

const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

/** A cliente deixa o contato e o pedido entra no CRM com o valor e o prazo simulados. */
export function PedirContato({ valor, opcao }: { valor: number; opcao: Opcao }) {
  const [estado, setEstado] = useState<'' | 'enviando' | 'enviado'>('');
  const [erro, setErro] = useState('');

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const busca = new URLSearchParams(window.location.search);
    setEstado('enviando');
    setErro('');
    try {
      const r = await fetch('/api/public/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: f.get('nome'), telefone: f.get('telefone'), aceite: f.get('aceite') === 'on', empresa: f.get('empresa'),
          valorCentavos: Math.round(valor * 100), prazo: opcao.prazo,
          utm: Object.fromEntries(UTMS.filter((u) => busca.get(u)).map((u) => [u, busca.get(u)!.slice(0, 120)])),
        }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.erro ?? 'Não foi possível enviar agora.');
      setEstado('enviado');
    } catch (x) {
      setEstado('');
      setErro(x instanceof TypeError ? 'Não foi possível enviar agora.' : (x as Error).message);
    }
  }

  if (estado === 'enviado') {
    return <div className="sim-contato" role="status"><h2>Pedido recebido</h2><p>A Adriana vai chamar você no WhatsApp para confirmar a entrada e as condições.</p></div>;
  }
  return (
    <form className="sim-contato" onSubmit={enviar}>
      <h2>Receba a proposta da Adriana</h2>
      <p>Ela confirma a entrada e as condições do plano de {formatarReais(valor)} em {opcao.prazo}x.</p>
      <div className="sim-contato-campos">
        <label>Seu nome<input name="nome" required minLength={2} maxLength={120} autoComplete="name" /></label>
        <label>WhatsApp com DDD<input name="telefone" type="tel" required maxLength={30} autoComplete="tel-national" placeholder="(62) 90000-0000" /></label>
        <label className="visually-hidden" aria-hidden="true">Empresa<input name="empresa" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="sim-aceite"><input type="checkbox" name="aceite" required /><span>Autorizo a Adriana Belocorp a guardar meu nome, telefone e esta simulação para falar comigo pelo WhatsApp sobre o plano. Posso pedir a exclusão quando quiser.</span></label>
      <button type="submit" className="sim-botao sim-botao-cheio" disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Quero receber a proposta'}</button>
      {erro && <p role="alert" className="sim-contato-erro">{erro} <a href={linkWhatsApp(valor, opcao)} target="_blank" rel="noreferrer">Fale direto pelo WhatsApp</a></p>}
    </form>
  );
}
