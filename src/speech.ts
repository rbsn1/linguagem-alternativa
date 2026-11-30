/**
 * speech.ts — Síntese de voz via Web Speech API.
 * Fallback para "voz silenciosa" quando o navegador não suporta TTS.
 */

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onstart?: () => void;
  onend?: () => void;
  /** Chamado quando a síntese falha de verdade (não quando é interrompida). */
  onerror?: (error: string) => void;
}

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' ? window.speechSynthesis : undefined;

const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

let preferredVoice: SpeechSynthesisVoice | null = null;
/** Voz escolhida nos ajustes (pelo nome); null = automática. */
let chosenVoiceName: string | null = null;

/** Normaliza "pt_BR" (Safari antigo) e "pt-br" para "pt-BR". */
const langOf = (v: SpeechSynthesisVoice): string => (v.lang || '').replace('_', '-').toLowerCase();

/**
 * Escolhe a voz em português. Prefere vozes instaladas no aparelho (localService):
 * funcionam offline e, no iOS, as remotas às vezes não falam.
 */
function loadVoices(): void {
  if (!synth) return;
  const voices = synth.getVoices();
  const chosen = chosenVoiceName ? voices.find(v => v.name === chosenVoiceName) : undefined;
  if (chosen) { preferredVoice = chosen; return; }
  const ptBR = voices.filter(v => langOf(v) === 'pt-br');
  const pt = voices.filter(v => langOf(v).startsWith('pt'));
  preferredVoice =
    ptBR.find(v => v.localService) || ptBR[0] ||
    pt.find(v => v.localService) || pt[0] ||
    null;
}

if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
}

/**
 * Safari (iOS) só libera a voz se a primeira fala for pedida dentro de um toque.
 * Fala um texto vazio e mudo no primeiro toque em qualquer lugar da tela.
 */
function installUnlock(): void {
  if (!synth || typeof document === 'undefined') return;
  const events = ['touchend', 'pointerup', 'keydown'] as const;
  const unlock = (): void => {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    synth.speak(u);
    events.forEach(ev => document.removeEventListener(ev, unlock, true));
  };
  events.forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
}
installUnlock();

/** Erros que só indicam que uma fala foi trocada por outra; não são falhas. */
const BENIGN_ERRORS = new Set(['interrupted', 'canceled']);

/** Último erro real de síntese, para diagnóstico. */
export let lastError: string | null = null;

/** Referência à fala atual: evita que o navegador a descarte antes de terminar. */
let current: SpeechSynthesisUtterance | null = null;

/**
 * Fala um texto em português. Retorna false se não houver TTS.
 *
 * - Safari: a fala precisa ser pedida de forma síncrona dentro do toque; nunca atrasar.
 * - Chrome no Android: `speak()` logo após `cancel()` pode ser descartado, então só lá
 *   esperamos um instante após cancelar; e a síntese pode ficar "pausada" depois que
 *   o app vai para segundo plano, por isso `resume()`.
 */
export function speak(text: string, opts: SpeakOptions = {}): boolean {
  if (!synth || !text) {
    opts.onend?.();
    return false;
  }
  const s = synth;
  const busy = s.speaking || s.pending;
  if (busy) s.cancel();
  if (s.paused) s.resume();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-BR';
  if (!preferredVoice) loadVoices(); // a lista pode ter chegado depois
  if (preferredVoice) u.voice = preferredVoice;
  u.rate = opts.rate ?? 1;
  u.pitch = opts.pitch ?? 1;
  if (opts.onstart) u.onstart = opts.onstart;
  u.onend = () => {
    if (current === u) current = null;
    opts.onend?.();
  };
  u.onerror = e => {
    if (current === u) current = null;
    if (!BENIGN_ERRORS.has(e.error)) {
      lastError = e.error;
      opts.onerror?.(e.error);
    }
    opts.onend?.();
  };
  current = u;

  if (busy && isAndroid) setTimeout(() => s.speak(u), 60);
  else s.speak(u);
  return true;
}

/** Vozes em português disponíveis no aparelho (pt-BR primeiro). */
export function portugueseVoices(): SpeechSynthesisVoice[] {
  if (!synth) return [];
  return synth.getVoices()
    .filter(v => langOf(v).startsWith('pt'))
    .sort((a, b) => Number(langOf(b) === 'pt-br') - Number(langOf(a) === 'pt-br') || a.name.localeCompare(b.name));
}

/** Escolhe a voz pelo nome (null volta para a automática). */
export function setVoice(name: string | null): void {
  chosenVoiceName = name;
  loadVoices();
}

/** Avisa quando a lista de vozes muda (ela chega de forma assíncrona em alguns navegadores). */
export function onVoicesChanged(cb: () => void): void {
  synth?.addEventListener?.('voiceschanged', cb);
}

/** Informações para diagnosticar problemas de voz no aparelho. */
export function diagnostics(): string {
  if (!synth) return 'sem speechSynthesis';
  const voices = synth.getVoices();
  const pt = voices.filter(v => langOf(v).startsWith('pt')).length;
  return `vozes: ${voices.length} (pt: ${pt}); voz escolhida: ${preferredVoice ? `${preferredVoice.name} [${preferredVoice.lang}${preferredVoice.localService ? ', local' : ''}]` : 'nenhuma'}`;
}

/** Interrompe a fala atual. */
export function stop(): void {
  synth?.cancel();
}

export const available = !!synth;
