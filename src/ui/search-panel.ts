/**
 * search-panel.ts — Janela de busca de palavras.
 * A escolha não pula direto para a palavra: o app guia o caminho (ver app.ts).
 */
import { searchWords, type SearchResult } from '../search';
import type { Boards, Cell } from '../types';
import { wireDialog } from './dialog';

export interface SearchPanelOptions {
  boards: Boards;
  core: readonly Cell[];
  picUrl: (id: number) => string;
  /** Aplica o gênero do usuário ao rótulo. */
  resolve: (cell: Cell) => Cell;
  /** Palavras ocultas pela fono não aparecem na busca. */
  isVisible: (result: SearchResult) => boolean;
  onPick: (result: SearchResult) => void;
}

export function setupSearchPanel(opts: SearchPanelOptions): { open(): void } {
  const dialog = document.getElementById('search-dialog') as HTMLDialogElement;
  const input = document.getElementById('search-input') as HTMLInputElement;
  const list = document.getElementById('search-results') as HTMLUListElement;
  wireDialog(dialog);

  function render(): void {
    const query = input.value;
    const results = searchWords(query, opts.boards, opts.core).filter(opts.isVisible);
    list.replaceChildren();

    if (query.trim() && results.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'search-empty';
      empty.textContent = `Nenhuma palavra encontrada para "${query.trim()}". Tente outra palavra.`;
      list.appendChild(empty);
      return;
    }

    for (const result of results) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.className = 'search-result';
      if (result.cell.pos) btn.dataset.pos = result.cell.pos;

      if (result.cell.pic) {
        const img = document.createElement('img');
        img.src = opts.picUrl(result.cell.pic);
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        btn.appendChild(img);
      }

      const text = document.createElement('span');
      text.className = 'search-result-text';
      const label = document.createElement('strong');
      label.textContent = opts.resolve(result.cell).label;
      const where = document.createElement('span');
      where.textContent = result.boardId === null
        ? 'Palavras principais (faixa de cima)'
        : result.trail.join(' › ');
      text.append(label, where);
      btn.appendChild(text);

      btn.addEventListener('click', () => {
        dialog.close();
        opts.onPick(result);
      });
      li.appendChild(btn);
      list.appendChild(li);
    }
  }

  input.addEventListener('input', render);

  return {
    open() {
      input.value = '';
      render();
      dialog.showModal();
      input.focus();
    },
  };
}
