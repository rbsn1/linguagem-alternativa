# CLAUDE.md

Orientações para o Claude Code ao trabalhar neste repositório.

## Visão geral

**Fala Sim** é um app web de Comunicação Aumentativa e Alternativa (CAA), inspirado no conceito do TD Snap: o usuário toca em células com pictogramas organizadas em pranchas, monta uma frase na barra superior e o app a fala em voz alta (pt-BR).

- Público: pessoas com dificuldades de fala (TEA, afasia, paralisia cerebral etc.) e seus cuidadores/terapeutas.
- Idioma da interface, do conteúdo e dos comentários de código: **português do Brasil**.
- Use só a ideia geral (pranchas + barra de frase + voz). Não copie nomes, layouts de páginas, símbolos ou outros recursos proprietários do TD Snap/Tobii Dynavox.

## Mobile-first (requisito principal)

O app é **mobile-first**: o uso principal é em celular e tablet, com toque, muitas vezes em aparelhos Android baratos. Toda decisão de layout, interação, performance e stack parte do celular; o desktop é o caso secundário.

- Projete e teste primeiro em ~360×640 (retrato), depois tablet, retrato e paisagem.
- Alvos de toque de no mínimo 48×48 px, com espaçamento entre células.
- Não dependa de `:hover`. No celular ele "gruda" após o toque; use `@media (hover: hover)` para estilos de hover e `:active` para dar feedback ao toque.
- Use `touch-action: manipulation` nos botões (evita o atraso e o zoom do toque duplo) e `-webkit-tap-highlight-color` controlado.
- Respeite os entalhes e barras do sistema com `env(safe-area-inset-*)` e use `100dvh`.
- **Posição fixa das células:** a grade usa um número fixo de colunas (`--cols` em `style.css`: 3 no celular, 5 no tablet), nunca `auto-fill`. A escolha é feita pelo **menor lado** da tela (`min-width` e `min-height`), então girar o aparelho não muda as colunas; telas maiores mudam só o tamanho das células. A palavra não pode mudar de lugar, porque isso quebra a memória motora do usuário.
- Fonte dos rótulos legível no celular (≥ 14px), sem quebrar palavra no meio.
- Não bloqueie o zoom (`user-scalable=no` é barreira de acessibilidade); o zoom de toque duplo já é evitado por `touch-action: manipulation`.
- A barra de frase é uma linha só com rolagem horizontal, que acompanha a última palavra.
- Performance: pouco JS, nada de bibliotecas pesadas, imagens com `loading="lazy"` e cache offline. Meça em aparelho modesto (CPU throttling 4× no DevTools).
- Pense em instalação como app (PWA com `display: standalone`, ícones, orientação) e, mais adiante, num empacotamento nativo (Capacitor).

## Stack

