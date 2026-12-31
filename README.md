# Adriana Belocorp
Landing page e simulador de planos programados, com React, TypeScript e Vite.

## Desenvolvimento
Requer Node 22.18+.
```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
```

A aplicação é estática e não precisa de chave Gemini ou backend. No Netlify, o build usa `npm run build` e a pasta publicada é `dist`.

## Simulador
A aba **Simulação** (`#simulacao`) oferece 11 prazos, de 12 a 120 parcelas. O cálculo em `src/simulador/calc.ts` reproduz 22 valores dos exemplos de R$ 20 mil e R$ 25 mil. A tela e o texto copiado mostram só o valor de cada parcela, sem a soma.

As entradas de referência de R$ 1.000 (crédito de R$ 20 mil) e R$ 1.200 (crédito de R$ 25 mil) são exemplos informados em 30/12/2026. Para outros créditos, a interface e o texto indicam "a confirmar". Não extrapolar valores de adesão. Validar as taxas, limites e entradas com a tabela comercial vigente antes de publicar.

As mensagens do WhatsApp são pré-preenchidas conforme a seção da página ou o plano escolhido. Nenhuma mensagem é disparada automaticamente.

Consulte [COPY-CONVERSAO.md](COPY-CONVERSAO.md) para as decisões de copy, hipóteses de teste e próximos passos.
