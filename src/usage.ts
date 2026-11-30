/**
 * usage.ts — Registro de uso para acompanhar a evolução na terapia (lógica pura).
 *
 * São dados de saúde (sensíveis pela LGPD): ficam só no aparelho, o registro
 * começa desligado, a exportação é sempre por ação explícita e dá para apagar tudo.
 */
import type { WordClass } from './types';

export type UsageKind =
  | 'palavra' // a pessoa tocou uma palavra (entrou na frase)
  | 'frase'   // a pessoa tocou em Falar
  | 'modelo'; // a fono/família tocou no modo modelagem

export interface UsageEvent {
  /** Momento (ms desde 1970). */
  t: number;
  kind: UsageKind;
  /** Texto falado (palavra ou frase inteira). */
  text: string;
  pos?: WordClass;
  /** Quantos símbolos a frase tinha (só em 'frase'). */
  symbols?: number;
  /** A palavra foi alcançada seguindo o caminho guiado (dica). */
  guided?: boolean;
}

/** Limite de eventos guardados; os mais antigos saem primeiro. */
export const MAX_EVENTS = 5000;

const KINDS: readonly UsageKind[] = ['palavra', 'frase', 'modelo'];

export function appendEvent(events: readonly UsageEvent[], event: UsageEvent): UsageEvent[] {
  const next = [...events, event];
  return next.length > MAX_EVENTS ? next.slice(next.length - MAX_EVENTS) : next;
}

/** Lê o registro salvo; eventos inválidos são descartados. */
export function parseUsage(raw: string | null): UsageEvent[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter((e): e is UsageEvent =>
      !!e && typeof e === 'object' &&
      typeof (e as UsageEvent).t === 'number' &&
      KINDS.includes((e as UsageEvent).kind) &&
      typeof (e as UsageEvent).text === 'string',
    );
  } catch {
    return [];
  }
}

export interface UsageReport {
  days: number;
  /** Palavras tocadas pela pessoa. */
  palavras: number;
  /** Palavras diferentes (diversidade de vocabulário). */
  palavrasDiferentes: number;
  /** Vezes que a pessoa tocou em Falar. */
  frasesFaladas: number;
  /** Média de símbolos por frase falada (uma casa decimal). */
  simbolosPorFrase: number;
  /** Palavras alcançadas com o caminho guiado. */
  comDica: number;
  /** Toques da fono/família no modo modelagem. */
  modelos: number;
  /** Palavras tocadas por classe gramatical. */
  porClasse: Partial<Record<WordClass, number>>;
  /** Palavras mais usadas. */
  maisUsadas: { text: string; count: number }[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function buildReport(events: readonly UsageEvent[], now: number, days: number): UsageReport {
  const since = now - days * DAY_MS;
  const recent = events.filter(e => e.t >= since && e.t <= now);
  const words = recent.filter(e => e.kind === 'palavra');
  const sentences = recent.filter(e => e.kind === 'frase');

  const counts = new Map<string, number>();
  const porClasse: Partial<Record<WordClass, number>> = {};
  for (const w of words) {
    counts.set(w.text, (counts.get(w.text) ?? 0) + 1);
    if (w.pos) porClasse[w.pos] = (porClasse[w.pos] ?? 0) + 1;
  }

  const totalSymbols = sentences.reduce((sum, s) => sum + (s.symbols ?? 0), 0);

  return {
    days,
    palavras: words.length,
    palavrasDiferentes: counts.size,
    frasesFaladas: sentences.length,
    simbolosPorFrase: sentences.length ? Math.round((totalSymbols / sentences.length) * 10) / 10 : 0,
    comDica: words.filter(w => w.guided).length,
    modelos: recent.filter(e => e.kind === 'modelo').length,
    porClasse,
    maisUsadas: [...counts]
      .map(([text, count]) => ({ text, count }))
      .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
      .slice(0, 10),
  };
}

/** CSV para a fono abrir em planilha (separador ";", padrão do Excel em português). */
export function toCSV(events: readonly UsageEvent[]): string {
  const esc = (v: string): string => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const lines = ['data_hora;tipo;texto;classe;simbolos;com_dica'];
  for (const e of events) {
    lines.push([
      new Date(e.t).toISOString(),
      e.kind,
      esc(e.text),
      e.pos ?? '',
      e.symbols?.toString() ?? '',
      e.guided ? 'sim' : '',
    ].join(';'));
  }
  return lines.join('\n') + '\n';
}
