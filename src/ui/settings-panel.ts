/**
 * settings-panel.ts — Janela de ajustes.
 * Cada mudança é aplicada e salva na hora (não há botão "salvar").
 */
import {
  COLS_OPTIONS, HAIR_OPTIONS, HINT_DELAY_OPTIONS, HINT_LEVEL_OPTIONS, PITCH_RANGE, RATE_RANGE,
  SKIN_OPTIONS, TAP_DEBOUNCE_OPTIONS,
  pictogramUrl, type Cols, type Hair, type HintDelay, type HintLevel, type Settings, type Skin, type TapDebounce,
} from '../settings';
import type { Gender, WordClass } from '../types';
import { buildReport, toCSV, type UsageEvent } from '../usage';
import * as Speech from '../speech';
import { wireDialog } from './dialog';
import type { ScreenControls } from './screen';

export interface SettingsPanelOptions {
  get: () => Settings;
  update: (patch: Partial<Settings>) => void;
  screen: ScreenControls;
  testVoice: () => void;
  /** Entra num modo da fono (fecha os ajustes). */
  startMode: (mode: 'modelagem' | 'ocultar') => void;
  getUsage: () => UsageEvent[];
  clearUsage: () => void;
}

const CLASS_LABELS: Record<WordClass, string> = {
  verbo: 'verbos', substantivo: 'substantivos', pessoa: 'pessoas e pronomes', descritivo: 'descrições',
  social: 'social', negacao: 'negação', pergunta: 'perguntas', tempo: 'tempo', frase: 'frases prontas',
  ligacao: 'palavras de ligação',
};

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
  const share = el<HTMLInputElement>('set-share');
  const keepAwakeNote = el<HTMLParagraphElement>('keep-awake-note');
  const fullscreen = el<HTMLButtonElement>('btn-fullscreen');
  const gender = el<HTMLSelectElement>('set-gender');
  const grammar = el<HTMLInputElement>('set-grammar');
  const hintLevel = el<HTMLSelectElement>('set-hint-level');
  const hintDelay = el<HTMLSelectElement>('set-hint-delay');
  const debounce = el<HTMLSelectElement>('set-debounce');
  const log = el<HTMLInputElement>('set-log');
  const usageArea = el<HTMLDivElement>('usage-area');
  const usageDays = el<HTMLSelectElement>('set-usage-days');
  const usageReport = el<HTMLDListElement>('usage-report');
  const usageTop = el<HTMLParagraphElement>('usage-top');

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
  fillSelect(gender, [{ value: 'm', label: 'Masculino (cansado)' }, { value: 'f', label: 'Feminino (cansada)' }]);
  fillSelect(hintLevel, HINT_LEVEL_OPTIONS.map(o => ({ ...o })));
  fillSelect(hintDelay, HINT_DELAY_OPTIONS.map(n => ({ value: String(n), label: n === 0 ? 'Sem espera' : `${n} segundos` })));
  fillSelect(debounce, TAP_DEBOUNCE_OPTIONS.map(n => ({ value: String(n), label: n === 0 ? 'Desligado' : `${(n / 1000).toString().replace('.', ',')} s` })));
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

  // ── Relatório de uso ──
  function renderUsage(): void {
    const r = buildReport(opts.getUsage(), Date.now(), Number(usageDays.value));
    const rows: [string, string][] = [
      ['Palavras tocadas', String(r.palavras)],
      ['Palavras diferentes', String(r.palavrasDiferentes)],
      ['Frases faladas', String(r.frasesFaladas)],
      ['Símbolos por frase (média)', r.simbolosPorFrase.toString().replace('.', ',')],
      ['Palavras achadas com dica', String(r.comDica)],
      ['Toques de modelagem', String(r.modelos)],
    ];
    usageReport.replaceChildren(...rows.flatMap(([k, v]) => {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      return [dt, dd];
    }));
    const classes = Object.entries(r.porClasse)
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => `${CLASS_LABELS[k as WordClass]} ${n}`);
    usageTop.textContent = r.palavras === 0
      ? 'Nenhuma palavra registrada neste período.'
      : `Mais usadas: ${r.maisUsadas.map(w => `${w.text} (${w.count})`).join(', ')}. Por classe: ${classes.join(', ')}.`;
  }

  // ── Estado → controles ──
  function sync(): void {
    const s = opts.get();
    gender.value = s.gender;
    grammar.checked = s.grammar;
    hintLevel.value = s.hintLevel;
    hintDelay.value = String(s.hintDelay);
    debounce.value = String(s.tapDebounceMs);
    log.checked = s.logUsage;
    usageArea.hidden = !s.logUsage && opts.getUsage().length === 0;
    if (!usageArea.hidden) renderUsage();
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
    share.checked = s.share;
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
  share.addEventListener('change', () => change({ share: share.checked }));
  fullscreen.addEventListener('click', () => opts.screen.toggleFullscreen());
  el<HTMLButtonElement>('btn-test-voice').addEventListener('click', () => opts.testVoice());
  gender.addEventListener('change', () => change({ gender: gender.value as Gender }));
  grammar.addEventListener('change', () => change({ grammar: grammar.checked }));
  hintLevel.addEventListener('change', () => change({ hintLevel: hintLevel.value as HintLevel }));
  hintDelay.addEventListener('change', () => change({ hintDelay: Number(hintDelay.value) as HintDelay }));
  debounce.addEventListener('change', () => change({ tapDebounceMs: Number(debounce.value) as TapDebounce }));
  log.addEventListener('change', () => change({ logUsage: log.checked }));
  usageDays.addEventListener('change', renderUsage);

  el<HTMLButtonElement>('btn-mode-model').addEventListener('click', () => { dialog.close(); opts.startMode('modelagem'); });
  el<HTMLButtonElement>('btn-mode-hide').addEventListener('click', () => { dialog.close(); opts.startMode('ocultar'); });

  el<HTMLButtonElement>('btn-usage-export').addEventListener('click', () => {
    const blob = new Blob(['\uFEFF' + toCSV(opts.getUsage())], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `prosinha-registro-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  el<HTMLButtonElement>('btn-usage-clear').addEventListener('click', () => {
    if (!confirm('Apagar todo o registro de uso deste aparelho? Não dá para desfazer.')) return;
    opts.clearUsage();
    sync();
  });

  return {
    open() {
      fillVoices();
      sync();
      dialog.showModal();
    },
  };
}
