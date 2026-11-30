import { describe, expect, it } from 'vitest';
import { cellKey, resolveCell } from '../src/cells';
import { BOARDS, CORE } from '../src/boards';
import { searchWords } from '../src/search';

describe('resolveCell (gênero)', () => {
  const cansado = BOARDS.sentimentos?.cells.find(c => c.id === 'cansado');

  it('usa a forma feminina quando a pessoa fala de si no feminino', () => {
    expect(resolveCell(cansado!, 'f')).toMatchObject({ label: 'cansada', text: 'cansada' });
    expect(resolveCell(cansado!, 'm')).toMatchObject({ label: 'cansado', text: 'cansado' });
  });

  it('células sem variante ficam iguais', () => {
    const feliz = BOARDS.sentimentos?.cells.find(c => c.id === 'feliz');
    expect(resolveCell(feliz!, 'f')).toBe(feliz);
  });

  it('a busca acha pela forma feminina', () => {
    expect(searchWords('obrigada', BOARDS, CORE)[0]?.cell.id).toBe('obrigado');
  });
});

describe('cellKey', () => {
  it('distingue núcleo e pranchas', () => {
    expect(cellKey(null, 'eu')).toBe('nucleo/eu');
    expect(cellKey('comida', 'pao')).toBe('comida/pao');
  });
});
