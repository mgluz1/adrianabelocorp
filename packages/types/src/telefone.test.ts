import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatarTelefone, normalizarTelefone } from './telefone.ts';

test('o mesmo celular em formatos diferentes vira um só', () => {
  for (const t of ['(62) 98122-4726', '62 8122-4726', '5562981224726', '556281224726', '+55 62 98122 4726', '062981224726'])
    assert.equal(normalizarTelefone(t), '5562981224726', t);
});

test('telefone fixo não ganha o 9', () => assert.equal(normalizarTelefone('(62) 3222-1000'), '556232221000'));
test('número de outro país é mantido', () => assert.equal(normalizarTelefone('+351 912 345 678'), '351912345678'));
test('recusa telefone incompleto', () => {
  for (const t of ['', '123', '98122-4726', '62 1812 24726']) assert.equal(normalizarTelefone(t), null, t);
});
test('formata para leitura', () => assert.equal(formatarTelefone('5562981224726'), '(62) 98122-4726'));
