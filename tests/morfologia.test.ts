import { describe, expect, it } from 'vitest';
import { conjugar, feminino, formasDoVerbo, gerundio, pessoaDoSujeito, plural, tempoDaMarca } from '../src/morfologia';

describe('conjugar: regulares', () => {
  it.each([
    ['comer', '1s', 'presente', 'como'], ['comer', '3s', 'presente', 'come'],
    ['comer', '1p', 'presente', 'comemos'], ['comer', '3p', 'presente', 'comem'],
    ['comer', '1s', 'passado', 'comi'], ['comer', '3s', 'passado', 'comeu'],
    ['beber', '3p', 'passado', 'beberam'],
    ['gostar', '1s', 'presente', 'gosto'], ['gostar', '3s', 'passado', 'gostou'],
    ['abrir', '1s', 'passado', 'abri'], ['abrir', '3s', 'passado', 'abriu'], ['abrir', '1p', 'presente', 'abrimos'],
    ['estudar', '1s', 'passado', 'estudei'],
  ] as const)('%s %s %s → %s', (v, p, t, esperado) => {
    expect(conjugar(v, p, t)).toBe(esperado);
  });
});

describe('conjugar: mudanças de grafia', () => {
  it('-car, -gar, -çar no passado da 1ª pessoa', () => {
    expect(conjugar('brincar', '1s', 'passado')).toBe('brinquei');
    expect(conjugar('brincar', '3s', 'passado')).toBe('brincou');
    expect(conjugar('pegar', '1s', 'passado')).toBe('peguei');
    expect(conjugar('chegar', '1s', 'passado')).toBe('cheguei');
    expect(conjugar('abraçar', '1s', 'passado')).toBe('abracei');
    expect(conjugar('abraçar', '1s', 'presente')).toBe('abraço');
  });

  it('-ear: passear', () => {
    expect(conjugar('passear', '1s', 'presente')).toBe('passeio');
    expect(conjugar('passear', '3s', 'presente')).toBe('passeia');
    expect(conjugar('passear', '1p', 'presente')).toBe('passeamos');
    expect(conjugar('passear', '1s', 'passado')).toBe('passeei');
  });

  it('-cer: conhecer → conheço', () => {
    expect(conjugar('conhecer', '1s', 'presente')).toBe('conheço');
    expect(conjugar('conhecer', '3s', 'presente')).toBe('conhece');
  });
});

describe('conjugar: irregulares', () => {
  it.each([
    ['ir', '1s', 'presente', 'vou'], ['ir', '1s', 'passado', 'fui'], ['ir', '3s', 'passado', 'foi'],
    ['ter', '1s', 'presente', 'tenho'], ['ter', '1s', 'passado', 'tive'],
    ['fazer', '1s', 'presente', 'faço'], ['fazer', '1s', 'passado', 'fiz'], ['fazer', '3s', 'passado', 'fez'],
    ['querer', '1s', 'passado', 'quis'], ['poder', '1s', 'presente', 'posso'],
    ['ver', '1s', 'presente', 'vejo'], ['ver', '1s', 'passado', 'vi'],
    ['dormir', '1s', 'presente', 'durmo'], ['dormir', '1s', 'passado', 'dormi'],
    ['ler', '1s', 'presente', 'leio'], ['ler', '1s', 'passado', 'li'],
    ['ouvir', '1s', 'presente', 'ouço'], ['pedir', '1s', 'presente', 'peço'],
    ['sair', '3s', 'passado', 'saiu'], ['dar', '1s', 'passado', 'dei'], ['estar', '1s', 'presente', 'estou'],
  ] as const)('%s %s %s → %s', (v, p, t, esperado) => {
    expect(conjugar(v, p, t)).toBe(esperado);
  });
});

