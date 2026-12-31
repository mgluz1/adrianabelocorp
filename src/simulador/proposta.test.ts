import assert from 'node:assert/strict';
import { test } from 'node:test';
import { simular } from './calc.ts';
import { textoProposta, type DadosProposta } from './proposta.ts';

const base: DadosProposta = {
  valor: 25000,
  entrada: 1200,
  cliente: 'Maria',
  procedimento: 'Mastopexia',
  observacao: '',
  opcoes: simular(25000),
  destaque: 60,
};

// Intl usa espaço inquebrável depois de "R$".
const limpo = (t: string) => t.replace(/\u00a0/g, ' ');

test('monta a mensagem com os dados da cliente, a opção em destaque e as demais', () => {
  const t = limpo(textoProposta(base));
  assert.match(t, /Olá, Maria!/);
  assert.match(t, /Procedimento: Mastopexia/);
  assert.match(t, /Valor do plano: R\$ 25\.000/);
  assert.match(t, /Entrada: R\$ 1\.200/);
  assert.match(t, /Opção em destaque: 60x de R\$ 617\*/);
  assert.match(t, /• 12x de R\$ 2\.781/);
  assert.doesNotMatch(t, /• 60x/);
  assert.match(t, /Valores sujeitos a alterações/);
});

test('omite o que não foi preenchido', () => {
  const t = limpo(textoProposta({ ...base, cliente: ' ', procedimento: '', entrada: null, destaque: null }));
  assert.match(t, /Olá!/);
  assert.doesNotMatch(t, /Procedimento|Entrada|destaque|Observação/);
  assert.match(t, /• 60x de R\$ 617/);
});

test('só lista as opções escolhidas e ignora destaque fora delas', () => {
  const t = limpo(textoProposta({ ...base, opcoes: simular(25000).filter((o) => o.prazo === 24) }));
  assert.match(t, /• 24x de R\$ 1\.427/);
  assert.doesNotMatch(t, /12x|60x|destaque/);
});
