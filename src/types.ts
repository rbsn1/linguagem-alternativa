/**
 * Classe da palavra, usada no código de cores (Fitzgerald modificado).
 * A cor de cada classe fica em style.css (`[data-pos="..."]`).
 */
export type WordClass =
  | 'verbo'        // verde
  | 'substantivo'  // laranja
  | 'pessoa'       // amarelo (pessoas e pronomes)
  | 'descritivo'   // azul (adjetivos, advérbios, sentimentos)
  | 'social'       // rosa (cumprimentos, cortesia, sim)
  | 'negacao'      // vermelho
  | 'pergunta'     // roxo
  | 'tempo'        // marrom
  | 'frase'        // ardósia (frases prontas)
  | 'ligacao';     // verde-acinzentado (de, com, para, e, o, a…)

/** Uma célula da prancha: palavra/frase (entra na frase) ou categoria (abre outra prancha). */
export interface Cell {
  /** Único dentro da prancha; vira `id="cell-<id>"` no DOM. */
  id: string;
  /** Rótulo exibido no cartão. */
  label: string;
  /** Texto falado pelo TTS. Se ausente, usa `label`. */
  text?: string;
  /** ID do pictograma ARASAAC. */
  pic?: number;
  /** Fallback local quando não há `pic` ou a imagem falha (sem rede). */
  emoji?: string;
  /** Se presente, a célula é de navegação e abre esta sub-prancha. */
  board?: string;
  /** Classe da palavra (obrigatória em células de palavra, ausente em categorias). */
  pos?: WordClass;
  /** Variante feminina, para quando a pessoa fala de si no feminino (ajuste "gênero"). */
  fem?: { label?: string; text?: string };
  /** Verbo no infinitivo (ou locução: "tomar banho"), para conjugar na frase. */
  verb?: string;
  /** Plural fora da regra (quando `plural()` erraria). */
  pluralForm?: string;
}

/** Como a pessoa fala de si: define a concordância (cansado/cansada). */
export type Gender = 'm' | 'f';

export interface Board {
  title: string;
  cells: Cell[];
}

export type Boards = Record<string, Board>;

/** Item da barra de frase. */
export interface Token {
  id: string;
  text: string;
  label: string;
  pic?: number;
  emoji?: string;
  pos?: WordClass;
  /** Verbo no infinitivo, para trocar o tempo depois. */
  verb?: string;
  /** Forma base (singular/masculino) para gerar plural e feminino. */
  base?: string;
  pluralForm?: string;
  femForm?: string;
}
