/**
 * share.ts — Envia a frase para outro app (WhatsApp, SMS…) pelo compartilhamento do sistema.
 * Sem compartilhamento (desktop), copia a frase para colar na conversa.
 */

export type ShareResult = 'enviado' | 'copiado' | 'cancelado' | 'falhou';

export async function shareText(text: string): Promise<ShareResult> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return 'enviado';
    } catch (err) {
      // a pessoa fechou a janela de compartilhar: não é erro
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelado';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copiado';
  } catch {
    return 'falhou';
  }
}
