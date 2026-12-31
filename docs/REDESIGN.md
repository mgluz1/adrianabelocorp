> Documento da fase da landing page. Os caminhos `src/` citados ficam hoje em `apps/website/src/`; o cálculo está em `packages/simulator`.

# Redesign da landing Adriana Belocorp

Documento de decisões, mapa de tokens, variantes de mídia e pendências. A análise que originou o redesign está em `Plano-Redesign-Adriana-MGLabs.md`.

Escrito para: quem vai revisar ou publicar a página, e a própria cliente para confirmar o conteúdo.

## Estado

- Redesign implementado localmente. Nada foi publicado.
- Verificado por build de produção, `tsc --noEmit` e navegador headless (Chrome) em 320, 375, 768 e 1440 px.
- Não verificado: dispositivo móvel real, leitor de tela, rede lenta, conversão.

## Estrutura de arquivos

| Caminho | Papel |
| --- | --- |
| `src/content.ts` | Textos, links, lista de vídeos e de procedimentos |
| `src/App.tsx` | Composição da página, na ordem da arquitetura |
| `src/components/` | Uma seção por componente, mais `VideoCard` e `icons` |
| `src/hooks/useInView.ts` | Revelação única ao entrar na tela |
| `src/index.css` | Tokens em `:root`, componentes, movimento e movimento reduzido |

A versão anterior está preservada fora do projeto, na scratchpad da sessão: `/private/tmp/claude-501/-Users-miguelluz-Downloads-LendingPageAdriana/feb5bdf4-97aa-4920-b9c4-146a99732ec0/scratchpad/original/`.

## Tokens de cor

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#FBF7F5` | Fundo marfim |
| `--surface` | `#FFFFFF` | Seções alternadas e cartões claros |
| `--rose` | `#F0E0E5` | Moldura da foto, estados de hover |
| `--brand` | `#7B2D50` | Botões principais, destaques, números de etapa |
| `--brand-hover` | `#A84C6B` | Hover dos botões principais |
| `--text` | `#30232B` | Títulos e corpo |
| `--muted` | `#70616A` | Apoio e legendas |
| `--dark` / `--dark-deep` | `#3E2232` / `#2E1A25` | Convite final e rodapé |
| `--line` | `#D8C4CD` | Bordas e divisórias |
| `--whatsapp` / `--whatsapp-hover` | `#1B7A48` / `#155F39` | Só o botão flutuante do WhatsApp |
| `--focus` / `--focus-on-dark` | `#7B2D50` / `#F3C6D4` | Foco visível sobre fundo claro e escuro |

Razões de contraste medidas: texto sobre marfim 14,08:1; muted sobre marfim 5,47:1; branco sobre ameixa 9,00:1; branco sobre `#1B7A48` 5,35:1.

O verde original do WhatsApp (`#25D366`) dava 1,98:1 com texto branco. Por isso ele saiu dos botões de texto e ficou só no botão flutuante, com o verde escurecido.

## Tipografia

- Títulos: Fraunces, pesos 500 a 600, com itálico na palavra de destaque do H1.
- Leitura e interface: Inter, pesos 400 a 600.
- Substitui Playfair Display e Montserrat.
  - **Decisão a confirmar:** o repositório não traz manual de marca. Se houver exigência de marca para as fontes antigas, reverter o link do Google Fonts em `index.html` e as variáveis `--font-display` e `--font-body` em `src/index.css`.

## Mídias

| Arquivo | Estado |
| --- | --- |
| `public/logo.png` | Original preservado, 2.399.302 bytes. Usado como favicon e `og:image` |
| `public/logo-640.webp` | Variante para o cabeçalho, 640 px de largura, 61 KB |
| `public/adriana.jpg` | Original, 640 × 640, usado no hero |
| `public/video1.mp4`, `video2.mp4`, `video3.mp4` | Originais preservados, não são mais referenciados pela página |
| `public/video1-web.mp4` … `video3-web.mp4` | H.264, CRF 27, AAC 96 kbps, `faststart`. Mesma resolução e duração. Cerca de 2,4 a 2,8 MB, contra 6,7 a 9,4 MB |
| `public/posters/video1.jpg` … `video3.jpg` | Quadros extraídos dos próprios vídeos, no segundo 8 |

