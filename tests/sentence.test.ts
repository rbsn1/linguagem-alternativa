import { describe, expect, it } from 'vitest';
import { MAX_TOKENS, addToken, parseStoredSentence, removeToken, sentenceText } from '../src/sentence';
import type { Cell } from '../src/types';

const quero: Cell = { id: 'quero', label: 'quero', text: 'eu quero', pic: 20939 };
const agua: Cell = { id: 'agua', label: 'água' };

describe('frase', () => {
  it('usa text para falar e cai para label quando não há text', () => {
    const s = addToken(addToken([], quero), agua);
    expect(sentenceText(s)).toBe('eu quero água');
  });

  it('remove o token pelo índice sem alterar o array original', () => {
    const s = addToken(addToken([], quero), agua);
    const r = removeToken(s, 0);
    expect(r.map(t => t.id)).toEqual(['agua']);
    expect(s).toHaveLength(2);
  });

  it(`mantém no máximo ${MAX_TOKENS} tokens, descartando os mais antigos`, () => {
    let s = addToken([], { id: 'primeiro', label: 'primeiro' });
    for (let i = 0; i < MAX_TOKENS; i++) s = addToken(s, agua);
    expect(s).toHaveLength(MAX_TOKENS);
    expect(s[0]?.id).toBe('agua');
  });

  it('frase vazia gera texto vazio', () => {
    expect(sentenceText([])).toBe('');
  });
});

describe('parseStoredSentence', () => {
  it('ignora dados ausentes, corrompidos ou com formato errado', () => {
    expect(parseStoredSentence(null)).toEqual([]);
    expect(parseStoredSentence('{nao é json')).toEqual([]);
    expect(parseStoredSentence('{"a":1}')).toEqual([]);
    expect(parseStoredSentence('[{"id":1},null,{"id":"x","text":"x","label":"x"}]')).toEqual([
      { id: 'x', text: 'x', label: 'x' },
    ]);
  });
});
