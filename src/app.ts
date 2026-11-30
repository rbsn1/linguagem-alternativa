/**
 * app.ts — Lógica principal da interface do Fala Sim
 *
 * - Navegação por pranchas (pilha com histórico)
 * - Barra de frase (tokens clicáveis, remoção individual)
 * - Fala da célula ao tocar, fala da frase completa no botão
 * - Pictogramas ARASAAC com fallback de emoji (cache offline via service worker)
 * - Persistência da frase em localStorage (sobrevive a recarregamentos)
 */
import { BOARDS } from './boards';
import * as Speech from './speech';
import { addToken, parseStoredSentence, removeToken, sentenceText } from './sentence';
import type { Cell, Token } from './types';

export const ARASAAC_URL = (id: number): string =>
  `https://api.arasaac.org/api/pictograms/${id}?plural=false&color=true&resolution=500`;

const LS_KEY = 'fala-sim:sentence';

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento #${id} não encontrado`);
  return el as T;
}

export function startApp(): void {
  // ── Estado ──
  let currentBoardId = 'root';
  const navStack: string[] = []; // pilha de IDs de pranchas visitadas
  let sentence: Token[] = [];

  // ── Elementos ──
  const boardArea = $('board-area');
  const sentenceEl = $('sentence-display');
  const breadcrumb = $('breadcrumb');
  const btnBack = $<HTMLButtonElement>('btn-back');
  const btnClear = $<HTMLButtonElement>('btn-clear');
  const btnSpeak = $<HTMLButtonElement>('btn-speak');

  // ── Toast ──
  let toastEl: HTMLDivElement | undefined;
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  function toast(msg: string): void {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'toast';
      document.body.appendChild(toastEl);
    }
    const el = toastEl;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  // ── Persistência da frase ──
  function saveSentence(): void {
    try { localStorage.setItem(LS_KEY, JSON.stringify(sentence)); } catch { /* ignora */ }
  }
  function loadSentence(): void {
    try { sentence = parseStoredSentence(localStorage.getItem(LS_KEY)); } catch { sentence = []; }
  }

  // ── Renderização da barra de frase ──
  function renderSentence(): void {
    sentenceEl.replaceChildren();
    if (sentence.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'sentence-hint';
      hint.textContent = 'Toque nos símbolos para montar sua frase…';
      sentenceEl.appendChild(hint);
      return;
    }
    sentence.forEach((tok, i) => {
      const el = document.createElement('div');
      el.className = 'sentence-token';
      el.title = 'Remover ' + tok.label;
      if (tok.pic) {
        const img = document.createElement('img');
        img.src = ARASAAC_URL(tok.pic);
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        el.appendChild(img);
      }
      const lbl = document.createElement('span');
      lbl.textContent = tok.label;
      el.appendChild(lbl);
      // toque remove o token
      el.addEventListener('click', () => {
        sentence = removeToken(sentence, i);
        saveSentence();
        renderSentence();
      });
      sentenceEl.appendChild(el);
    });
    // mantém a palavra mais recente visível (a frase rola na horizontal)
    sentenceEl.scrollLeft = sentenceEl.scrollWidth;
  }

  function addToSentence(cell: Cell): void {
    sentence = addToken(sentence, cell);
    saveSentence();
    renderSentence();
    // padrão "fala ao tocar", comum em CAA
    Speech.speak(cell.text || cell.label);
  }

  // ── Renderização da prancha ──
  function renderBoard(boardId: string): void {
    const board = BOARDS[boardId];
    if (!board) { toast('Prancha não encontrada: ' + boardId); return; }
    currentBoardId = boardId;

    const grid = document.createElement('div');
    grid.className = 'board-grid';

    board.cells.forEach(cell => {
      const card = document.createElement('button');
      card.className = 'card' + (cell.board ? ' category' : '');
      card.setAttribute('aria-label', cell.label);
      card.id = 'cell-' + cell.id;

      if (cell.pic) {
        const img = document.createElement('img');
        img.src = ARASAAC_URL(cell.pic);
        img.alt = cell.label;
        img.loading = 'lazy';
        img.onerror = () => {
          // fallback: mostra emoji se houver, senão um ícone genérico
          const fb = document.createElement('div');
          fb.className = 'card-emoji';
          fb.textContent = cell.emoji || '🖼️';
          img.replaceWith(fb);
        };
        card.appendChild(img);
      } else if (cell.emoji) {
        const em = document.createElement('div');
        em.className = 'card-emoji';
        em.textContent = cell.emoji;
        card.appendChild(em);
      }

      const label = document.createElement('div');
      label.className = 'card-label';
      label.textContent = cell.label;
      card.appendChild(label);

      card.addEventListener('click', () => {
        if (cell.board) {
          navStack.push(currentBoardId);
          renderBoard(cell.board);
          renderBreadcrumb();
        } else {
          addToSentence(cell);
        }
      });

      grid.appendChild(card);
    });

    boardArea.replaceChildren(grid);
    boardArea.scrollTop = 0;
    updateBackButton();
  }

  // ── Breadcrumb ──
  function renderBreadcrumb(): void {
    breadcrumb.replaceChildren();
    const parts = [...navStack, currentBoardId].map(id => ({ id, title: BOARDS[id]?.title ?? id }));
    parts.forEach((p, i) => {
      const isLast = i === parts.length - 1;
      const span = document.createElement('span');
      span.className = isLast ? 'crumb-current' : 'crumb';
      span.textContent = p.title;
      if (!isLast) {
        span.addEventListener('click', () => {
          // volta direto para aquele nível
          navStack.length = i;
          renderBoard(p.id);
          renderBreadcrumb();
        });
      }
      breadcrumb.appendChild(span);
      if (!isLast) {
        const sep = document.createElement('span');
        sep.className = 'crumb-sep';
        sep.textContent = ' › ';
        breadcrumb.appendChild(sep);
      }
    });
  }

  // ── Botão voltar ──
  function updateBackButton(): void {
    btnBack.style.visibility = navStack.length > 0 ? 'visible' : 'hidden';
  }

  btnBack.addEventListener('click', () => {
    const prev = navStack.pop();
    if (prev === undefined) return;
    renderBoard(prev);
    renderBreadcrumb();
  });

  // ── Falar frase ──
  btnSpeak.addEventListener('click', () => {
    const fullText = sentenceText(sentence);
    if (!fullText) { toast('Monte uma frase primeiro'); return; }
    btnSpeak.classList.add('speaking');
    Speech.speak(fullText, {
      onend: () => btnSpeak.classList.remove('speaking'),
    });
  });

  // ── Limpar ──
  btnClear.addEventListener('click', () => {
    if (sentence.length === 0) return;
    sentence = [];
    saveSentence();
    renderSentence();
    Speech.stop();
  });

  // ── Aviso de suporte a voz ──
  if (!Speech.available) {
    toast('Seu navegador não suporta síntese de voz. A frase ainda será exibida.');
  }

  // ── Init ──
  loadSentence();
  renderSentence();
  renderBoard('root');
  renderBreadcrumb();
}
