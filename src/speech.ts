/**
 * speech.ts — Síntese de voz via Web Speech API.
 * Fallback para "voz silenciosa" quando o navegador não suporta TTS.
 */

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onstart?: () => void;
  onend?: () => void;
}

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' ? window.speechSynthesis : undefined;

let preferredVoice: SpeechSynthesisVoice | null = null;

/** Carrega vozes pt-BR (a lista pode carregar de forma assíncrona no Chrome). */
function loadVoices(): void {
  if (!synth) return;
  const voices = synth.getVoices();
  // Prioriza voz em pt-BR, depois qualquer pt
  preferredVoice =
    voices.find(v => v.lang === 'pt-BR') ||
    voices.find(v => v.lang?.startsWith('pt')) ||
    null;
}

if (synth) {
  loadVoices();
  synth.onvoiceschanged = loadVoices;
}

/** Fala um texto em português. Retorna false se não houver TTS. */
export function speak(text: string, opts: SpeakOptions = {}): boolean {
  if (!synth || !text) {
    opts.onend?.();
    return false;
  }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-BR';
  if (preferredVoice) u.voice = preferredVoice;
  u.rate = opts.rate ?? 1;
  u.pitch = opts.pitch ?? 1;
  if (opts.onstart) u.onstart = opts.onstart;
  if (opts.onend) {
    u.onend = opts.onend;
    u.onerror = opts.onend;
  }
  synth.speak(u);
  return true;
}

/** Interrompe a fala atual. */
export function stop(): void {
  synth?.cancel();
}

export const available = !!synth;
