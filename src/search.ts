/**
 * search.ts — Busca de palavras com o caminho até elas (lógica pura, testável).
 *
 * O caminho é a sequência de categorias a tocar a partir da prancha inicial.
 * O app usa isso para guiar o usuário toque a toque (treina a memória motora),
 * em vez de pular direto para a palavra.
 */
import type { Boards, Cell } from './types';

/** Um passo do caminho: na prancha `boardId`, tocar a célula `cellId`. */
export interface PathStep {
  boardId: string;
  cellId: string;
}

export interface SearchResult {
  cell: Cell;
  /** Prancha onde a palavra está; `null` quando está na faixa núcleo. */
  boardId: string | null;
  /** Categorias a tocar desde `root` até chegar em `boardId` (vazio se já está em root ou no núcleo). */
  path: PathStep[];
  /** Títulos das pranchas do caminho, para exibir (ex.: ["Início", "Comida"]). */
  trail: string[];
}

/** Minúsculas, sem acentos e sem pontuação, para comparar "Água?" com "agua". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Menor caminho de categorias de `root` até cada prancha alcançável (busca em largura).
 * Pranchas inalcançáveis ficam de fora.
 */
export function boardPaths(boards: Boards, rootId = 'root'): Map<string, PathStep[]> {
  const paths = new Map<string, PathStep[]>([[rootId, []]]);
  const queue = [rootId];
  while (queue.length > 0) {
    const boardId = queue.shift() as string;
    const base = paths.get(boardId) ?? [];
    for (const cell of boards[boardId]?.cells ?? []) {
      if (cell.board && !paths.has(cell.board)) {
        paths.set(cell.board, [...base, { boardId, cellId: cell.id }]);
        queue.push(cell.board);
      }
    }
  }
  return paths;
}

/**
 * Busca palavras (não categorias) pelo rótulo e pelo texto falado.
 * Ordem: núcleo primeiro, depois rótulo que começa com a busca, depois o resto;
 * dentro de cada grupo, caminhos mais curtos primeiro.
 */
export function searchWords(
  query: string,
  boards: Boards,
  core: readonly Cell[] = [],
  limit = 30,
): SearchResult[] {
  const q = normalize(query);
  if (!q) return [];

  // compara com rótulo e fala, no masculino e no feminino (cansado/cansada)
  const matches = (cell: Cell): 0 | 1 | 2 => {
    const labels = [cell.label, cell.fem?.label].filter((x): x is string => !!x).map(normalize);
    const texts = [cell.text, cell.fem?.text].filter((x): x is string => !!x).map(normalize);
    if (labels.some(l => l.startsWith(q))) return 2;
    if (labels.some(l => l.includes(q)) || texts.some(t => t.includes(q))) return 1;
    return 0;
  };

  type Scored = SearchResult & { score: number };
  const found: Scored[] = [];

  for (const cell of core) {
    const m = matches(cell);
    if (m) found.push({ cell, boardId: null, path: [], trail: [], score: 10 + m });
  }

  const paths = boardPaths(boards);
  const seenText = new Set(found.map(f => normalize(f.cell.text ?? f.cell.label)));
  for (const [boardId, path] of paths) {
    for (const cell of boards[boardId]?.cells ?? []) {
      if (cell.board) continue;
      const m = matches(cell);
      if (!m) continue;
      // a mesma palavra em dois lugares: mostra só o caminho mais curto (paths vem em ordem de largura)
      const key = normalize(cell.text ?? cell.label);
      if (seenText.has(key)) continue;
      seenText.add(key);
      const trail = [...path.map(step => boards[step.boardId]?.title ?? step.boardId), boards[boardId]?.title ?? boardId];
      found.push({ cell, boardId, path, trail, score: m * 2 - path.length * 0.01 });
    }
  }

  return found
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score: _score, ...result }) => result);
}