describe('futuro, agora e locuções', () => {
  it('futuro com ir + infinitivo; "ir" usa o presente', () => {
    expect(conjugar('comer', '1s', 'futuro')).toBe('vou comer');
    expect(conjugar('comer', '3s', 'futuro')).toBe('vai comer');
    expect(conjugar('ir', '1s', 'futuro')).toBe('vou');
  });

  it('agora com estar + gerúndio', () => {
    expect(conjugar('comer', '1s', 'agora')).toBe('estou comendo');
    expect(conjugar('brincar', '3s', 'agora')).toBe('está brincando');
    expect(gerundio('ir')).toBe('indo');
    expect(gerundio('pôr')).toBe('pondo');
  });

  it('conjuga só o verbo da locução', () => {
    expect(conjugar('tomar banho', '1s', 'passado')).toBe('tomei banho');
    expect(conjugar('ver TV', '1s', 'agora')).toBe('estou vendo TV');
    expect(conjugar('ouvir música', '3s', 'presente')).toBe('ouve música');
  });

  it('formasDoVerbo não repete formas', () => {
    const ir = formasDoVerbo('ir', '1s').map(f => f.texto);
    expect(ir).toEqual(['vou', 'fui', 'estou indo', 'ir']);
    expect(formasDoVerbo('comer', '1s').map(f => f.texto)).toEqual(['como', 'comi', 'vou comer', 'estou comendo', 'comer']);
  });
});

describe('sujeito e marcas de tempo', () => {
  it('reconhece pronomes sujeito', () => {
    expect(pessoaDoSujeito('eu')).toBe('1s');
    expect(pessoaDoSujeito('Você')).toBe('3s');
    expect(pessoaDoSujeito('a gente')).toBe('3s');
    expect(pessoaDoSujeito('eles')).toBe('3p');
    expect(pessoaDoSujeito('água')).toBeNull();
  });

  it('reconhece marcas de passado e futuro', () => {
    expect(tempoDaMarca('ontem')).toBe('passado');
    expect(tempoDaMarca('amanhã')).toBe('futuro');
    expect(tempoDaMarca('agora')).toBeNull();
  });
});

describe('plural e feminino', () => {
  it.each([
    ['bola', 'bolas'], ['flor', 'flores'], ['luz', 'luzes'], ['animal', 'animais'], ['papel', 'papéis'],
    ['azul', 'azuis'], ['homem', 'homens'], ['feijão', 'feijões'], ['pão', 'pães'], ['mão', 'mãos'],
    ['irmão', 'irmãos'], ['avô', 'avôs'], ['lápis', 'lápis'], ['ônibus', 'ônibus'], ['café', 'cafés'], ['avó', 'avós'],
    ['chocolate quente', 'chocolates quentes'], ['dente', 'dentes'],
  ])('%s → %s', (s, p) => {
    expect(plural(s)).toBe(p);
  });

  it('feminino seguro só para -o e -ês', () => {
    expect(feminino('cansado')).toBe('cansada');
    expect(feminino('bonito')).toBe('bonita');
    expect(feminino('feliz')).toBeNull();
    expect(feminino('grande')).toBeNull();
  });
});

import { BOARDS, CORE } from '../src/boards';

describe('todos os verbos do app conjugam', () => {
  const verbos = [...CORE, ...Object.values(BOARDS).flatMap(b => b.cells)].filter(c => c.verb);

  it('há verbos marcados', () => {
    expect(verbos.length).toBeGreaterThan(40);
  });

  it.each(verbos.map(c => [c.verb as string]))('%s', verb => {
    const inf = verb.split(' ')[0] as string;
    expect(inf, 'infinitivo termina em -ar/-er/-ir/-or').toMatch(/(ar|er|ir|or)$/);
    expect(conjugar(verb, '1s', 'presente')).not.toBe(verb);
    expect(conjugar(verb, '1s', 'passado')).not.toBe(verb);
    expect(conjugar(verb, '1s', 'agora')).toMatch(/^estou \S+ndo/);
  });
});
