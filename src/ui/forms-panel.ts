/**
 * forms-panel.ts — "Formas da palavra": ao tocar numa palavra da frase, mostra
 * as outras formas (tempos do verbo, plural, feminino) e a opção de tirar da frase.
 */
import type { Forma } from '../gramatica';
import { wireDialog } from './dialog';

export interface FormsPanelOptions {
  onPick: (index: number, texto: string) => void;
  onRemove: (index: number) => void;
}

export function setupFormsPanel(opts: FormsPanelOptions): { open(index: number, atual: string, formas: Forma[]): void } {
  const dialog = document.getElementById('forms-dialog') as HTMLDialogElement;
  const title = document.getElementById('forms-title') as HTMLHeadingElement;
  const list = document.getElementById('forms-list') as HTMLUListElement;
  const remove = document.getElementById('btn-form-remove') as HTMLButtonElement;
  wireDialog(dialog);
  let current = -1;

  remove.addEventListener('click', () => {
    dialog.close();
    opts.onRemove(current);
  });

  return {
    open(index, atual, formas) {
      current = index;
      title.textContent = formas.length ? `Formas de "${atual}"` : `"${atual}"`;
      list.replaceChildren(...formas.map(f => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.className = 'form-option' + (f.texto === atual ? ' is-current' : '');
        if (f.texto === atual) btn.setAttribute('aria-current', 'true');
        const strong = document.createElement('strong');
        strong.textContent = f.texto;
        const small = document.createElement('span');
        small.textContent = f.nome;
        btn.append(strong, small);
        btn.addEventListener('click', () => {
          dialog.close();
          opts.onPick(index, f.texto);
        });
        li.appendChild(btn);
        return li;
      }));
      dialog.showModal();
    },
  };
}
