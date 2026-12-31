import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conferirSenha, criarHash, iguais, senhaFraca } from './index.ts';

test('a senha certa entra, a errada e o hash corrompido não', async () => {
  const h = await criarHash('planos-2027-ok');
  assert.ok(!h.includes('planos'));
  assert.equal(await conferirSenha('planos-2027-ok', h), true);
  assert.equal(await conferirSenha('planos-2027-OK', h), false);
  assert.equal(await conferirSenha('planos-2027-ok', 'lixo'), false);
});

test('duas contas com a mesma senha têm hashes diferentes', async () => {
  assert.notEqual(await criarHash('mesma-senha-1'), await criarHash('mesma-senha-1'));
});

test('aponta senha curta ou só com letras', () => {
  assert.ok(senhaFraca('abc123'));
  assert.ok(senhaFraca('somenteletras'));
  assert.equal(senhaFraca('letras-e-1numero'), null);
});

test('compara segredos de tamanhos diferentes sem quebrar', () => {
  assert.equal(iguais('a', 'abc'), false);
  assert.equal(iguais('abc', 'abc'), true);
});
