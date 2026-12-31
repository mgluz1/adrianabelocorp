import { conectar } from '@adriana/database';
import { criarApp } from '../src/app.ts';
import { configDoAmbiente } from '../src/whatsapp.ts';

let app: ReturnType<typeof criarApp> | undefined;

export default (req: Request) => {
  app ??= criarApp({ banco: conectar(process.env.DATABASE_URL ?? ''), codigoInstalacao: process.env.CRM_SETUP_CODE, whatsapp: configDoAmbiente(process.env) });
  return app.fetch(req);
};

export const config = { path: '/api/*' };
