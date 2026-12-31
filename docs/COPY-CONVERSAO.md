> Documento da fase da landing page. Os caminhos `src/` citados ficam hoje em `apps/website/src/`; o cálculo está em `packages/simulator`.

# Auditoria comercial e evolução da copy

## Fundamentos aplicados
Referência de trabalho: PDF fornecido pelo responsável, *Low Ticket na Prática*, especialmente materiais 01, 04 e 06. O funil aqui é de venda consultiva, então o objetivo da página é abrir uma conversa qualificada e apresentar condições. A venda é concluída após análise e contratação.

| Bloco | Diagnóstico | Mudança |
| --- | --- | --- |
| Abertura | O benefício do boleto ficava implícito. | Título específico sobre parcelamento e mecanismo do plano programado. |
| Autoridade | Experiência e relatos apareciam separados. | Experiência perto do CTA, depoimentos e apresentação pessoal antes das objeções. |
| Mecanismo | A carência era apresentada como alternativa ao percentual pago. | Esclarece que os requisitos dependem do contrato e podem ser cumulativos. |
| Oferta | CTA genérico. | Solicitação de simulação personalizada e comparação das parcelas. |
| Objeções | Faltavam adesão, taxas, antecipação, cancelamento e itens do procedimento. | FAQ ampliada com as condições que a cliente deve confirmar. |
| Conversão | Links abriam o WhatsApp sem contexto. | Mensagem pronta conforme a etapa, sem disparo automático. |
| Simulador | Entrada não aparecia. | Entrada de referência nos dois valores conhecidos, confirmação nos demais, aviso no texto compartilhado. |

## Hipóteses para testar
- Público que conhece o problema: “Planeje sua cirurgia plástica em até 120x no boleto.”
- Público comparando soluções: “Compare entrada, parcelas e prazos para planejar sua cirurgia.”
- Público que conhece a Belocorp: “Receba uma simulação personalizada com a Adriana Belocorp.”

Manter continuidade entre anúncio e página, usando a primeira chamada para descoberta e ofertas específicas para quem já recebeu proposta. São hipóteses; o desempenho depende de teste real.

## Prioridades posteriores
1. Confirmar tabela de entrada, taxas, condições de carência e evidências dos números de experiência. Revisar depoimentos e permissões antes de publicar.
2. Registrar origem de cada conversa no CRM; medir visitas, cliques no simulador e no WhatsApp, conversas qualificadas, propostas e vendas por origem. Clique não é lead confirmado. Não enviar dados pessoais ou valores de cirurgia a plataformas de anúncios.
3. Após validar a tabela, criar uma proposta compartilhável em imagem/PDF, com identidade visual, entrada, valor total, condições e validade real.
4. Melhorar SEO com pré-renderização do conteúdo estático e implementar sitemap após definir domínio definitivo. Mantivemos o React/Vite.
5. Retirar os MP4 originais e o PNG grande da pasta pública de build após verificar as referências e manter originais em armazenamento apropriado; versões web e posters já são usados.
6. Confirmar política de privacidade, identificação e condições com a empresa antes de mídia paga. Evitar urgência artificial, aprovação garantida e promessas médicas.
