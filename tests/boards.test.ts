import { describe, expect, it } from 'vitest';
import { BOARDS } from '../src/boards';

describe('integridade das pranchas', () => {
  it('existe a prancha inicial root', () => {
    expect(BOARDS.root).toBeDefined();
  });

  for (const [boardId, board] of Object.entries(BOARDS)) {
    describe(boardId, () => {
      it('tem IDs de célula únicos', () => {
        const ids = board.cells.map(c => c.id);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it('aponta só para pranchas que existem', () => {
        for (const c of board.cells) {
          if (c.board) expect(BOARDS, `${boardId}/${c.id} → ${c.board}`).toHaveProperty(c.board);
        }
      });

      it('toda célula tem algo visual (pic ou emoji) e rótulo', () => {
        for (const c of board.cells) {
          expect(c.label.trim(), `${boardId}/${c.id}`).not.toBe('');
          expect(c.pic !== undefined || !!c.emoji, `${boardId}/${c.id}`).toBe(true);
        }
      });
    });
  }

  it('toda prancha é alcançável a partir de root', () => {
    const seen = new Set<string>(['root']);
    const queue = ['root'];
    while (queue.length) {
      const id = queue.shift()!;
      for (const c of BOARDS[id]?.cells ?? []) {
        if (c.board && !seen.has(c.board)) { seen.add(c.board); queue.push(c.board); }
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(BOARDS).sort());
  });
});
