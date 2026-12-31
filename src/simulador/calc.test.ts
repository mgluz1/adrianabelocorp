import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseValor, simular, whatsappNumero } from './calc.ts';

const PRAZOS = [12, 18, 24, 36, 48, 60, 72, 84, 96, 108, 120];

// Parcelas das duas simulações reais (R$ 20 mil e R$ 25 mil), na ordem de PRAZOS.
const SIMULACOES_REAIS: Array<[number, number[]]> = [
  [20000, [2225, 1511, 1142, 783, 602, 493, 426, 369, 327, 294, 267]],
  [25000, [2781, 1889, 1427, 979, 753, 617, 533, 461, 409, 367, 333]],
];

for (const [valor, parcelas] of SIMULACOES_REAIS) {
  test(`reproduz as parcelas da simulação real de R$ ${valor}`, () => {
    const opcoes = simular(valor);
    assert.deepEqual(opcoes.map((o) => o.prazo), PRAZOS);
    assert.deepEqual(opcoes.map((o) => o.parcela), parcelas);
  });
}

test('a soma das parcelas usa a parcela já arredondada', () => {
  const de60 = simular(25000).find((o) => o.prazo === 60)!;
  assert.equal(de60.soma, 617 * 60);
});

test('carrega a taxa mensal divulgada na tabela', () => {
  assert.deepEqual(
    simular(1000).map((o) => o.taxaMes),
    ['2,79%', '2%', '1,54%', '1,14%', '0,93%', '0,80%', '0,74%', '0,65%', '0,59%', '0,54%', '0,50%'],
  );
});

test('meio real arredonda para cima, mesmo com centavos no valor', () => {
  // 30.000,30 × 1,60 / 120 = 400,004 e 1.200 × 1,335 / 12 = 133,50
  assert.equal(simular(30000.3).at(-1)!.parcela, 400);
  assert.equal(simular(1200)[0].parcela, 134);
});

test('valor zero, negativo ou inválido não gera opções', () => {
  for (const v of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) assert.deepEqual(simular(v), []);
});

test('lê valores digitados no formato brasileiro', () => {
  assert.equal(parseValor('25000'), 25000);
  assert.equal(parseValor('25.000'), 25000);
  assert.equal(parseValor('R$ 25.000,50'), 25000.5);
  assert.equal(parseValor('1.200'), 1200);
  assert.equal(parseValor('1200.5'), 1200.5);
  assert.equal(parseValor('1.234.567'), 1234567);
});

test('texto vazio ou sem número não vira valor', () => {
  for (const t of ['', '  ', 'abc', 'R$', ',']) assert.equal(parseValor(t), null);
});

test('rejeita texto ambíguo em vez de adivinhar um valor', () => {
  for (const t of ['25,000,00', '-500', '25 mil', '1,2.3']) assert.equal(parseValor(t), null, t);
});

test('completa o DDI do Brasil no WhatsApp da cliente', () => {
  assert.equal(whatsappNumero('(62) 98122-4726'), '5562981224726');
  assert.equal(whatsappNumero('62 8122-4726'), '556281224726');
  assert.equal(whatsappNumero('+55 62 98122-4726'), '5562981224726');
  assert.equal(whatsappNumero('98122-4726'), null);
  assert.equal(whatsappNumero(''), null);
});
