import { Pool as NeonPool } from '@neondatabase/serverless';
import pg from 'pg';

export type Linha = Record<string, any>;
export type Consulta = <T extends Linha = Linha>(sql: string, params?: unknown[]) => Promise<T[]>;

export type Banco = {
  q: Consulta;
  /** Tudo dentro vale junto ou nada vale. */
  transacao: <T>(fn: (q: Consulta) => Promise<T>) => Promise<T>;
  fechar: () => Promise<void>;
};

/**
 * No Neon usa o driver serverless (WebSocket), indicado pela skill oficial para a Netlify.
 * Em qualquer outro Postgres (testes, máquina local) usa o `pg`. As duas APIs são iguais.
 */
export function conectar(url: string): Banco {
  if (!url) throw new Error('DATABASE_URL não configurada.');
  const noNeon = /\.neon\.tech$/.test(new URL(url).hostname);
  const pool = (noNeon ? new NeonPool({ connectionString: url, max: 3 }) : new pg.Pool({ connectionString: url, max: 5 })) as pg.Pool;
  // Conexão ociosa que o banco encerra não pode derrubar o processo.
  pool.on('error', () => {});

  const q: Consulta = async (sql, params) => (await pool.query(sql, params)).rows as any;
  return {
    q,
    async transacao(fn) {
      const c = await pool.connect();
      try {
        await c.query('BEGIN');
        const r = await fn(async (sql, params) => (await c.query(sql, params)).rows as any);
        await c.query('COMMIT');
        return r;
      } catch (e) {
        await c.query('ROLLBACK').catch(() => {});
        throw e;
      } finally {
        c.release();
      }
    },
    fechar: () => pool.end(),
  };
}
