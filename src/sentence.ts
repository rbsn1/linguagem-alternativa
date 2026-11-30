/**
 * sentence.ts — Regras puras da barra de frase (sem DOM, testáveis).
 */
import type { Cell, Token } from './types';

/** Limite prático de itens na frase; os mais antigos saem primeiro. */
export const MAX_TOKENS = 20;

export function cellToToken(cell: Cell): Token {
  return {
    id: cell.id,
    text: cell.text || cell.label,
    label: cell.label,
    pic: cell.pic,
    emoji: cell.emoji,
    pos: cell.pos,
  };
}

export function addToken(sentence: readonly Token[], cell: Cell): Token[] {
  const next = [...sentence, cellToToken(cell)];
  return next.length > MAX_TOKENS ? next.slice(next.length - MAX_TOKENS) : next;
}

export function removeToken(sentence: readonly Token[], index: number): Token[] {
  return sentence.filter((_, i) => i !== index);
}

export function sentenceText(sentence: readonly Token[]): string {
  return sentence.map(t => t.text).join(' ').trim();
}

/** Lê a frase salva; qualquer dado inválido vira frase vazia. */
export function parseStoredSentence(raw: string | null): Token[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (t): t is Token =>
        !!t && typeof t === 'object' &&
        typeof (t as Token).id === 'string' &&
        typeof (t as Token).text === 'string' &&
        typeof (t as Token).label === 'string',
    );
  } catch {
    return [];
  }
}
