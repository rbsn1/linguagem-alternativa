/**
 * settings-panel.ts — Janela de ajustes.
 * Cada mudança é aplicada e salva na hora (não há botão "salvar").
 */
import {
  COLS_OPTIONS, HAIR_OPTIONS, PITCH_RANGE, RATE_RANGE, SKIN_OPTIONS,
  pictogramUrl, type Cols, type Hair, type Settings, type Skin,
} from '../settings';
import * as Speech from '../speech';
import { wireDialog } from './dialog';
import type { ScreenControls } from './screen';

export interface SettingsPanelOptions {
  get: () => Settings;
  update: (patch: Partial<Settings>) => void;
  screen: ScreenControls;
  testVoice: () => void;
}

/** Pictograma de exemplo com pessoas, para pré-visualizar pele e cabelo. */
const PREVIEW_PIC = 2392;

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function fillSelect(select: HTMLSelectElement, options: { value: string; label: string }[]): void {
  select.replaceChildren(...options.map(o => new Option(o.label, o.value)));
}

const fmt = (n: number): string => `${n.toFixed(1).replace('.', ',')}×`;

export function setupSettingsPanel(opts: SettingsPanelOptions): { open(): void } {
  const dialog = el<HTMLDialogElement>('settings-dialog');
  wireDialog(dialog);

  const speakOnTap = el<HTMLInputElement>('set-speak-on-tap');
  const voice = el<HTMLSelectElement>('set-voice');
  const rate = el<HTMLInputElement>('set-rate');
  const pitch = el<HTMLInputElement>('set-pitch');
  const outRate = el<HTMLOutputElement>('out-rate');
  const outPitch = el<HTMLOutputElement>('out-pitch');
  const cols = el<HTMLSelectElement>('set-cols');
  const skin = el<HTMLSelectElement>('set-skin');
  const hair = el<HTMLSelectElement>('set-hair');
  const preview = el<HTMLImageElement>('picto-preview');
  const lock = el<HTMLInputElement>('set-lock');
  const keepAwake = el<HTMLInputElement>('set-keep-awake');
  const keepAwakeNote = el<HTMLParagraphElement>('keep-awake-note');
  const fullscreen = el<HTMLButtonElement>('btn-fullscreen');

  // ── Opções fixas ──
  for (const [input, range] of [[rate, RATE_RANGE], [pitch, PITCH_RANGE]] as const) {
    input.min = String(range.min);
    input.max = String(range.max);
    input.step = String(range.step);
  }
  fillSelect(cols, COLS_OPTIONS.map(c => ({
    value: String(c),
    label: c === 'auto' ? 'Automático' : `${c} colunas`,
  })));
  fillSelect(skin, [{ value: '', label: 'Padrão' }, ...SKIN_OPTIONS]);
  fillSelect(hair, [{ value: '', label: 'Padrão' }, ...HAIR_OPTIONS]);

  function fillVoices(): void {
    const voices = Speech.portugueseVoices();
    const options = [{ value: '', label: 'Automática (português do aparelho)' }];
    for (const v of voices) options.push({ value: v.name, label: `${v.name} (${v.lang})` });
    fillSelect(voice, options);
    voice.value = opts.get().voiceName ?? '';
    if (voices.length === 0) {
      voice.add(new Option('Nenhuma voz em português encontrada', '__none', false, false));
      voice.lastElementChild?.setAttribute('disabled', '');
    }
  }
  Speech.onVoicesChanged(fillVoices);

  if (!opts.screen.wakeLockSupported) {
    keepAwake.disabled = true;
    keepAwakeNote.hidden = false;
    keepAwakeNote.textContent = 'Não disponível aqui. Funciona com o app instalado ou aberto por HTTPS.';
  }
  fullscreen.hidden = !opts.screen.fullscreenSupported;

  // ── Estado → controles ──
  function sync(): void {
    const s = opts.get();
    speakOnTap.checked = s.speakOnTap;
    rate.value = String(s.rate);
    pitch.value = String(s.pitch);
    outRate.value = fmt(s.rate);
    outPitch.value = fmt(s.pitch);
    cols.value = String(s.cols);
    skin.value = s.skin ?? '';
    hair.value = s.hair ?? '';
    preview.src = pictogramUrl(PREVIEW_PIC, s);
    lock.checked = s.lock;
    keepAwake.checked = s.keepAwake;
  }

  // ── Controles → estado ──
  const change = (patch: Partial<Settings>): void => { opts.update(patch); sync(); };
  speakOnTap.addEventListener('change', () => change({ speakOnTap: speakOnTap.checked }));
  voice.addEventListener('change', () => change({ voiceName: voice.value || null }));
  rate.addEventListener('input', () => change({ rate: Number(rate.value) }));
  pitch.addEventListener('input', () => change({ pitch: Number(pitch.value) }));
  cols.addEventListener('change', () => change({ cols: (cols.value === 'auto' ? 'auto' : Number(cols.value)) as Cols }));
  skin.addEventListener('change', () => change({ skin: (skin.value || null) as Skin | null }));
  hair.addEventListener('change', () => change({ hair: (hair.value || null) as Hair | null }));
  lock.addEventListener('change', () => change({ lock: lock.checked }));
  keepAwake.addEventListener('change', () => change({ keepAwake: keepAwake.checked }));
  fullscreen.addEventListener('click', () => opts.screen.toggleFullscreen());
  el<HTMLButtonElement>('btn-test-voice').addEventListener('click', () => opts.testVoice());

  return {
    open() {
      fillVoices();
      sync();
      dialog.showModal();
    },
  };
}
