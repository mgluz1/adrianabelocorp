// Servidor local da API. Em produção ela roda como função da Netlify (../netlify/api.ts).
import { serve } from '@hono/node-server';
import { conectar } from '@adriana/database';
import { criarApp } from './app.ts';
import { configDoAmbiente } from './whatsapp.ts';

const app = criarApp({ banco: conectar(process.env.DATABASE_URL ?? ''), codigoInstalacao: process.env.CRM_SETUP_CODE, whatsapp: configDoAmbiente(process.env) });
serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 8787) }, (i) => console.log(`API em http://localhost:${i.port}/api`));
