import assert from 'node:assert/strict';
import { test } from 'node:test';
import { simular } from '@adriana/simulator';
import { linkWhatsApp, textoSimulacao } from './texto.ts';

test('copia a simulação com a parcela de cada prazo, em centavos, sem o total', () => {
  // Intl usa espaço inquebrável depois de "R$".
  const t = textoSimulacao(65000, simular(65000)).replace(/\u00a0/g, ' ');
  assert.match(t, /Valor do plano: R\$ 65\.000,00/);
  assert.match(t, /^12x de R\$ 7\.231,00$/m);
  assert.match(t, /^120x de R\$ 867,00$/m);
  assert.doesNotMatch(t, /86\.772|104\.040/);
  assert.match(t, /não incluem a entrada/);
});

test('abre a conversa com a Adriana já com o plano e o prazo escolhidos', () => {
  const de60 = simular(65000).find((o) => o.prazo === 60)!;
  const url = new URL(linkWhatsApp(65000, de60));
  assert.equal(url.origin + url.pathname, 'https://wa.me/556281224726');
  const mensagem = url.searchParams.get('text')!.replace(/\u00a0/g, ' ');
  assert.match(mensagem, /R\$ 65\.000,00 em 60x de R\$ 1\.603,00/);
});


test('inclui entrada de referência sem apresentá-la como definitiva', () => {
  const t = textoSimulacao(25000, simular(25000)).replace(/\u00a0/g, ' ');
  assert.match(t, /Entrada de referência: R\$ 1\.200,00 \(sujeita à confirmação\)/);
  const desconhecida = textoSimulacao(30000, simular(30000));
  assert.match(desconhecida, /Entrada de referência: a confirmar com a Adriana/);
  const url = new URL(linkWhatsApp(20000, simular(20000)[0]));
  assert.match(url.searchParams.get('text')!.replace(/\u00a0/g, ' '), /Entrada de referência: R\$ 1\.000,00/);
});
