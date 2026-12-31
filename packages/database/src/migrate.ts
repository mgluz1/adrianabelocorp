// Aplica, em ordem, os arquivos de ../migrations que ainda não rodaram.
// Use a conexão direta (sem "-pooler") em DATABASE_URL.
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { conectar, type Banco } from './index.ts';

const PASTA = new URL('../migrations/', import.meta.url);

export async function migrar(banco: Banco): Promise<string[]> {
  await banco.q('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  const feitas = new Set((await banco.q('SELECT name FROM schema_migrations')).map((l) => l.name));
  const novas = (await readdir(PASTA)).filter((n) => n.endsWith('.sql') && !feitas.has(n)).sort();
  for (const nome of novas) {
    const sql = await readFile(new URL(nome, PASTA), 'utf8');
    await banco.transacao(async (q) => {
      await q(sql);
      await q('INSERT INTO schema_migrations (name) VALUES ($1)', [nome]);
    });
  }
  return novas;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const banco = conectar(process.env.DATABASE_URL ?? '');
  const novas = await migrar(banco);
  console.log(novas.length ? `Aplicadas: ${novas.join(', ')}` : 'Banco já está atualizado.');
  await banco.fechar();
}
