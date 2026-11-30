import { describe, expect, it } from 'vitest';
import { MAX_EVENTS, appendEvent, buildReport, parseUsage, toCSV, type UsageEvent } from '../src/usage';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 10, 30, 12);

const events: UsageEvent[] = [
  { t: now - 1000, kind: 'palavra', text: 'eu quero', pos: 'verbo' },
  { t: now - 900, kind: 'palavra', text: 'água', pos: 'substantivo', guided: true },
  { t: now - 800, kind: 'frase', text: 'eu quero água', symbols: 2 },
  { t: now - 700, kind: 'palavra', text: 'eu quero', pos: 'verbo' },
  { t: now - 600, kind: 'palavra', text: 'mais', pos: 'descritivo' },
  { t: now - 500, kind: 'frase', text: 'eu quero mais', symbols: 2 },
  { t: now - 400, kind: 'frase', text: 'mais', symbols: 1 },
  { t: now - 300, kind: 'modelo', text: 'brincar', pos: 'verbo' },
  { t: now - 10 * DAY, kind: 'palavra', text: 'antiga', pos: 'substantivo' },
];

describe('buildReport', () => {
  it('conta palavras, diversidade, frases e dicas no período', () => {
    const r = buildReport(events, now, 7);
    expect(r.palavras).toBe(4);
    expect(r.palavrasDiferentes).toBe(3);
    expect(r.frasesFaladas).toBe(3);
    expect(r.simbolosPorFrase).toBe(1.7);
    expect(r.comDica).toBe(1);
    expect(r.modelos).toBe(1);
    expect(r.porClasse).toEqual({ verbo: 2, substantivo: 1, descritivo: 1 });
    expect(r.maisUsadas[0]).toEqual({ text: 'eu quero', count: 2 });
  });

  it('período maior inclui eventos antigos', () => {
    expect(buildReport(events, now, 30).palavras).toBe(5);
  });

  it('sem eventos não divide por zero', () => {
    expect(buildReport([], now, 7).simbolosPorFrase).toBe(0);
  });
});

describe('registro', () => {
  it('limita o tamanho descartando os mais antigos', () => {
    let list: UsageEvent[] = [];
    for (let i = 0; i < MAX_EVENTS + 5; i++) list = appendEvent(list, { t: i, kind: 'palavra', text: 'x' });
    expect(list).toHaveLength(MAX_EVENTS);
    expect(list[0]?.t).toBe(5);
  });

  it('descarta dados inválidos ao ler', () => {
    expect(parseUsage('lixo')).toEqual([]);
    expect(parseUsage('[{"t":1,"kind":"palavra","text":"a"},{"t":"x"},{"t":2,"kind":"outro","text":"b"}]'))
      .toEqual([{ t: 1, kind: 'palavra', text: 'a' }]);
  });

  it('gera CSV com ; e escapa aspas', () => {
    const csv = toCSV([{ t: 0, kind: 'frase', text: 'ele disse "oi"; tchau', symbols: 3 }]);
    expect(csv.split('\n')[0]).toBe('data_hora;tipo;texto;classe;simbolos;com_dica');
    expect(csv).toContain('"ele disse ""oi""; tchau"');
  });
});
