// Cria a conta ou troca a senha de quem esqueceu:
//   USUARIO=adriana NOME="Adriana" SENHA="..." DATABASE_URL="..." node apps/api/src/conta.ts
import { fileURLToPath } from 'node:url';
import { criarHash, senhaFraca } from '@adriana/auth';
import { conectar, type Consulta } from '@adriana/database';
import { Usuario } from '@adriana/types/entradas';

export async function salvarConta(q: Consulta, d: { nome: string; usuario: string; senha: string }) {
  const r = Usuario.safeParse(d.usuario);
  if (!r.success) throw new Error(r.error.issues[0].message);
  const fraca = senhaFraca(d.senha);
  if (fraca) throw new Error(fraca);
  // Uma instrução só: a senha nova e a saída dos aparelhos acontecem juntas.
  await q(
    `WITH conta AS (
       INSERT INTO users (name, username, password_hash) VALUES ($1, $2, $3)
       ON CONFLICT (username) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash RETURNING id
     ) DELETE FROM sessions WHERE user_id IN (SELECT id FROM conta)`,
    [d.nome.trim() || r.data, r.data, await criarHash(d.senha)],
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { USUARIO = '', NOME = '', SENHA = '', DATABASE_URL = '' } = process.env;
  const banco = conectar(DATABASE_URL);
  try {
    await salvarConta(banco.q, { nome: NOME, usuario: USUARIO, senha: SENHA });
    console.log('Conta salva.');
  } catch (e) {
    console.error((e as Error).message);
    process.exitCode = 1;
  } finally {
    await banco.fechar();
  }
}
