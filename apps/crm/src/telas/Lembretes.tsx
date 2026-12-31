import { useState } from 'react';
import type { Tarefa } from '@adriana/types';
import { Botao, Icone, Vazio } from '@adriana/ui';
import { useDados } from '../api';
import { diaLocal } from '../formato';
import { Cabecalho, Carregar, FormTarefa, LinhaTarefa } from '../pecas';

export function Lembretes() {
  const tarefas = useDados<Tarefa[]>('/tasks');
  const [novo, setNovo] = useState(false);
  const recarregar = () => void tarefas.recarregar();
  const hoje = diaLocal(new Date());
  const grupo = (t: Tarefa) => { const d = diaLocal(new Date(t.quando)); return t.feitaEm ? 'Feitos' : d < hoje ? 'Atrasados' : d === hoje ? 'Hoje' : 'Próximos'; };
  return (
    <>
      <Cabecalho titulo="Lembretes"><Botao onClick={() => setNovo(true)}><Icone nome="somar" />Novo lembrete</Botao></Cabecalho>
      <Carregar de={tarefas}>{(l) => l.length === 0
        ? <Vazio titulo="Nenhum lembrete."><p>Crie um para não perder o momento de retomar uma conversa.</p></Vazio>
        : <>{['Atrasados', 'Hoje', 'Próximos', 'Feitos'].map((g) => { const itens = l.filter((t) => grupo(t) === g); return itens.length > 0 && <section key={g} className="painel"><h2>{g}</h2><ul className="lista">{itens.map((t) => <LinhaTarefa key={t.id} tarefa={t} aoMudar={recarregar} />)}</ul></section>; })}</>}
      </Carregar>
      {novo && <FormTarefa aoFechar={() => setNovo(false)} aoSalvar={() => { setNovo(false); recarregar(); }} />}
    </>
  );
}
