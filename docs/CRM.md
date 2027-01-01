# CRM

## Como funciona

1. **Chegada.** O formulário do simulador cria a cliente em "Novo lead", com o valor e o prazo simulados. Também dá para cadastrar à mão.
2. **Conversa.** As mensagens prontas abrem no WhatsApp da Adriana. O histórico registra que a conversa foi aberta, não que a mensagem foi enviada.
3. **Proposta.** Nasce como rascunho. "Liberar e enviar" ativa o link e impede novas edições. O CRM mostra quando a cliente abriu.
4. **Contrato.** Registrar o contrato fecha a venda e cria as comissões. O CRM guarda os dados do contrato; não gera o documento nem recolhe assinatura.
5. **Recuperar.** Reúne quem ficou sem contato (7 dias, ajustável) e sem lembrete futuro. Pessoas perdidas voltam após 30 dias.

## Regras

- As parcelas vêm sempre de `packages/simulator`, calculadas na API. A proposta guarda as parcelas do dia.
- O simulador e a proposta só aceitam valores de 5 em 5 mil, de R$ 5 mil a R$ 100 mil. O cadastro e o contrato aceitam outros valores.
- A entrada nunca é calculada. Vazia, aparece como "a confirmar".
- O percentual de comissão começa vazio e é informado pela Adriana. Fica gravado em cada contrato.
- Fechar exige contrato; perder exige motivo.
- Cancelar o contrato cancela só as comissões em aberto.
- Um telefone é uma cliente, com ou sem 55 e com ou sem o 9.

## Publicação (Netlify)

Variáveis do site, marcadas como secretas:

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Conexão do Neon com `-pooler` no endereço |
| `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN` | Opcionais. Ligam a API oficial da Meta |

## Entrada

A Adriana entra em `/crm` com usuário e senha. Não há cadastro pela internet: a conta é criada por comando, que também troca a senha esquecida e desconecta os aparelhos.

```bash
USUARIO=adriana NOME="Adriana" SENHA="senha-nova-aqui" DATABASE_URL="..." node apps/api/src/conta.ts
```

A senha precisa de 10 caracteres ou mais, com letra e número. Ela pode trocar a própria senha em Ajustes.

## Banco (Neon)

Migrações ficam em `packages/database/migrations` e rodam em ordem, uma vez cada. Nunca edite uma que já foi aplicada; crie a próxima. Teste em um branch do Neon antes de `production` e use a conexão direta, sem `-pooler`.

`neon.ts` declara os serviços do projeto: só Postgres.

## WhatsApp oficial

Exige conta no WhatsApp Business da Meta. Configure o webhook em `https://<site>/api/whatsapp/webhook`, com o mesmo `WHATSAPP_VERIFY_TOKEN`, e assine o campo `messages`. Com isso, as respostas entram no histórico e quem escreve pela primeira vez vira lead. Fora das 24 horas após a última mensagem da cliente, a Meta só aceita modelos aprovados, que o CRM ainda não envia; use o link.

O CRM não usa conexão por QR Code. Ela não é oficial e pode levar ao bloqueio do número.

## Privacidade

- O procedimento de interesse é dado de saúde (LGPD). O site não pergunta; no CRM, é opcional.
- O formulário do site guarda a data do consentimento. Falta publicar uma política de privacidade.
- A exclusão do cadastro apaga o histórico. Quem tem contrato não pode ser excluída pela tela.
- A página da proposta mostra só o primeiro nome e tem endereço impossível de adivinhar, mas quem recebe o link consegue abrir.
