/**
 * settings.ts — Ajustes do usuário (lógica pura + persistência em localStorage).
 */

/** Tons de pele aceitos pela API do ARASAAC, com o rótulo do IBGE. */
export const SKIN_OPTIONS = [
  { value: 'white', label: 'Branca' },
  { value: 'black', label: 'Preta' },
  { value: 'mulatto', label: 'Parda' },
  { value: 'assian', label: 'Amarela' }, // grafia da própria API
  { value: 'aztec', label: 'Indígena' },
] as const;

/** Cores de cabelo aceitas pela API do ARASAAC. */
export const HAIR_OPTIONS = [
  { value: 'black', label: 'Preto' },
  { value: 'darkBrown', label: 'Castanho-escuro' },
  { value: 'brown', label: 'Castanho' },
  { value: 'blonde', label: 'Loiro' },
  { value: 'red', label: 'Ruivo' },
  { value: 'gray', label: 'Grisalho' },
  { value: 'darkGray', label: 'Cinza-escuro' },
] as const;

export type Skin = (typeof SKIN_OPTIONS)[number]['value'];
export type Hair = (typeof HAIR_OPTIONS)[number]['value'];

/** Colunas da prancha: 'auto' = 3 no celular, 5 no tablet (definido no CSS). */
export const COLS_OPTIONS = ['auto', 2, 3, 4, 5, 6] as const;
export type Cols = (typeof COLS_OPTIONS)[number];

export interface Settings {
  /** Falar cada palavra ao tocar. */
  speakOnTap: boolean;
  rate: number;
  pitch: number;
  /** Nome da voz escolhida; null = escolha automática (pt-BR do aparelho). */
  voiceName: string | null;
  cols: Cols;
  /** null = padrão do ARASAAC. */
  skin: Skin | null;
  hair: Hair | null;
  /** Ajustes protegidos: exige segurar o botão para abrir. */
  lock: boolean;
  /** Manter a tela ligada (Wake Lock). */
  keepAwake: boolean;
}

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  speakOnTap: true,
  rate: 1,
  pitch: 1,
  voiceName: null,
  cols: 'auto',
  skin: null,
  hair: null,
  lock: false,
  keepAwake: false,
};

export const RATE_RANGE = { min: 0.5, max: 1.5, step: 0.1 } as const;
export const PITCH_RANGE = { min: 0.5, max: 1.5, step: 0.1 } as const;

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/** Lê ajustes salvos; campos ausentes ou inválidos voltam ao padrão. */
export function parseSettings(raw: string | null): Settings {
  const s: Settings = { ...DEFAULT_SETTINGS };
  if (!raw) return s;
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return s;
    data = parsed as Record<string, unknown>;
  } catch {
    return s;
  }

  if (typeof data.speakOnTap === 'boolean') s.speakOnTap = data.speakOnTap;
  if (typeof data.rate === 'number' && Number.isFinite(data.rate)) s.rate = clamp(data.rate, RATE_RANGE.min, RATE_RANGE.max);
  if (typeof data.pitch === 'number' && Number.isFinite(data.pitch)) s.pitch = clamp(data.pitch, PITCH_RANGE.min, PITCH_RANGE.max);
  if (typeof data.voiceName === 'string' && data.voiceName) s.voiceName = data.voiceName;
  if ((COLS_OPTIONS as readonly unknown[]).includes(data.cols)) s.cols = data.cols as Cols;
  if (SKIN_OPTIONS.some(o => o.value === data.skin)) s.skin = data.skin as Skin;
  if (HAIR_OPTIONS.some(o => o.value === data.hair)) s.hair = data.hair as Hair;
  if (typeof data.lock === 'boolean') s.lock = data.lock;
  if (typeof data.keepAwake === 'boolean') s.keepAwake = data.keepAwake;
  return s;
}

/** URL do pictograma ARASAAC, com tom de pele e cabelo quando escolhidos. */
export function pictogramUrl(id: number, settings: Pick<Settings, 'skin' | 'hair'>): string {
  const params = new URLSearchParams({ plural: 'false', color: 'true', resolution: '500' });
  if (settings.skin) params.set('skin', settings.skin);
  if (settings.hair) params.set('hair', settings.hair);
  return `https://api.arasaac.org/api/pictograms/${id}?${params}`;
}