Os vídeos têm `preload="none"`: nada é baixado até a pessoa acionar a reprodução. Ao iniciar um vídeo, os demais são pausados.

## Mudanças de conteúdo

Itens **removidos** por serem promessas absolutas ou não confirmadas:

- "100% de transparência" (cartão de estatística).
- "Seu investimento está 100% garantido e amparado por contrato" → substituído por "As regras do plano estão descritas em contrato, e eu explico cada uma delas antes da sua decisão."
- "Sem juros abusivos", "sem aprovação de banco", "você não paga o dobro do valor da cirurgia em juros".
- "Médicos renomados" → "profissionais da rede disponível".
- "Você nunca estará sozinha no processo".
- "Simulação gratuita" → "Conversar sobre as etapas".
- "Dependência da aprovação da família" (retirado com a seção de dor e desejo, conforme o plano).
- Na FAQ: "Quem está com nome sujo pode contratar? Sim!" e "Posso escolher o médico e a cidade? Sim" foram reescritas como análise caso a caso.

Textos **mantidos** como estavam: os dois depoimentos escritos (Anna Paula e Janaina Myekoo), palavra por palavra; a nota sobre não ser clínica ou hospital no rodapé; a maior parte das respostas da FAQ.

Textos **novos**, que precisam de aprovação: hero (título, apoio, CTA) e a legenda de cada vídeo.

## Pendências antes de publicar

1. **Experiência e volume** (12 anos, 9 anos na Belocorp, 4.000+ mulheres): confirmar data de referência e fonte. Hoje estão na faixa de confiança e na biografia.
2. **Condições do contrato**: confirmar a frase sobre contrato na biografia e a regra de carência ou 50%, na FAQ e no bloco "Prazos e regras".
3. **Rótulos dos vídeos**: os títulos foram inferidos do conteúdo visual e do texto gravado.
   - Vídeo 1: atendimento com documentos do plano.
   - Vídeo 2: mensagem de gratidão gravada em hospital.
   - Vídeo 3: mensagem de agradecimento e parabéns dirigida à Adriana.
   Confirmar cada um, e confirmar a autorização de reutilização.
4. **Depoimentos escritos**: confirmar autorização e contexto. Não há associação entre os nomes e as pessoas dos vídeos.
5. **Procedimentos**: confirmar a lista e a disponibilidade em cada cidade.
6. **Links**: WhatsApp (`wa.me/556281224726`) e Instagram (`@adrianalhuz`) mantidos. Confirmar antes de publicar.
7. **`og:image` e `og:description`**: a imagem continua com caminho relativo (`/logo.png`). Plataformas de compartilhamento precisam de URL absoluta; definir após saber o domínio final.
8. **Fontes**: ver a decisão em Tipografia.
9. **Sem JavaScript**: a página continua sendo renderizada pelo React, como antes. Sem JS, aparece apenas o fundo. Pré-renderização ou SSR são mudanças de arquitetura e ficaram fora deste escopo.

## Decisões de implementação

- **Floating do Instagram removido.** O Instagram continua na seção "Sobre"; o botão flutuante do WhatsApp foi mantido sem pulsação.
- **Vídeos no mobile como players inline**, em coluna única de até 300 px. O plano previa modal ou player ampliado; optei por inline por ser mais simples e acessível, conforme o próprio plano aceita como alternativa.
- **FAQ** com `hidden` e `aria-expanded`, sem `max-height`. A revelação é uma animação curta ao abrir.
- **Movimento**: revelações de 650 ms, fio de etapas desenhado uma vez, hero com entrada única. Sob `prefers-reduced-motion`, tudo vai ao estado final, sem deslocamento, desenho ou loop.
- **Dependências**: adicionei `@types/react` e `@types/react-dom` (19.x) como devDependencies. Sem eles, o `tsc` do script `lint` não checava os componentes React.
- **Pasta `dist/`** foi regenerada pelo build. Está no `.gitignore`.

## Como verificar

```bash
npm install
node node_modules/typescript/bin/tsc --noEmit
npx vite build
npx vite preview --port 4173
```

Resultados desta sessão: `tsc` sem erros; build de produção sem avisos; sem overflow horizontal em 320, 375, 768 e 1440 px; todas as imagens carregadas; FAQ abre por clique e por Enter; iniciar um vídeo pausa o outro; sob movimento reduzido, todo o conteúdo fica visível sem scroll.
