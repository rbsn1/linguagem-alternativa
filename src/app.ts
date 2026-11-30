/**
 * app.ts — Lógica principal da interface do Prosinha
 *
 * - Faixa núcleo fixa (CORE) em todas as pranchas
 * - Navegação por pranchas (pilha; Voltar e Início na barra de baixo)
 * - Barra de frase (tokens clicáveis, apagar última palavra, limpar, falar)
 * - Cores por classe gramatical via atributo data-pos (CSS)
 * - Busca com caminho guiado: destaca, prancha a prancha, onde tocar (com espera e níveis de dica)
 * - Ajustes (gênero, voz, colunas, pele/cabelo, dicas, toque, proteção, tela, registro)
 * - Modos da fono: modelagem (toque não entra na frase) e ocultar/mostrar palavras
 * - Registro de uso local (opcional) para acompanhar a evolução
 * - Persistência da frase, dos ajustes e do registro em localStorage
 */
import { BOARDS, CORE } from './boards';
import * as Speech from './speech';
import { addToken, parseStoredSentence, removeToken, sentenceText } from './sentence';
import { parseSettings, pictogramUrl, type Settings } from './settings';
import { cellKey, resolveCell } from './cells';
import { appendEvent, parseUsage, type UsageEvent } from './usage';
import type { SearchResult } from './search';
import type { Cell, Token } from './types';
import { createScreenControls } from './ui/screen';
import { setupSearchPanel } from './ui/search-panel';
import { setupSettingsPanel } from './ui/settings-panel';
import { setupFormsPanel } from './ui/forms-panel';
import { shareText } from './ui/share';
import { formasDoToken, trocarForma } from './gramatica';

// Prefixo "fala-sim:" vem do nome antigo do app; mantido para não apagar dados de quem já usa.
const LS_SENTENCE = 'fala-sim:sentence';
const LS_SETTINGS = 'fala-sim:settings';
const LS_USAGE = 'fala-sim:usage';
/** Tempo segurando o botão Ajustes quando eles estão protegidos. */
const LOCK_HOLD_MS = 2000;

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento #${id} não encontrado`);
  return el as T;
}

function readStorage(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* armazenamento cheio ou bloqueado */ }
}

