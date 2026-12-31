<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/11616011-a4c6-48a4-9e7c-2116edc4bded

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Simulador de planos

Aba **Simulação** no cabeçalho do site (endereço com `#simulacao`): informa-se o valor do plano e a entrada, escolhem-se as opções de 12x a 120x e a proposta pode ser enviada pelo WhatsApp, salva em PDF ou copiada. Nada é salvo; os dados somem ao recarregar.

- A aba é **pública**: qualquer visitante do site vê as parcelas e taxas.
- As taxas totais ficam em `src/simulador/calc.ts`. Foram inferidas das simulações de R$ 20 mil e R$ 25 mil e **precisam ser confirmadas com a tabela oficial**.
- A entrada não altera as parcelas. O "Entrada mais parcelas" da proposta supõe que ela é paga além das parcelas (a confirmar).
- Testes do cálculo e do texto da proposta: `npm test` (Node 22.18 ou mais novo).
