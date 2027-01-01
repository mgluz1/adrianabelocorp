import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arredondarPlano, entradaReferencia, parseValor, planoValido, simular } from './index.ts';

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

test('meio real arredonda para cima, mesmo com centavos no valor', () => {
  // 30.000,30 × 1,60 / 120 = 400,004 e 1.200 × 1,335 / 12 = 133,50
  assert.equal(simular(30000.3).at(-1)!.parcela, 400);
  assert.equal(simular(1200)[0].parcela, 134);
});

test('valor zero, negativo ou inválido não gera opções', () => {
  for (const v of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) assert.deepEqual(simular(v), []);
});

test('o plano só aceita valores redondos, de mil em mil', () => {
  for (const v of [2000, 3000, 18000, 19000, 20000, 25000, 100000]) assert.equal(planoValido(v), true, String(v));
  for (const v of [0, 1000, 2500, 20300, 20500, 20000.5, 101000, Number.NaN]) assert.equal(planoValido(v), false, String(v));
});

test('valor quebrado vai para o redondo mais próximo, dentro dos limites', () => {
  const casos = [[20400, 20000], [20499, 20000], [20500, 21000], [19000, 19000], [300, 2000], [500000, 100000]];
  for (const [de, para] of casos) assert.equal(arredondarPlano(de), para, String(de));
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


test('entradas de referência são recuperadas somente para valores conhecidos', () => {
  assert.equal(entradaReferencia(20000), 1000);
  assert.equal(entradaReferencia(25000), 1200);
  for (const valor of [19999, 21000, 25001, 65000, Number.NaN]) {
    assert.equal(entradaReferencia(valor), null);
  }
});
