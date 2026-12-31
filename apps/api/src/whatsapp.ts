// API oficial do WhatsApp (Meta Cloud API): envio, assinatura do webhook e leitura das mensagens.
// Adaptado de server/wa-numeros.mjs e server/whatsapp-dispatcher.mjs do ZapFlow
// (MIT, © 2026 Matheus Mongarde; ver THIRD_PARTY_NOTICES.md).
import { createHmac } from 'node:crypto';
import { iguais } from '@adriana/auth';

export type ConfigWhatsApp = { numeroId: string; token: string; segredo: string; verificacao: string };

export function configDoAmbiente(env: NodeJS.ProcessEnv): ConfigWhatsApp | null {
  const { WHATSAPP_PHONE_NUMBER_ID: numeroId, WHATSAPP_TOKEN: token, WHATSAPP_APP_SECRET: segredo, WHATSAPP_VERIFY_TOKEN: verificacao } = env;
  return numeroId && token && segredo && verificacao ? { numeroId, token, segredo, verificacao } : null;
}

export async function enviarTexto(cfg: ConfigWhatsApp, telefone: string, texto: string): Promise<{ waId: string } | { erro: string }> {
  try {
    const r = await fetch(`https://graph.facebook.com/v23.0/${encodeURIComponent(cfg.numeroId)}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to: telefone, type: 'text', text: { preview_url: true, body: texto } }),
      signal: AbortSignal.timeout(8000),
    });
    const corpo: any = await r.json().catch(() => ({}));
    const waId = corpo?.messages?.[0]?.id;
    if (r.ok && waId) return { waId };
    // 131047: passou de 24 h desde a última mensagem da cliente.
    if (corpo?.error?.code === 131047) return { erro: 'Faz mais de 24 horas que a cliente não escreve, e a Meta não permite mensagem livre. Use "Abrir no WhatsApp".' };
    return { erro: `O WhatsApp recusou o envio (${corpo?.error?.message ?? `erro ${r.status}`}).` };
  } catch {
    return { erro: 'O WhatsApp não respondeu. Confira na conversa antes de tentar de novo.' };
  }
}

export function assinaturaValida(cfg: ConfigWhatsApp, corpo: string, assinatura: string | undefined): boolean {
  return !!assinatura && iguais(assinatura, `sha256=${createHmac('sha256', cfg.segredo).update(corpo).digest('hex')}`);
}

export type Recebida = { telefone: string; nome: string; texto: string; waId: string; em: Date };
export type Situacao = { waId: string; situacao: 'enviado' | 'entregue' | 'lido' | 'falhou' };

const SITUACOES: Record<string, Situacao['situacao']> = { sent: 'enviado', delivered: 'entregue', read: 'lido', failed: 'falhou' };
const MIDIA: Record<string, string> = { image: 'Foto', audio: 'Áudio', video: 'Vídeo', document: 'Documento', sticker: 'Figurinha', location: 'Localização', contacts: 'Contato' };

export function lerWebhook(corpo: any, numeroId: string): { mensagens: Recebida[]; situacoes: Situacao[] } {
  const mensagens: Recebida[] = [];
  const situacoes: Situacao[] = [];
  for (const entrada of corpo?.entry ?? []) {
    for (const { value: v } of entrada?.changes ?? []) {
      if (v?.metadata?.phone_number_id !== numeroId) continue;
      for (const m of v.messages ?? []) {
        const texto = m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title ?? m[m.type]?.caption
          ?? (MIDIA[m.type] ? `[${MIDIA[m.type]}: abra no WhatsApp para ver]` : '');
        if (!m.from || !m.id || !texto) continue;
        const nome = v.contacts?.find((c: any) => c.wa_id === m.from)?.profile?.name ?? '';
        mensagens.push({ telefone: `+${m.from}`, nome: String(nome).slice(0, 120), texto: String(texto).slice(0, 4000), waId: m.id, em: new Date(Number(m.timestamp) * 1000 || Date.now()) });
      }
      for (const s of v.statuses ?? []) if (s.id && SITUACOES[s.status]) situacoes.push({ waId: s.id, situacao: SITUACOES[s.status] });
    }
  }
  return { mensagens, situacoes };
}
