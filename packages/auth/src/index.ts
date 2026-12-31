// Senha, token de sessão e cookie. Adaptado de server/auth-security.mjs do ZapFlow
// (MIT, © 2026 Matheus Mongarde; ver THIRD_PARTY_NOTICES.md).
import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';

export const COOKIE = 'crm_sessao';
export const DURACAO_MS = 30 * 24 * 60 * 60 * 1000;

const CUSTO: ScryptOptions = { N: 16384, r: 8, p: 1 };
const derivar = (senha: string, sal: string, tamanho: number) =>
  new Promise<Buffer>((ok, falha) => scrypt(senha, sal, tamanho, CUSTO, (e, k) => (e ? falha(e) : ok(k))));

export const sha256 = (t: string) => createHash('sha256').update(t).digest('hex');
export const novoToken = () => randomBytes(32).toString('base64url');

export function iguais(a: string, b: string): boolean {
  // Compara hashes: mesmo tamanho sempre, sem revelar o tamanho do segredo.
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));
}

export async function criarHash(senha: string): Promise<string> {
  const sal = randomBytes(16).toString('hex');
  return `scrypt$${sal}$${(await derivar(senha, sal, 64)).toString('hex')}`;
}

export async function conferirSenha(senha: string, guardada: string): Promise<boolean> {
  const [tipo, sal, hex] = guardada.split('$');
  if (tipo !== 'scrypt' || !sal || !hex) return false;
  const esperado = Buffer.from(hex, 'hex');
  const atual = await derivar(senha, sal, esperado.length);
  return timingSafeEqual(esperado, atual);
}

export function senhaFraca(senha: string): string | null {
  if (senha.length < 10) return 'A senha precisa ter pelo menos 10 caracteres.';
  if (senha.length > 128) return 'A senha pode ter no máximo 128 caracteres.';
  if (!/\p{L}/u.test(senha) || !/\d/.test(senha)) return 'Use pelo menos uma letra e um número.';
  return null;
}
