import { describe, expect, it } from 'vitest';
import { BOARDS, CORE } from '../src/boards';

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

      it('toda palavra tem classe gramatical (cor) e categoria não tem', () => {
        for (const c of board.cells) {
          if (c.board) expect(c.pos, `${boardId}/${c.id}`).toBeUndefined();
          else expect(c.pos, `${boardId}/${c.id}`).toBeDefined();
        }
      });

      it('variante feminina só em palavras e sempre diferente da masculina', () => {
        for (const c of board.cells) {
          if (!c.fem) continue;
          expect(c.board, `${boardId}/${c.id}`).toBeUndefined();
          expect(c.fem.label ?? c.fem.text, `${boardId}/${c.id}`).toBeDefined();
          expect(c.fem.label === c.label && c.fem.text === c.text, `${boardId}/${c.id}`).toBe(false);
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

  describe('faixa núcleo', () => {
    it('tem de 4 a 6 palavras, todas com classe e pictograma, IDs únicos', () => {
      expect(CORE.length).toBeGreaterThanOrEqual(4);
      expect(CORE.length).toBeLessThanOrEqual(6);
      expect(new Set(CORE.map(c => c.id)).size).toBe(CORE.length);
      for (const c of CORE) {
        expect(c.board, c.id).toBeUndefined();
        expect(c.pos, c.id).toBeDefined();
        expect(c.pic, c.id).toBeDefined();
      }
    });

    it('não repete palavras do núcleo na prancha inicial', () => {
      const coreText = new Set(CORE.map(c => c.text ?? c.label));
      for (const c of BOARDS.root?.cells ?? []) {
        expect(coreText.has(c.text ?? c.label), c.id).toBe(false);
      }
    });
  });
});

