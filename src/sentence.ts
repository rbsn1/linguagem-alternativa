/**
 * sentence.ts — Regras puras da barra de frase (sem DOM, testáveis).
 */
import { concordar } from './gramatica';
import type { Cell, Token } from './types';

/** Limite prático de itens na frase; os mais antigos saem primeiro. */
export const MAX_TOKENS = 20;

export function cellToToken(cell: Cell): Token {
  const token: Token = {
    id: cell.id,
    text: cell.text || cell.label,
    label: cell.label,
    pic: cell.pic,
    emoji: cell.emoji,
    pos: cell.pos,
  };
  if (cell.verb) token.verb = cell.verb;
  // base para plural/feminino: só quando rótulo e fala são a mesma palavra
  if (!cell.verb && (cell.text ?? cell.label) === cell.label) token.base = cell.label;
  if (cell.pluralForm) token.pluralForm = cell.pluralForm;
  if (cell.fem?.label && cell.fem.label !== cell.label) token.femForm = cell.fem.label;
  return token;
}

/** Acrescenta a palavra; com `grammar`, aplica a concordância (eu + comer → como). */
export function addToken(sentence: readonly Token[], cell: Cell, grammar = false): Token[] {
  const token = cellToToken(cell);
  const next = [...sentence, grammar ? concordar(sentence, token) : token];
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
