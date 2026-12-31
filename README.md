# Adriana Belocorp

Site público, simulador de planos programados e CRM da Adriana.

| Pasta | O que é | Endereço |
|---|---|---|
| `apps/website` | Landing page e simulador | `/` |
| `apps/crm` | Área privada da Adriana e página da proposta | `/crm` e `/proposta/<código>` |
| `apps/api` | API (Hono), publicada como função da Netlify | `/api` |
| `packages/ui` | Cores, fontes e componentes | |
| `packages/database` | Conexão e migrações do Neon PostgreSQL | |
| `packages/simulator` | Regra de cálculo, usada pelo site, CRM e API | |
| `packages/auth` | Senha e sessão | |
| `packages/types` | Tipos, listas e validação | |
| `docs` | Documentação | |

## Desenvolvimento

Requer Node 22.18+ e um PostgreSQL local. Copie `.env.example` para `.env` e preencha.

```bash
npm ci
node --env-file=.env packages/database/src/migrate.ts
npm run build
node --env-file=.env apps/api/src/dev.ts
```

O último comando abre site, CRM e API juntos em `http://localhost:8787`. Para editar telas com recarga automática, rode também `npm run dev` (site, porta 3000) ou `npm run dev:crm` (CRM, porta 3001).

```bash
npm run lint
TEST_DATABASE_URL=postgres://postgres@localhost:5432/postgres npm test
```

Os testes da API criam e apagam um banco próprio e se recusam a rodar no Neon. Sem `TEST_DATABASE_URL`, eles são pulados.

Veja [docs/CRM.md](docs/CRM.md) para o uso, a publicação e as regras do CRM, e [docs/COPY-CONVERSAO.md](docs/COPY-CONVERSAO.md) para a copy do site. Código de terceiros: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Simulador

São 11 prazos, de 12 a 120 parcelas. As taxas em `packages/simulator` foram inferidas de 22 valores reais (R$ 20 mil e R$ 25 mil) e precisam ser confirmadas com a tabela comercial vigente. As entradas de R$ 1.000 e R$ 1.200 valem só para esses dois créditos. Nos demais, a tela mostra "a confirmar". Não extrapolar.
