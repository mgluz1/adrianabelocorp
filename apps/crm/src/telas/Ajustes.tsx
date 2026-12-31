import { useState } from 'react';
import type { Ajustes as TAjustes } from '@adriana/types';
import { Botao, Campo, Icone } from '@adriana/ui';
import { api, useAcao, useDados } from '../api';
import { lerCentavos, lerPercentual, paraCampo } from '../formato';
import { Cabecalho, Carregar } from '../pecas';

export function Ajustes({ usuario, whatsappApi }: { usuario: { nome: string; usuario: string }; whatsappApi: boolean }) {
  const ajustes = useDados<TAjustes>('/settings');
  const [ocupado, executar] = useAcao();
  return (
    <>
      <Cabecalho titulo="Ajustes" />
      <Carregar de={ajustes}>{(a) => <Formulario inicial={a} />}</Carregar>
      <section className="painel"><h2>WhatsApp</h2>
        <p className="apoio">{whatsappApi ? 'A API oficial está ligada: as respostas das clientes entram no histórico.' : 'As mensagens abrem no seu WhatsApp, prontas para revisar e enviar. Para receber as respostas aqui dentro, é preciso ligar a API oficial da Meta.'}</p></section>
      <section className="painel"><h2>Trocar senha</h2><p className="apoio">Usuário: {usuario.usuario}. A troca desconecta os outros aparelhos.</p>
        <form className="grade-form" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await executar(() => api('POST', '/auth/password', Object.fromEntries(new FormData(f))), 'Senha trocada.')) f.reset(); }}>
          <input type="hidden" autoComplete="username" value={usuario.usuario} readOnly />
          <Campo rotulo="Senha atual"><input className="ui-entrada" type="password" name="atual" required autoComplete="current-password" /></Campo>
          <Campo rotulo="Nova senha" dica="Pelo menos 10 caracteres, com letra e número."><input className="ui-entrada" type="password" name="nova" required minLength={10} autoComplete="new-password" /></Campo>
          <div className="rodape-form ui-largo"><Botao type="submit" tom="linha" disabled={ocupado}>Trocar senha</Botao></div>
        </form></section>
    </>
  );
}

function Formulario({ inicial }: { inicial: TAjustes }) {
  const [modelos, setModelos] = useState(inicial.modelos);
  const [ocupado, executar] = useAcao();
  const mudar = (id: string, m: Partial<TAjustes['modelos'][number]>) => setModelos((l) => l.map((x) => (x.id === id ? { ...x, ...m } : x)));
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      void executar(() => api('PUT', '/settings', {
        comissaoBp: lerPercentual(f.get('comissao')), comissaoVezes: Number(f.get('vezes')), diasSemContato: Number(f.get('dias')),
        metaCentavos: lerCentavos(f.get('meta')) || null, validadeDias: Number(f.get('validade')), modelos,
      }), 'Ajustes salvos.');
    }}>
      <section className="painel"><h2>Vendas</h2>
        <div className="grade-form">
          <Campo rotulo="Comissão padrão (%)" dica="Preenche o contrato novo. Você pode mudar em cada um."><input className="ui-entrada" name="comissao" inputMode="decimal" placeholder="Ainda não informada" defaultValue={inicial.comissaoBp === null ? '' : String(inicial.comissaoBp / 100).replace('.', ',')} /></Campo>
          <Campo rotulo="Comissão recebida em quantas vezes"><input className="ui-entrada" name="vezes" type="number" min={1} max={24} required defaultValue={inicial.comissaoVezes} /></Campo>
          <Campo rotulo="Meta de vendas do mês"><input className="ui-entrada" name="meta" inputMode="decimal" placeholder="Sem meta" defaultValue={paraCampo(inicial.metaCentavos)} /></Campo>
          <Campo rotulo="Dias de validade da proposta"><input className="ui-entrada" name="validade" type="number" min={1} max={90} required defaultValue={inicial.validadeDias} /></Campo>
          <Campo rotulo="Dias sem contato para entrar em Recuperar"><input className="ui-entrada" name="dias" type="number" min={1} max={90} required defaultValue={inicial.diasSemContato} /></Campo>
        </div></section>
      <section className="painel"><h2>Mensagens prontas</h2><p className="apoio">Use {'{nome}'} para o primeiro nome e {'{link}'} para o endereço da proposta.</p>
        {modelos.map((m) => (
          <div key={m.id} className="modelo">
            <input className="ui-entrada" aria-label="Nome da mensagem" required maxLength={60} value={m.nome} onChange={(e) => mudar(m.id, { nome: e.target.value })} />
            <button type="button" className="ui-so-icone" aria-label={`Remover ${m.nome || 'mensagem'}`} onClick={() => setModelos((l) => l.filter((x) => x.id !== m.id))}><Icone nome="fechar" /></button>
            <textarea className="ui-entrada" aria-label={`Texto de ${m.nome}`} required maxLength={1500} value={m.texto} onChange={(e) => mudar(m.id, { texto: e.target.value })} />
          </div>))}
        <Botao tom="linha" pequeno disabled={modelos.length >= 20} onClick={() => setModelos((l) => [...l, { id: crypto.randomUUID(), nome: '', texto: '' }])}><Icone nome="somar" />Nova mensagem</Botao></section>
      <div className="rodape-form"><Botao type="submit" disabled={ocupado}>{ocupado ? 'Salvando…' : 'Salvar ajustes'}</Botao></div>
    </form>
  );
}