export function startApp(): void {
  // ── Estado ──
  let currentBoardId = 'root';
  const navStack: string[] = []; // pilha de IDs de pranchas visitadas
  let sentence: Token[] = parseStoredSentence(readStorage(LS_SENTENCE));
  let settings: Settings = parseSettings(readStorage(LS_SETTINGS));
  /** Caminho guiado ativo (vindo da busca). */
  let guide: SearchResult | null = null;
  let guideTimer: ReturnType<typeof setTimeout> | undefined;
  /** Modo da fono: normal, modelagem (toque não entra na frase) ou ocultar palavras. */
  let mode: 'normal' | 'modelagem' | 'ocultar' = 'normal';
  let usage: UsageEvent[] = parseUsage(readStorage(LS_USAGE));
  let hidden = new Set(settings.hidden);
  /** Último toque aceito, para ignorar toques repetidos (ajuste "Toque"). */
  let lastTap = { key: '', at: 0 };

  // ── Elementos ──
  const boardArea = $('board-area');
  const coreStrip = $('core-strip');
  const sentenceEl = $('sentence-display');
  const boardTitle = $('board-title');
  const guideBanner = $('guide-banner');
  const guideText = $('guide-text');
  const btnBack = $<HTMLButtonElement>('btn-back');
  const btnHome = $<HTMLButtonElement>('btn-home');
  const btnSearch = $<HTMLButtonElement>('btn-search');
  const btnShare = $<HTMLButtonElement>('btn-share');
  const btnSettings = $<HTMLButtonElement>('btn-settings');
  const btnBackspace = $<HTMLButtonElement>('btn-backspace');
  const btnClear = $<HTMLButtonElement>('btn-clear');
  const btnSpeak = $<HTMLButtonElement>('btn-speak');
  const btnGuideCancel = $<HTMLButtonElement>('btn-guide-cancel');
  const modeBanner = $('mode-banner');
  const modeText = $('mode-text');
  const btnModeExit = $<HTMLButtonElement>('btn-mode-exit');

  const picUrl = (id: number): string => pictogramUrl(id, settings);

  // ── Toast ──
  let toastEl: HTMLDivElement | undefined;
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  function toast(msg: string, ms = 2500): void {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    const el = toastEl;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  // ── Voz ──
  function speechFailed(error: string): void {
    const hint = error === 'not-allowed'
      ? 'o navegador bloqueou a voz'
      : error === 'synthesis-unavailable' || error === 'language-unavailable' || error === 'voice-unavailable'
        ? 'falta instalar uma voz em português no aparelho'
        : 'a voz falhou';
    toast(`Sem voz: ${hint} (${error}). ${Speech.diagnostics()}`, 8000);
  }

  function say(text: string, onend?: () => void): void {
    Speech.speak(text, { rate: settings.rate, pitch: settings.pitch, onend, onerror: speechFailed });
  }

  // ── Registro de uso (só se ligado nos ajustes) ──
  function logEvent(event: Omit<UsageEvent, 't'>): void {
    if (!settings.logUsage) return;
    usage = appendEvent(usage, { t: Date.now(), ...event });
    writeStorage(LS_USAGE, JSON.stringify(usage));
  }

  // ── Frase ──
  function saveSentence(): void {
    writeStorage(LS_SENTENCE, JSON.stringify(sentence));
  }

  function renderSentence(justAdded = false): void {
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
      if (tok.pos) el.dataset.pos = tok.pos;
      if (justAdded && i === sentence.length - 1) el.classList.add('is-new');
      el.title = 'Remover ' + tok.label;
      if (tok.pic) {
        const img = document.createElement('img');
        img.src = picUrl(tok.pic);
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        el.appendChild(img);
      }
      const lbl = document.createElement('span');
      lbl.textContent = tok.label;
      el.appendChild(lbl);
      // toque abre as formas da palavra (tempos, plural…) e a opção de tirar da frase
      el.addEventListener('click', () => forms.open(i, tok.label, formasDoToken(sentence, i)));
      sentenceEl.appendChild(el);
    });
    // mantém a palavra mais recente visível (a frase rola na horizontal)
    sentenceEl.scrollLeft = sentenceEl.scrollWidth;
  }

  function onWordTap(cell: Cell, boardId: string | null): void {
    if (mode === 'modelagem') {
      // a fono mostra e fala; nada entra na frase da pessoa
      say(cell.text || cell.label);
      flash(boardId === null ? 'core-' + cell.id : 'cell-' + cell.id);
      logEvent({ kind: 'modelo', text: cell.text || cell.label, pos: cell.pos });
      return;
    }

    sentence = addToken(sentence, cell, settings.grammar);
    saveSentence();
    renderSentence(true);
    const added = sentence[sentence.length - 1];
    // padrão "fala ao tocar", comum em CAA
    if (settings.speakOnTap) say(added?.text || cell.text || cell.label);

    const guided = !!guide && guide.cell.id === cell.id && guide.boardId === boardId;
    logEvent({ kind: 'palavra', text: added?.text || cell.text || cell.label, pos: cell.pos, guided });
    if (guided) {
      guide = null;
      applyGuide();
    }
  }

  function flash(domId: string): void {
    const el = document.getElementById(domId);
    if (!el) return;
    el.classList.remove('modeled');
    void el.offsetWidth; // reinicia a animação
    el.classList.add('modeled');
    setTimeout(() => el.classList.remove('modeled'), 1200);
  }

  // ── Células (usado pela prancha e pela faixa núcleo) ──
  function makeCell(rawCell: Cell, boardId: string | null, domId: string, onTap: (cell: Cell) => void): HTMLElement {
    const cell = resolveCell(rawCell, settings.gender);
    const key = cellKey(boardId, cell.id);
    const isHidden = hidden.has(key);

    // Oculta: ocupa o mesmo espaço, vazio, para nada mudar de lugar.
    if (isHidden && mode !== 'ocultar') {
      const slot = document.createElement('div');
      slot.className = 'card-slot';
      slot.setAttribute('aria-hidden', 'true');
      return slot;
    }

    const card = document.createElement('button');
    card.className = 'card' + (cell.board ? ' category' : '');
    if (cell.pos) card.dataset.pos = cell.pos;
    card.setAttribute('aria-label', cell.board ? `${cell.label} (abre prancha)` : cell.label);
    card.id = domId;

    if (cell.pic) {
      const img = document.createElement('img');
      img.src = picUrl(cell.pic);
      img.alt = '';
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

    if (mode === 'ocultar') {
      card.classList.toggle('is-hidden', isHidden);
      card.setAttribute('aria-pressed', String(isHidden));
      card.setAttribute('aria-label', `${cell.label}: ${isHidden ? 'oculta, toque para mostrar' : 'visível, toque para ocultar'}`);
      card.addEventListener('click', () => toggleHidden(key));
      return card;
    }

    card.addEventListener('click', () => {
      // ignora toque repetido na mesma célula (tremor / toque duplo)
      const now = performance.now();
      if (settings.tapDebounceMs && lastTap.key === key && now - lastTap.at < settings.tapDebounceMs) return;
      lastTap = { key, at: now };
      onTap(cell);
    });
    return card;
  }

  function toggleHidden(key: string): void {
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    updateSettings({ hidden: [...hidden] });
    renderCore();
    renderBoard(currentBoardId);
  }

  function renderCore(): void {
    coreStrip.replaceChildren(
      ...CORE.map(cell => makeCell(cell, null, 'core-' + cell.id, c => onWordTap(c, null))),
    );
  }

  // ── Prancha ──
  function renderBoard(boardId: string): void {
    const board = BOARDS[boardId];
    if (!board) { toast('Prancha não encontrada: ' + boardId); return; }
    currentBoardId = boardId;

    const grid = document.createElement('div');
    grid.className = 'board-grid';
    for (const cell of board.cells) {
      grid.appendChild(makeCell(cell, boardId, 'cell-' + cell.id, c => {
        if (c.board) {
          navStack.push(currentBoardId);
          renderBoard(c.board);
        } else {
          onWordTap(c, boardId);
        }
      }));
    }

    boardArea.replaceChildren(grid);
    boardArea.scrollTop = 0;
    renderNav();
    applyGuide();
  }

  // ── Navegação ──
  // Os botões ficam sempre no mesmo lugar; na prancha inicial ficam desativados.
  function renderNav(): void {
    boardTitle.textContent = BOARDS[currentBoardId]?.title ?? currentBoardId;
    const atRoot = navStack.length === 0;
    btnBack.disabled = atRoot;
    btnHome.disabled = atRoot;
  }

  btnBack.addEventListener('click', () => {
    const prev = navStack.pop();
    if (prev !== undefined) renderBoard(prev);
  });

  btnHome.addEventListener('click', () => {
    if (navStack.length === 0) return;
    navStack.length = 0;
    renderBoard('root');
  });

  // ── Caminho guiado ──
  // Em vez de pular para a palavra, destaca onde tocar em cada prancha.
  function applyGuide(): void {
    clearTimeout(guideTimer);
    document.querySelectorAll('.guide-next').forEach(el => el.classList.remove('guide-next'));
    if (!guide) { guideBanner.hidden = true; return; }

    const g = guide;
    const label = resolveCell(g.cell, settings.gender).label;
    let target: HTMLElement | null = null;
    if (g.boardId === null) {
      target = document.getElementById('core-' + g.cell.id);
    } else if (currentBoardId === g.boardId) {
      target = document.getElementById('cell-' + g.cell.id);
    } else {
      const step = g.path.find(s => s.boardId === currentBoardId);
      // fora do caminho: o próximo passo é voltar ao início
      target = step ? document.getElementById('cell-' + step.cellId) : btnHome;
    }

    guideBanner.hidden = false;
    const where = g.boardId === null ? 'na faixa de cima' : `em ${g.trail.join(' › ')}`;
    if (settings.hintLevel === 'texto') {
      // menor nível de ajuda: só diz onde fica
      guideText.textContent = `Procurando "${label}": fica ${where}.`;
      return;
    }
    guideText.textContent = `Procurando "${label}".`;
    if (!target) return;

    // Espera antes da dica: dá tempo para a pessoa procurar sozinha.
    const el = target;
    guideTimer = setTimeout(() => {
      el.classList.add('guide-next');
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (settings.hintLevel === 'destaque-fala') {
        const name = el === btnHome ? 'início' : el.querySelector('.card-label')?.textContent;
        if (name) say(name);
      }
    }, settings.hintDelay * 1000);
  }

  btnGuideCancel.addEventListener('click', () => { guide = null; applyGuide(); });

  // ── Modos da fono ──
  const MODE_TEXT = {
    modelagem: 'Modo modelagem: toque nas palavras enquanto fala. Elas não entram na frase da pessoa.',
    ocultar: 'Ocultar palavras: toque numa palavra para ocultar ou mostrar. O espaço fica vazio, nada muda de lugar.',
  } as const;

  function setMode(next: typeof mode): void {
    mode = next;
    document.body.dataset.mode = next;
    modeBanner.hidden = next === 'normal';
    if (next !== 'normal') modeText.textContent = MODE_TEXT[next];
    renderCore();
    renderBoard(currentBoardId);
  }
  btnModeExit.addEventListener('click', () => setMode('normal'));

  // ── Busca ──
  const search = setupSearchPanel({
    boards: BOARDS,
    core: CORE,
    picUrl,
    resolve: cell => resolveCell(cell, settings.gender),
    isVisible: r => !hidden.has(cellKey(r.boardId, r.cell.id)),
    onPick(result) {
      guide = result;
      // começa do início para a pessoa aprender o caminho inteiro
      navStack.length = 0;
      renderBoard('root');
    },
  });
  btnSearch.addEventListener('click', () => search.open());

  // ── Ajustes ──
  const screen = createScreenControls();

  function applySettings(previous?: Settings): void {
    const root = document.documentElement;
    if (settings.cols === 'auto') root.style.removeProperty('--cols');
    else root.style.setProperty('--cols', String(settings.cols));
    Speech.setVoice(settings.voiceName);
    btnShare.classList.toggle('is-off', !settings.share);
    btnShare.disabled = !settings.share;

    if (!previous || previous.keepAwake !== settings.keepAwake) {
      void screen.setKeepAwake(settings.keepAwake).then(ok => {
        if (settings.keepAwake && !ok) toast('Não foi possível manter a tela ligada neste navegador.');
      });
    }
    // pele/cabelo mudam as imagens e gênero muda os rótulos: redesenha
    if (previous && (previous.skin !== settings.skin || previous.hair !== settings.hair || previous.gender !== settings.gender)) {
      renderCore();
      renderBoard(currentBoardId);
      renderSentence();
    }
  }

  function updateSettings(patch: Partial<Settings>): void {
    const previous = settings;
    settings = { ...settings, ...patch };
    hidden = new Set(settings.hidden);
    writeStorage(LS_SETTINGS, JSON.stringify(settings));
    applySettings(previous);
  }

  const settingsPanel = setupSettingsPanel({
    get: () => settings,
    update: updateSettings,
    screen,
    testVoice: () => say('Olá! Esta é a voz do Prosinha.'),
    startMode: m => setMode(m),
    getUsage: () => usage,
    clearUsage() {
      usage = [];
      writeStorage(LS_USAGE, '[]');
    },
  });

  // Proteção: com os ajustes protegidos, é preciso segurar o botão por 2 segundos.
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  let openedByHold = false;
  const cancelHold = (): void => {
    clearTimeout(holdTimer);
    btnSettings.classList.remove('holding');
  };
  btnSettings.addEventListener('pointerdown', () => {
    if (!settings.lock) return;
    openedByHold = false;
    btnSettings.classList.add('holding');
    holdTimer = setTimeout(() => {
      cancelHold();
      openedByHold = true;
      settingsPanel.open();
    }, LOCK_HOLD_MS);
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel'] as const) {
    btnSettings.addEventListener(ev, cancelHold);
  }
  btnSettings.addEventListener('contextmenu', e => e.preventDefault());
  btnSettings.addEventListener('click', () => {
    if (!settings.lock) { settingsPanel.open(); return; }
    if (!openedByHold) toast('Ajustes protegidos: segure o botão por 2 segundos.');
    openedByHold = false;
  });

  // ── Formas da palavra ──
  const forms = setupFormsPanel({
    onPick(index, texto) {
      sentence = trocarForma(sentence, index, texto);
      saveSentence();
      renderSentence();
      say(texto);
    },
    onRemove(index) {
      sentence = removeToken(sentence, index);
      saveSentence();
      renderSentence();
    },
  });

  // ── Falar frase ──
  btnSpeak.addEventListener('click', () => {
    const fullText = sentenceText(sentence);
    if (!fullText) { toast('Monte uma frase primeiro'); return; }
    btnSpeak.classList.add('speaking');
    say(fullText, () => btnSpeak.classList.remove('speaking'));
    logEvent({ kind: 'frase', text: fullText, symbols: sentence.length });
  });

  // ── Enviar frase por mensagem ──
  btnShare.addEventListener('click', () => {
    const fullText = sentenceText(sentence);
    if (!fullText) { toast('Monte uma frase primeiro'); return; }
    void shareText(fullText).then(result => {
      if (result === 'copiado') toast('Frase copiada. Cole na conversa.');
      else if (result === 'falhou') toast('Não foi possível enviar neste navegador.');
    });
  });

  // ── Apagar última palavra ──
  btnBackspace.addEventListener('click', () => {
    if (sentence.length === 0) return;
    sentence = removeToken(sentence, sentence.length - 1);
    saveSentence();
    renderSentence();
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
  applySettings();
  renderCore();
  renderSentence();
  renderBoard('root');
}
