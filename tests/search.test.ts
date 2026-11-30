import { describe, expect, it } from 'vitest';
import { boardPaths, normalize, searchWords } from '../src/search';
import { BOARDS, CORE } from '../src/boards';
import type { Boards } from '../src/types';

const mini: Boards = {
  root: { title: 'Início', cells: [
    { id: 'oi', label: 'oi', pos: 'social' },
    { id: 'cat-comida', label: 'comida', board: 'comida' },
  ] },
  comida: { title: 'Comida', cells: [
    { id: 'cat-frutas', label: 'frutas', board: 'frutas' },
    { id: 'agua', label: 'água', pos: 'substantivo' },
  ] },
  frutas: { title: 'Frutas', cells: [
    { id: 'banana', label: 'banana', pos: 'substantivo' },
    { id: 'agua-coco', label: 'água de coco', pos: 'substantivo' },
  ] },
  solta: { title: 'Solta', cells: [{ id: 'x', label: 'agua solta', pos: 'substantivo' }] },
};

describe('normalize', () => {
  it('ignora acentos, caixa e pontuação', () => {
    expect(normalize('  Água? ')).toBe('agua');
    expect(normalize('Até logo!')).toBe('ate logo');
  });
});

describe('boardPaths', () => {
  it('calcula o caminho de categorias até cada prancha', () => {
    const p = boardPaths(mini);
    expect(p.get('root')).toEqual([]);
    expect(p.get('comida')).toEqual([{ boardId: 'root', cellId: 'cat-comida' }]);
    expect(p.get('frutas')).toEqual([
      { boardId: 'root', cellId: 'cat-comida' },
      { boardId: 'comida', cellId: 'cat-frutas' },
    ]);
  });

  it('ignora pranchas que não dá para alcançar', () => {
    expect(boardPaths(mini).has('solta')).toBe(false);
  });
});

describe('searchWords', () => {
  it('acha sem acento e devolve caminho e trilha', () => {
    const [first] = searchWords('agua', mini);
    expect(first?.cell.id).toBe('agua');
    expect(first?.boardId).toBe('comida');
    expect(first?.trail).toEqual(['Início', 'Comida']);
    expect(first?.path).toEqual([{ boardId: 'root', cellId: 'cat-comida' }]);
  });

  it('não devolve categorias nem pranchas inalcançáveis', () => {
    const ids = searchWords('a', mini).map(r => r.cell.id);
    expect(ids).not.toContain('cat-comida');
    expect(ids).not.toContain('x');
  });

  it('prioriza o núcleo e rótulos que começam com a busca', () => {
    const core = [{ id: 'agora', label: 'agora', pos: 'tempo' as const }];
    const ids = searchWords('ag', mini, core).map(r => r.cell.id);
    expect(ids[0]).toBe('agora');
    expect(ids.slice(1)).toEqual(['agua', 'agua-coco']);
  });

  it('busca vazia não devolve nada', () => {
    expect(searchWords('  ', mini)).toEqual([]);
  });

  it('acha palavras reais do app', () => {
    expect(searchWords('cafe', BOARDS, CORE)[0]?.trail).toEqual(['Início', 'Bebida']);
    const quero = searchWords('quero', BOARDS, CORE)[0];
    expect(quero?.boardId).toBeNull(); // está no núcleo
  });
});
