> Documento da fase da landing page. Os caminhos `src/` citados ficam hoje em `apps/website/src/`; o cálculo está em `packages/simulator`.

# PLAN: landing da Adriana Belocorp

- Modo: site oficial, já no ar.
- Decisão do Miguel (31/12/2026): as três direções abaixo foram recusadas. Manter a identidade atual e melhorar só hero, footer, botões e animações.
- Feito no branch de trabalho: hero com mini simulação, footer em colunas, botões novos e movimento por seção, com CSS e IntersectionObserver (sem biblioteca).
- A copy em uso é a do PR 2 (ver COPY-CONVERSAO.md). A copy proposta neste arquivo não foi aplicada.
- Não publicado.

## Conceito
- Ideia central: o plano dá data à cirurgia.
- Vilão (até 3 palavras): o "um dia".
- Mecanismo: Plano Programado. Metade das parcelas pagas + carência cumprida = cirurgia liberada.
- Origem: legenda do vídeo da Adriana, "Ela deu data ao sonho dela hoje!".

## Direções
| | A Cetim | B Calendário | C Letreiro (recomendada) |
|---|---|---|---|
| Momento de assinatura | O tecido se abre conforme o plano é pago | O mês 18 cresce e toma a tela | O letreiro acende com o mês da liberação |
| Tipografia | Fraunces | Bricolage Grotesque | Yeseva One + Figtree |
| Cor | cetim magenta e lilás | branco, azul, magenta e lilás do logo | vinho da parede e branco retroiluminado |
| Ideia | 3 | 4 | 5 |
| Assinatura | 4 | 4 | 5 |
| Fidelidade à marca | 3 | 4 | 5 |
| Tipografia e composição | 4 | 3 | 4 |
| Movimento | 4 | 4 | 4 |
| Acabamento | 3 | 4 | 4 |
| Performance | não medida | não medida | não medida |

Notas dadas por quem construiu, a partir de capturas em 1440 e 390 (C também em 1280, 768 e 360).
Performance será medida com Lighthouse na fase 6. A direção A é a mais pesada (WebGL).

## Copy nova (ordem do PDF: lead, tese, build-up, oferta, prova, quem fala, dúvidas, fechamento)

**1. Lead**
"Um dia" não é data. [Mês] de [ano] é.
Cirurgia plástica em 12 a 120 boletos. Escolha o prazo e veja a partir de quando a sua pode ser liberada.
Botão: Conversar com a Adriana

**2. Tese**
Não é falta de vontade. É falta de data.
Você já pesquisou o médico, já salvou foto, já fez a conta. E deixou para quando sobrar dinheiro. Quem espera sobrar espera sem prazo. O Plano Programado troca essa espera por um mês no calendário.

**3. Como funciona**
Metade paga, cirurgia liberada. O resto você paga depois.
1. Escolha o valor e o prazo. De R$ 2 mil a R$ 100 mil, em 12 a 120 boletos.
2. Pague até a metade. Dá para antecipar parcelas e encurtar a espera, respeitando a carência mínima do prazo.
3. Escolha o médico e a clínica. A Belocorp não é clínica nem hospital: quem avalia e opera você é o seu médico.
4. Faça a cirurgia e siga pagando as parcelas que faltam.

**4. Oferta**
Veja a parcela antes de falar com alguém.
Coloque o valor da cirurgia e compare os 11 prazos. Não pede nome nem telefone.
Botão: Simular as parcelas

**5. O que muda em relação a outros caminhos**
- Cartão: o plano é no boleto e não usa o seu limite.
- Consórcio: não tem lance nem sorteio.
- Guardar sozinha: você começa sabendo a partir de qual mês pode operar.

**6. Prova**
"Meninas que tem dúvidas se a belocorp é confiável!!! Eu operei com eles." (Anna Paula)
Depoimento da Janaina e os três vídeos, sem mudar as palavras delas.

**7. Quem fala**
Prazer, Adriana.
Trabalho com vendas há 12 anos, 9 deles na Belocorp, e já atendi mais de 4.000 mulheres. Você fala comigo no WhatsApp, eu leio as regras do contrato com você e respondo o que ficar em dúvida antes de você assinar.
[CONFIRMAR: uma história real e curta de uma cliente, com autorização]

**8. Dúvidas**
- Quando posso operar? Depois de pagar metade das parcelas e cumprir a carência do seu prazo. Em 36x, pela regra geral, são 18 meses sem antecipar ou a partir de 10 meses antecipando até a metade. Há variações; a Adriana confirma as do seu caso.
- Posso escolher o médico? Sim, você escolhe o médico e a clínica.
- É consórcio? Não. Não tem lance nem sorteio.
- Quanto custa a mais do que pagar à vista? Existe uma taxa administrativa, e ela aumenta com o prazo. A simulação mostra a soma das parcelas de cada opção.
- E se eu desistir no meio? [CONFIRMAR: regra de cancelamento e devolução do contrato]
- Meu nome está negativado. Posso contratar? [CONFIRMAR: regra atual e quando há consulta]

**9. Fechamento**
Qual mês você quer ver aceso?
Escolha o prazo, veja a parcela e tire as suas dúvidas com a Adriana.
Botão: Conversar com a Adriana

## Do PDF, o que ficou de fora
- Bônus, garantia de devolução e escassez: não há nada real para sustentar.
- "Promessa impossível de recusar", preço riscado e reembolso como sinal de boa copy: não servem para cirurgia e contrato longo.
- Resultado estético e antes/depois: não usados.

## Carência por prazo
Fonte: belocorp.com.br, lida em 31/12/2026. O site avisa que existem variações.
Meses no tempo normal / menor tempo com metade paga:
12x 6/4, 18x 9/6, 24x 12/7, 36x 18/10, 48x 24/12, 60x 30/12, 72x 36/12, 84x 42/15, 96x 48/15, 108x 54/18, 120x 60/18.

## [CONFIRMAR] com a Adriana
1. A tabela de carência acima vale para os planos que ela vende.
2. Regra de cancelamento e devolução.
3. Regra para nome negativado e momento da consulta.
4. Escolha livre de médico e clínica (o site atual dela fala em "rede disponível").
5. Taxas do simulador contra a tabela oficial.
6. Números: 12 anos, 9 anos, 4.000+.
7. Autorização dos vídeos e depoimentos, em especial o gravado no hospital.

## Skills e referências
- Lidas: site-premium-animado, frontend-design, design-taste-frontend (só o guia, sem os scripts), animation-vocabulary (consulta).
- Não usadas ainda: review-animations, web-design-guidelines, impeccable, agent-browser (foi usado Playwright).
- Vista: directoryyy.com (só a abertura). belocorp.com.br lido em texto. 60fps.design aberto, captura não analisada.
- Meta de 4 a 8 referências não cumprida; completar na fase 3.

## Limite atual
Só existe uma foto da Adriana, em 640x640. Em tela grande ela fica suave. Uma foto nova, em alta e com fundo liso, é o que mais elevaria o resultado.
