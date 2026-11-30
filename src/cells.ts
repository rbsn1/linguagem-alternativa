/**
 * cells.ts — Regras puras sobre células.
 */
import type { Cell, Gender } from './types';

/** Aplica a concordância de gênero: troca rótulo e fala pela variante feminina quando houver. */
export function resolveCell(cell: Cell, gender: Gender): Cell {
  if (gender !== 'f' || !cell.fem) return cell;
  return {
    ...cell,
    label: cell.fem.label ?? cell.label,
    text: cell.fem.text ?? cell.text,
  };
}

/** Chave estável de uma célula para "ocultar palavras" (boardId null = faixa núcleo). */
export function cellKey(boardId: string | null, cellId: string): string {
  return `${boardId ?? 'nucleo'}/${cellId}`;
}
