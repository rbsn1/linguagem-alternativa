/**
 * gramatica.ts — Concordância na frase e "formas da palavra" (lógica pura).
 *
 * - Ao entrar um verbo, olha a palavra anterior: "eu" + comer → "como",
 *   "você" + comer → "come", "mamãe" + comer → "come".
 * - Palavras de tempo antes do verbo mudam o tempo: "ontem" → passado, "amanhã" → futuro.
 * - Tocar numa palavra da frase oferece as outras formas (tempos, plural, feminino).
 */
import { conjugar, feminino, formasDoVerbo, pessoaDoSujeito, plural, tempoDaMarca, type Pessoa, type Tempo } from './morfologia';
import type { Token } from './types';

/** Pessoa do sujeito logo antes da posição `index` (pula "não"); null se não houver sujeito. */
export function sujeitoAntes(sentence: readonly Token[], index: number): Pessoa | null {
  for (let i = index - 1; i >= 0; i--) {
    const t = sentence[i];
    if (!t) break;
    if (t.pos === 'negacao') continue; // "eu não quero"
    const p = pessoaDoSujeito(t.text);
    if (p) return p;
    if (t.pos === 'pessoa') return '3s'; // "mamãe quer", "isso é"
    return null;
  }
  return null;
}

/** Tempo indicado por uma palavra de tempo em qualquer ponto antes de `index`. */
export function tempoAntes(sentence: readonly Token[], index: number): Tempo | null {
  for (let i = index - 1; i >= 0; i--) {
    const t = sentence[i];
    const tempo = t ? tempoDaMarca(t.text) : null;
    if (tempo) return tempo;
  }
  return null;
}

/**
 * Aplica a concordância ao token novo (última posição da frase).
 * Sem sujeito nem marca de tempo, o verbo fica como está no botão.
 */
export function concordar(sentence: readonly Token[], token: Token): Token {
  if (!token.verb) return token;
  const index = sentence.length;
  const pessoa = sujeitoAntes(sentence, index);
  const tempo = tempoAntes(sentence, index);
  if (!pessoa && !tempo) return token;
  const texto = conjugar(token.verb, pessoa ?? '1s', tempo ?? 'presente');
  return { ...token, text: texto, label: texto };
}

export interface Forma {
  texto: string;
  /** Explicação curta para a pessoa/família ("já passou", "mais de um"). */
  nome: string;
}

/** Outras formas da palavra na posição `index` (inclui a atual). Vazio se não houver. */
export function formasDoToken(sentence: readonly Token[], index: number): Forma[] {
  const t = sentence[index];
  if (!t) return [];

  if (t.verb) {
    const pessoa = sujeitoAntes(sentence, index) ?? '1s';
    return formasDoVerbo(t.verb, pessoa).map(f => ({ texto: f.texto, nome: f.nome }));
  }

  const base = t.base;
  if (!base || /\s/.test(base) && t.pos !== 'substantivo') return [];

  if (t.pos === 'substantivo') {
    const pl = t.pluralForm ?? plural(base);
    return pl === base ? [] : [{ texto: base, nome: 'um' }, { texto: pl, nome: 'mais de um' }];
  }

  if (t.pos === 'descritivo') {
    const fem = t.femForm ?? feminino(base);
    const formas: Forma[] = [{ texto: base, nome: fem ? 'masculino' : 'um' }];
    if (fem) formas.push({ texto: fem, nome: 'feminino' });
    const pl = plural(base);
    if (pl !== base) formas.push({ texto: pl, nome: fem ? 'masculino, mais de um' : 'mais de um' });
    if (fem) formas.push({ texto: plural(fem), nome: 'feminino, mais de um' });
    return formas.length > 1 ? formas : [];
  }

  return [];
}

/** Troca a palavra da posição `index` por outra forma. */
export function trocarForma(sentence: readonly Token[], index: number, texto: string): Token[] {
  return sentence.map((t, i) => (i === index ? { ...t, text: texto, label: texto } : t));
}