- **Vite** (build/dev server) + **TypeScript** estrito, ES modules. Sem framework de UI por enquanto: DOM direto.
- **Preact** é a escolha para a UI quando ela crescer (modo de edição, configurações). Nada de React completo ou bibliotecas pesadas: o alvo é celular barato.
- **PWA** via `vite-plugin-pwa` (Workbox): gera `manifest.webmanifest`, `sw.js` e os ícones (a partir de `public/favicon.svg`, por `pwa-assets.config.ts`). Pictogramas do ARASAAC ficam em cache `CacheFirst` (`arasaac-pictogramas`) para funcionar offline depois do primeiro uso.
- **Vitest** para testes unitários. Planejado: Playwright com perfis de celular e axe, Dexie/IndexedDB para dados do usuário, Capacitor para lojas e TTS nativo.
- Pictogramas: API pública do [ARASAAC](https://arasaac.org) (licença CC BY-NC-SA; mantenha a atribuição se o app for distribuído).
- Voz: Web Speech API (`speechSynthesis`), com preferência por vozes `pt-BR`.

## Como rodar

Requer **Node ≥ 20** (o projeto usa o 24, fixado em `.nvmrc`). O Node do sistema é antigo (v12), então rode `nvm use` antes de tudo.

```bash
nvm use
npm install
npm run dev        # servidor de desenvolvimento, exposto na rede local (abra no celular pelo IP)
npm test           # Vitest
npm run typecheck  # tsc
npm run build      # tsc + build de produção em dist/ (gera SW e ícones)
npm run preview    # serve dist/ na rede local; use para testar PWA/offline
npm run check:pics # confere os pictogramas na API do ARASAAC (rede)
```

O service worker só é gerado no build (`devOptions.enabled: false`); teste o comportamento offline com `build` + `preview`. Para validar uma mudança de interface, use o DevTools em modo dispositivo (celular em retrato primeiro) e, sempre que possível, um celular real na mesma rede.

## Estrutura

```
index.html            # casca: barra de frase, área da prancha, breadcrumb; carrega src/main.ts
src/main.ts           # ponto de entrada: importa o CSS e chama startApp()
src/app.ts            # lógica da UI (DOM): navegação, renderização, eventos, persistência
src/sentence.ts       # regras puras da frase (adicionar, remover, limite, texto, leitura do storage)
src/speech.ts         # TTS: speak(), stop(), available
src/boards.ts         # dados: BOARDS (pranchas e células)
src/types.ts          # tipos Cell, Board, Boards, Token
src/style.css         # todo o estilo; variáveis de tema em :root
public/favicon.svg    # fonte dos ícones do PWA
tests/                # Vitest: sentence.test.ts, boards.test.ts (integridade das pranchas)
scripts/              # utilitários de manutenção (check-pictograms.ts)
vite.config.ts        # Vite + PWA (manifest, cache do ARASAAC)
pwa-assets.config.ts  # geração de ícones
```

Mantenha a lógica testável fora do DOM (como em `sentence.ts`) e cubra com Vitest. `tests/boards.test.ts` garante IDs únicos, links entre pranchas válidos, toda prancha alcançável a partir de `root` e toda célula com `pic` ou `emoji`.

## Modelo de dados (src/boards.ts)

Tipos em `src/types.ts`:

```ts
type Boards = Record<string, { title: string; cells: Cell[] }>;
interface Cell { id: string; label: string; text?: string; pic?: number; emoji?: string; board?: string }
```

- `id`: único na prancha; vira `id="cell-<id>"` no DOM.
- `label`: rótulo exibido no cartão.
- `text`: o que o TTS fala (se faltar, usa `label`). Ex.: label `quero`, text `eu quero`.
- `pic`: ID numérico do pictograma ARASAAC.
- `emoji`: fallback local, exibido quando não há `pic` ou quando a imagem falha (sem rede).
- `board`: se presente, a célula é de **navegação** (categoria), abre essa sub-prancha e não entra na frase.

A prancha inicial é sempre `root`. Para adicionar uma categoria nova: crie a prancha em `BOARDS` e uma célula com `board: '<id>'` em `root` (ou em outra prancha).

**Pictogramas ARASAAC:**
- Imagem: `https://api.arasaac.org/api/pictograms/<id>?plural=false&color=true&resolution=500`. `resolution` só aceita `500` ou `2500`.
- Busca de IDs: `https://api.arasaac.org/api/pictograms/pt/search/<palavra>`. Detalhes de um ID: `https://api.arasaac.org/api/pictograms/pt/<id>`.
- **Nunca invente um ID.** Confirme pela API que ele existe e que as palavras-chave batem com a célula, e olhe a imagem: palavra-chave certa não garante desenho adequado (ex.: há "hospital" com símbolo religioso). Prefira termos do português do Brasil; o catálogo `pt` é de Portugal (sumo, gelado, casa de banho, telemóvel).
- `npm run check:pics` (precisa de internet) confere todos os IDs de `boards.ts` e lista as palavras-chave ao lado de cada rótulo.

## Comportamento da UI (src/app.ts)

- **Navegação**: pilha `navStack` com as pranchas visitadas; o botão ← volta um nível; clicar num item do breadcrumb volta direto para aquele nível.
- **Frase**: array `sentence` de `Token`, limitado a `MAX_TOKENS` = 20 (os mais antigos saem); regras em `sentence.ts`. Tocar num token o remove.
- **Fala ao tocar**: cada célula fala a própria palavra ao ser adicionada; o botão "Falar" fala a frase inteira (`text` unidos por espaço).
- **Persistência**: a frase fica salva em `localStorage` na chave `fala-sim:sentence`.
- **Imagens**: URL do ARASAAC montada por `ARASAAC_URL(id)`; em caso de erro, cai para o emoji (ou 🖼️). O cache offline é feito pelo service worker.

## Convenções

- TypeScript estrito; nada de `any`. Dependência nova só combinando antes, e sempre avaliando o peso no celular.
- Use `textContent` para conteúdo dinâmico (evita XSS); `innerHTML` só para limpar ou para markup fixo.
- Acessibilidade é requisito central:
  - alvos de toque grandes, alto contraste, fonte legível;
  - `aria-label` em botões, `aria-live` na barra de frase;
  - nada de ação que dependa só de hover, gesto complexo ou tempo curto;
  - feedback visual para cada toque.
- Cores e medidas ficam em variáveis CSS em `:root` (`--primary`, `--speak`, `--bar-h` etc.); reutilize-as.
- O app precisa funcionar degradado: sem rede (emoji no lugar da imagem) e sem TTS (aviso via `toast`, frase ainda exibida).

## Pendências conhecidas / próximos passos possíveis

- Playwright com perfis de celular + axe.
- Editor de pranchas (adicionar/editar células sem mexer no código), persistido em `localStorage`/IndexedDB.
- Configurações: tamanho da grade, velocidade/tom da voz, escolha de voz.
- Código de cores por classe gramatical (Fitzgerald Key ou similar) e vocabulário núcleo fixo.
- Modo "bloqueio" para cuidadores, para que o usuário não edite nada sem querer.
