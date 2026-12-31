import { useCallback, useEffect, useRef, useState } from 'react';

export class ErroApi extends Error {
  status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

export async function api<T = unknown>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api${caminho}`, {
      method: metodo,
      headers: corpo === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      // O registro precisa terminar mesmo se o WhatsApp abrir por cima.
      keepalive: metodo !== 'GET',
    });
  } catch {
    throw new ErroApi(0, 'Sem conexão. Verifique a internet e tente de novo.');
  }
  const dados = await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 401 && !caminho.startsWith('/auth/')) window.dispatchEvent(new Event('sessao-encerrada'));
    throw new ErroApi(r.status, dados?.erro ?? 'Não foi possível concluir. Tente de novo.');
  }
  return dados as T;
}

/** Busca ao abrir e quando o caminho muda. Resposta de um caminho antigo é descartada. */
export function useDados<T>(caminho: string) {
  const [estado, setEstado] = useState<{ caminho: string; dados?: T; erro?: string }>({ caminho });
  const vez = useRef(0);
  const recarregar = useCallback(async () => {
    const minha = ++vez.current;
    try {
      const dados = await api<T>('GET', caminho);
      if (minha === vez.current) setEstado({ caminho, dados });
    } catch (e) {
      // Se já havia dados na tela, eles ficam; só o aviso aparece.
      if (minha === vez.current) setEstado((a) => ({ caminho, dados: a.caminho === caminho ? a.dados : undefined, erro: (e as Error).message }));
    }
  }, [caminho]);
  useEffect(() => {
    void recarregar();
    return () => void vez.current++;
  }, [recarregar]);
  const mudar = useCallback((fn: (d: T) => T) => setEstado((a) => (a.dados ? { ...a, dados: fn(a.dados) } : a)), []);
  return { dados: estado.dados, erro: estado.erro, recarregar, mudar };
}

/* ─── Avisos rápidos ─── */
export type Aviso = { texto: string; erro: boolean };
export const avisar = (texto: string, erro = false) => window.dispatchEvent(new CustomEvent<Aviso>('aviso', { detail: { texto, erro } }));

/** Trava o botão enquanto grava e mostra o erro se falhar. Devolve true quando deu certo. */
export function useAcao(): [boolean, (fn: () => Promise<unknown>, sucesso?: string) => Promise<boolean>] {
  const [ocupado, setOcupado] = useState(false);
  const executar = useCallback(async (fn: () => Promise<unknown>, sucesso?: string) => {
    setOcupado(true);
    try {
      await fn();
      if (sucesso) avisar(sucesso);
      return true;
    } catch (e) {
      avisar((e as Error).message, true);
      return false;
    } finally {
      setOcupado(false);
    }
  }, []);
  return [ocupado, executar];
}
