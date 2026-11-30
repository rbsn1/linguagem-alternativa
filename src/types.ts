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
}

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
}
