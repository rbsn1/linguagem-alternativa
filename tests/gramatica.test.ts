import { describe, expect, it } from 'vitest';
import { concordar, formasDoToken, sujeitoAntes, trocarForma } from '../src/gramatica';
import { addToken, sentenceText } from '../src/sentence';
import type { Cell, Token } from '../src/types';

const eu: Cell = { id: 'eu', label: 'eu', pos: 'pessoa' };
const voce: Cell = { id: 'voce', label: 'você', pos: 'pessoa' };
const mae: Cell = { id: 'mae', label: 'mamãe', pos: 'pessoa' };
const nao: Cell = { id: 'nao', label: 'não', pos: 'negacao' };
const ontem: Cell = { id: 'ontem', label: 'ontem', pos: 'tempo' };
const amanha: Cell = { id: 'amanha', label: 'amanhã', pos: 'tempo' };
const comer: Cell = { id: 'comer', label: 'comer', pos: 'verbo', verb: 'comer' };
const quero: Cell = { id: 'quero', label: 'quero', pos: 'verbo', verb: 'querer' };
const banho: Cell = { id: 'banho', label: 'tomar banho', pos: 'verbo', verb: 'tomar banho' };
const bola: Cell = { id: 'bola', label: 'bola', pos: 'substantivo' };
const pao: Cell = { id: 'pao', label: 'pão', pos: 'substantivo' };
const bonito: Cell = { id: 'bonito', label: 'bonito', pos: 'descritivo' };

const frase = (...cells: Cell[]): Token[] => cells.reduce<Token[]>((s, c) => addToken(s, c, true), []);

describe('concordância automática', () => {
  it('conjuga pelo sujeito', () => {
    expect(sentenceText(frase(eu, comer))).toBe('eu como');
    expect(sentenceText(frase(voce, comer))).toBe('você come');
    expect(sentenceText(frase(mae, comer))).toBe('mamãe come');
    expect(sentenceText(frase(voce, quero))).toBe('você quer');
  });

  it('"é" (ser) e os verbos núcleo do Início concordam com o sujeito', () => {
    const e: Cell = { id: 'e', label: 'é', pos: 'verbo', verb: 'ser' };
    const isso: Cell = { id: 'isso', label: 'isso', pos: 'pessoa' };
    const gostar: Cell = { id: 'gostar', label: 'gostar', pos: 'verbo', verb: 'gostar' };
    const poder: Cell = { id: 'poder', label: 'poder', pos: 'verbo', verb: 'poder' };
    expect(sentenceText(frase(e))).toBe('é');
    expect(sentenceText(frase(isso, e))).toBe('isso é');
    expect(sentenceText(frase(eu, e))).toBe('eu sou');
    expect(sentenceText(frase(eu, gostar))).toBe('eu gosto');
    expect(sentenceText(frase(voce, poder))).toBe('você pode');
    expect(sentenceText(frase(eu, nao, poder))).toBe('eu não posso');
  });

  it('pula o "não" para achar o sujeito', () => {
    expect(sentenceText(frase(eu, nao, comer))).toBe('eu não como');
  });

  it('palavras de tempo mudam o tempo', () => {
    expect(sentenceText(frase(ontem, eu, comer))).toBe('ontem eu comi');
    expect(sentenceText(frase(amanha, eu, banho))).toBe('amanhã eu vou tomar banho');
    expect(sentenceText(frase(ontem, comer))).toBe('ontem comi');
  });

  it('sem sujeito nem tempo, fica como no botão', () => {
    expect(sentenceText(frase(comer))).toBe('comer');
    expect(sentenceText(frase(quero, bola))).toBe('quero bola');
  });

  it('desligada, não mexe em nada', () => {
    const s = [eu, comer].reduce<Token[]>((acc, c) => addToken(acc, c, false), []);
    expect(sentenceText(s)).toBe('eu comer');
  });

  it('concordar ignora palavras que não são verbo', () => {
    const t: Token = { id: 'x', text: 'bola', label: 'bola' };
    expect(concordar(frase(eu), t)).toBe(t);
  });

  it('sujeitoAntes não atravessa outras palavras', () => {
    expect(sujeitoAntes(frase(eu, bola), 2)).toBeNull();
  });
});

describe('formas da palavra', () => {
  it('verbo: todas as formas para o sujeito da frase', () => {
    const s = frase(voce, comer);
    expect(formasDoToken(s, 1).map(f => f.texto)).toEqual(['come', 'comeu', 'vai comer', 'está comendo', 'comer']);
  });

  it('substantivo: singular e plural', () => {
    expect(formasDoToken(frase(bola), 0).map(f => f.texto)).toEqual(['bola', 'bolas']);
    expect(formasDoToken(frase(pao), 0).map(f => f.texto)).toEqual(['pão', 'pães']);
  });

  it('descrição: masculino, feminino e plurais', () => {
    expect(formasDoToken(frase(bonito), 0).map(f => f.texto)).toEqual(['bonito', 'bonita', 'bonitos', 'bonitas']);
  });

  it('trocarForma troca texto e rótulo só daquela palavra', () => {
    const s = trocarForma(frase(eu, comer), 1, 'comi');
    expect(sentenceText(s)).toBe('eu comi');
    expect(s[1]?.label).toBe('comi');
    expect(s[1]?.verb).toBe('comer');
  });

  it('frase pronta não tem formas', () => {
    const t: Cell = { id: 'f', label: 'estou com dor', text: 'estou com dor', pos: 'frase' };
    expect(formasDoToken(frase(t), 0)).toEqual([]);
  });
});
