// Servidor local. Serve a API e, se houver build, o site e o CRM nos mesmos endereços da Netlify.
// Em produção a API roda como função (../netlify/api.ts).
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { fileURLToPath } from 'node:url';
import { Hono } from 'hono';
import { conectar } from '@adriana/database';
import { criarApp } from './app.ts';
import { configDoAmbiente } from './whatsapp.ts';

const api = criarApp({ banco: conectar(process.env.DATABASE_URL ?? ''), codigoInstalacao: process.env.CRM_SETUP_CODE, whatsapp: configDoAmbiente(process.env) });
const root = fileURLToPath(new URL('../../../dist', import.meta.url));
const app = new Hono();
app.all('/api/*', (c) => api.fetch(c.req.raw));
app.get('/proposta/*', serveStatic({ root, path: '/crm/index.html' }));
app.get('*', serveStatic({ root }));
serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 8787) }, (i) => console.log(`http://localhost:${i.port}`));
