/** Fecha o <dialog> pelos botões [data-close] e por toque fora do conteúdo. */
export function wireDialog(dialog: HTMLDialogElement): void {
  dialog.querySelectorAll<HTMLButtonElement>('[data-close]').forEach(btn =>
    btn.addEventListener('click', () => dialog.close()),
  );
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close(); // toque no fundo escurecido
  });
}
