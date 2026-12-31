import assert from 'node:assert/strict';
import { test } from 'node:test';
import { simular } from './calc.ts';
import { textoSimulacao } from './texto.ts';

test('copia a simulação com parcela e total de cada prazo, em centavos', () => {
  // Intl usa espaço inquebrável depois de "R$".
  const t = textoSimulacao(65000, simular(65000)).replace(/\u00a0/g, ' ');
  assert.match(t, /Valor do plano: R\$ 65\.000,00/);
  assert.match(t, /12x de R\$ 7\.231,00 \(total R\$ 86\.772,00\)/);
  assert.match(t, /120x de R\$ 867,00 \(total R\$ 104\.040,00\)/);
  assert.match(t, /não inclui a entrada/);
});
