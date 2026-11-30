# CLAUDE.md

Orientações para o Claude Code ao trabalhar neste repositório.

## Visão geral

**Prosinha** é um app web de Comunicação Aumentativa e Alternativa (CAA), inspirado no conceito do TD Snap: o usuário toca em células com pictogramas organizadas em pranchas, monta uma frase na barra superior e o app a fala em voz alta (pt-BR).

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

## Identidade visual

- **Cores por classe gramatical** (Fitzgerald modificado): cada célula de palavra tem `pos` (`WordClass` em `types.ts`) e o CSS pinta borda e fundo por `[data-pos]`. Verbo verde, substantivo laranja, pessoa amarelo, descritivo azul, social rosa, negação vermelho, pergunta roxo, tempo marrom. Toda palavra nova precisa de `pos` (há teste para isso).
- **Categorias têm forma de pasta com aba** e não têm `pos`. A forma, não só a cor, diz "isto abre outra prancha".
- Células parecem teclas físicas (borda inferior grossa que "afunda" ao toque). Movimento só como resposta a toque; `prefers-reduced-motion` desliga tudo.
- Fonte: **Atkinson Hyperlegible Next** (feita para baixa visão), embutida via `@fontsource` e pré-cacheada no PWA.
- Paleta e tokens em `:root` de `style.css`; ícones são SVG inline no `index.html`, sem biblioteca.
- Layout: frase + apagar última palavra + limpar + Falar em cima; Voltar, título da prancha e Início **embaixo, ao alcance do polegar**. Os botões de navegação ficam sempre no mesmo lugar e só são desativados na prancha inicial.
- Pictogramas sempre do ARASAAC (inclusive nas categorias); não misture conjuntos de símbolos.

## Stack

- **Vite** (build/dev server) + **TypeScript** estrito, ES modules. Sem framework de UI por enquanto: DOM direto.
- **Preact** é a escolha para a UI quando ela crescer (modo de edição, configurações). Nada de React completo ou bibliotecas pesadas: o alvo é celular barato.
- **PWA** via `vite-plugin-pwa` (Workbox): gera `manifest.webmanifest`, `sw.js` e os ícones (a partir de `public/favicon.svg`, por `pwa-assets.config.ts`). Pictogramas do ARASAAC ficam em cache `CacheFirst` (`arasaac-pictogramas`) para funcionar offline depois do primeiro uso.
- **Vitest** para testes unitários. Planejado: Playwright com perfis de celular e axe, Dexie/IndexedDB para dados do usuário, Capacitor para lojas e TTS nativo.
- Pictogramas: API pública do [ARASAAC](https://arasaac.org) (licença CC BY-NC-SA: uso não comercial e atribuição obrigatória). O crédito fica na seção "Sobre" dos Ajustes; não remova.
- Deploy: Vercel (`vercel.json`: build do Vite, `sw.js` sem cache, `/assets` imutável). Em HTTPS funcionam a instalação como app e o Wake Lock.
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
index.html            # casca: barra de frase, área da prancha, navegação inferior, ícones SVG; carrega src/main.ts
src/main.ts           # ponto de entrada: importa fonte e CSS e chama startApp()
src/app.ts            # lógica da UI (DOM): núcleo, prancha, navegação, frase, caminho guiado, ajustes
src/sentence.ts       # regras puras da frase (adicionar, remover, limite, texto, leitura do storage)
src/search.ts         # regras puras da busca: normalização, caminho de categorias até cada prancha
src/settings.ts       # ajustes: tipos, padrões, validação do storage, URL do pictograma (pele/cabelo)
src/cells.ts          # regras puras de célula: gênero (resolveCell) e chave para ocultar (cellKey)
src/morfologia.ts     # conjugação (pt-BR falado), plural e feminino; tabela de irregulares
src/gramatica.ts      # concordância na frase (sujeito, palavras de tempo) e "formas da palavra"
src/usage.ts          # registro de uso: eventos, relatório para a fono, CSV
src/ui/               # painéis: search-panel.ts, settings-panel.ts, forms-panel.ts, screen.ts (tela cheia, Wake Lock), share.ts (Enviar), dialog.ts
src/speech.ts         # TTS: speak(), stop(), available
src/boards.ts         # dados: CORE (faixa núcleo) e BOARDS (pranchas e células)
src/types.ts          # tipos Cell, Board, Boards, Token
src/style.css         # todo o estilo; variáveis de tema em :root
public/favicon.svg    # fonte dos ícones do PWA
tests/                # Vitest: sentence, search, settings, cells, usage, boards (integridade das pranchas e do núcleo)
.claude/skills/fono-caa/  # skill de revisão clínica (CAA): use ao mexer em vocabulário ou funções terapêuticas
scripts/              # utilitários de manutenção (check-pictograms.ts)
vite.config.ts        # Vite + PWA (manifest, cache do ARASAAC)
pwa-assets.config.ts  # geração de ícones
```

Mantenha a lógica testável fora do DOM (como em `sentence.ts`) e cubra com Vitest. `tests/boards.test.ts` garante IDs únicos, links entre pranchas válidos, toda prancha alcançável a partir de `root` e toda célula com `pic` ou `emoji`.

## Modelo de dados (src/boards.ts)

Tipos em `src/types.ts`:

```ts
type Boards = Record<string, { title: string; cells: Cell[] }>;
interface Cell { id: string; label: string; text?: string; pic?: number; emoji?: string; board?: string; pos?: WordClass }
```

- `id`: único na prancha; vira `id="cell-<id>"` no DOM.
- `label`: rótulo exibido no cartão.
- `text`: o que o TTS fala (se faltar, usa `label`). Ex.: label `quero`, text `eu quero`.
- `pic`: ID numérico do pictograma ARASAAC.
- `emoji`: fallback local, exibido quando não há `pic` ou quando a imagem falha (sem rede).
- `board`: se presente, a célula é de **navegação** (categoria), abre essa sub-prancha e não entra na frase.
- `pos`: classe gramatical (`verbo`, `substantivo`, `pessoa`, `descritivo`, `social`, `negacao`, `pergunta`, `tempo`, `frase`, `ligacao`); define a cor. Obrigatória em palavras, proibida em categorias.
- `verb`: infinitivo (ou locução, "tomar banho") de toda célula que é verbo. É o que permite conjugar. Verbo irregular novo precisa entrar na tabela `IRREGULARES` de `morfologia.ts` (há teste que conjuga todos os verbos do app).
- `pluralForm`: plural quando a regra erraria (bom → bons, trem → trens).

**Layout congelado** (memória motora): não reordene células nem a faixa núcleo. Palavra nova vai para o fim da prancha ou para uma prancha nova; para apresentar vocabulário aos poucos, use "ocultar palavras". Palavras com gênero levam `fem: { label, text }`.

A prancha inicial é sempre `root`. Para adicionar uma categoria nova: crie a prancha em `BOARDS` e uma célula com `board: '<id>'` em `root` (ou em outra prancha).

**Pictogramas ARASAAC:**
- Imagem: `https://api.arasaac.org/api/pictograms/<id>?plural=false&color=true&resolution=500`. `resolution` só aceita `500` ou `2500`.
- Busca de IDs: `https://api.arasaac.org/api/pictograms/pt/search/<palavra>`. Detalhes de um ID: `https://api.arasaac.org/api/pictograms/pt/<id>`.
- **Nunca invente um ID.** Confirme pela API que ele existe e que as palavras-chave batem com a célula, e olhe a imagem: palavra-chave certa não garante desenho adequado (ex.: há "hospital" com símbolo religioso). Prefira termos do português do Brasil; o catálogo `pt` é de Portugal (sumo, gelado, casa de banho, telemóvel).
- `npm run check:pics` (precisa de internet) confere todos os IDs de `boards.ts` e lista as palavras-chave ao lado de cada rótulo.

## Comportamento da UI (src/app.ts)

- **Navegação**: pilha `navStack` com as pranchas visitadas; Voltar desempilha um nível, Início volta para `root`. O título da prancha atual fica entre os dois.
- **Frase**: array `sentence` de `Token`, limitado a `MAX_TOKENS` = 20 (os mais antigos saem); regras em `sentence.ts`. Tocar num token o remove; o botão apagar remove a última palavra.
- **Fala ao tocar**: cada célula fala a própria palavra ao ser adicionada; o botão "Falar" fala a frase inteira (`text` unidos por espaço).
- **Persistência**: a frase fica salva em `localStorage` na chave `fala-sim:sentence`. (o prefixo `fala-sim:` é do nome antigo do app e fica assim de propósito: trocar apagaria os dados de quem já usa).
- **Imagens**: URL do ARASAAC montada por `pictogramUrl(id, settings)` (inclui `skin`/`hair` escolhidos); em caso de erro, cai para o emoji (ou 🖼️). O cache offline é feito pelo service worker.
- **Faixa núcleo**: `CORE` fica entre a frase e a prancha, igual em todas as pranchas (IDs no DOM: `core-<id>`). Palavras do núcleo não se repetem na prancha inicial (há teste).
- **Busca com caminho guiado**: a busca não pula para a palavra. Ela volta ao início e destaca (`.guide-next`) a categoria a tocar em cada prancha até a palavra; fora do caminho, destaca Início. O guia termina quando a palavra é tocada ou em "Parar".
- **Ajustes** (`fala-sim:settings` no localStorage): falar ao tocar, voz, velocidade, tom, colunas, pele e cabelo, proteção, manter a tela ligada, botão Enviar, tela cheia. Aplicados na hora, sem botão salvar.
- **Gramática** (ajuste "Ajuda com a gramática", ligado por padrão): ao entrar um verbo, conjuga pelo sujeito logo antes ("eu" + comer → "como"; "você"/"mamãe" → "come"; pula o "não") e pelo tempo ("ontem"/"já"/"antes" → passado; "amanhã"/"depois" → futuro). Registro falado: "a gente" = 3ª pessoa, futuro "vou comer", agora "estou comendo".
- **Enviar**: botão na barra de baixo (à esquerda de Buscar) que manda a frase pelo compartilhamento do sistema (Web Share: WhatsApp, SMS); sem ele, copia a frase. Pode ser desligado nos Ajustes (abre outro app, o que é uma saída em aparelho travado); desligado, o espaço fica vazio (`visibility: hidden`) para Buscar e Ajustes não mudarem de lugar.
- **Formas da palavra**: tocar numa palavra da frase abre os tempos do verbo, plural do substantivo ou feminino/plural da descrição, mais "Tirar da frase".
- **Organização das pranchas**: Início tem palavras núcleo (incluindo os verbos gostar, poder, ter, é, parar e dar, no fim) e as pastas principais (incluindo Descrições e Palavras de ligação); os assuntos (escola, brincar, rotina, animais, cores, roupas, transporte, trabalho e dinheiro, números) ficam em "Mais assuntos".
- **Gênero**: o ajuste "Fala de si como" troca rótulo e fala pelas variantes `fem` (cansado/cansada). A busca acha as duas formas.
- **Dicas do caminho guiado**: espera configurável (padrão 5 s) antes do destaque e três níveis: só texto ("fica em Início › Bebida"), destaque, destaque + fala. Evita dependência de dica.
- **Modo modelagem** (Ajustes → Ferramentas da fono): toques da fono acendem e falam a palavra, sem entrar na frase da pessoa; registrado como `modelo`.
- **Ocultar palavras** (Ajustes → Ferramentas da fono): a palavra oculta vira um espaço vazio (`.card-slot`) no mesmo lugar e some da busca. Chaves em `settings.hidden`.
- **Toque repetido**: ajuste para ignorar o segundo toque na mesma célula dentro de 0,3 a 1 s (tremor).
- **Registro de uso** (`fala-sim:usage`): desligado por padrão; guarda palavras, frases (com nº de símbolos), uso de dica e modelagem; relatório nos Ajustes (palavras diferentes, símbolos por frase, classes, mais usadas), exportação CSV e "Apagar registro". Dados de saúde: nunca enviar para fora do aparelho sem ação explícita.
- **Proteção**: com "Proteger os ajustes" ligado, o botão Ajustes só abre segurando 2 s (toque rápido mostra aviso). A seção de ajuda ensina Fixar app (Android) e Acesso Guiado (iOS).
- **Voz no iPhone**: o Safari só fala se a primeira fala for pedida dentro de um toque (`speech.ts` libera no primeiro toque) e fica mudo no modo silencioso, sem erro.

## Convenções

- TypeScript estrito; nada de `any`. Dependência nova só combinando antes, e sempre avaliando o peso no celular.
- Use `textContent` para conteúdo dinâmico (evita XSS); `innerHTML` só para limpar ou para markup fixo.
- Acessibilidade é requisito central:
  - alvos de toque grandes, alto contraste, fonte legível;
  - `aria-label` em botões, `aria-live` na barra de frase;
  - nada de ação que dependa só de hover, gesto complexo ou tempo curto;
  - feedback visual para cada toque.
- Cores e medidas ficam em variáveis CSS em `:root` (`--strip`, `--speak`, `--touch`, cores `--<classe>-c/-t` etc.); reutilize-as.
- O app precisa funcionar degradado: sem rede (emoji no lugar da imagem) e sem TTS (aviso via `toast`, frase ainda exibida).

## Referência: o que o TD Snap oferece (só como inspiração)

Resumo da [página do produto](https://www.tobiidynavox.com/pages/td-snap), para orientar o roteiro. Serve para entender **que tipo de recurso** um app de CAA maduro tem, não para copiar: os conjuntos de pranchas, nomes, layouts e símbolos deles são proprietários.

- **Conjuntos de pranchas por perfil**: vocabulário núcleo com pictogramas (linguagem e alfabetização), planejamento motor (palavra sempre no mesmo lugar), frases por tema, só texto (para quem lê), varredura (para quem usa acionador), afasia (adultos) e PODD (metodologia de terceiros, licença própria).
- **Ferramentas comuns**: personalização de tom de pele/cabelo dos pictogramas, editor de botões, busca de palavra que mostra o caminho até ela, apoios visuais (agenda, timer, roteiros), frases rápidas do dia a dia, backup na nuvem compartilhado com a equipe (família, terapeutas).
- **Voz**: muitas vozes sintéticas e voz gravada (do próprio usuário ou de um doador).
- **Acesso**: toque, olhar (eye gaze) e acionador (switch).
- **Público**: TEA, afasia, paralisia cerebral, ELA; famílias e profissionais.

O equivalente no Prosinha deve ser construído com recursos abertos: vocabulário núcleo montado a partir de listas abertas de palavras frequentes do português, pictogramas do ARASAAC e Web Speech/TTS nativo. Não reproduza os conjuntos de pranchas do TD Snap nem o PODD.

## Decisão de plataforma: web/PWA primeiro, Capacitor depois

**Decisão:** o Prosinha segue como web/PWA, que roda em qualquer celular barato e cobre a maior parte do valor. O empacotamento com Capacitor vem numa segunda fase, para o que o navegador não permite. Eye gaze (controle pelo olhar) fica **fora do escopo**.

**Travar o aparelho no app (para a criança não abrir YouTube etc.):** uma página web ou PWA **não consegue** impedir que o usuário saia dela; é uma restrição de segurança do navegador. Por isso, em três níveis:

1. **Recurso do sistema (agora, sem código):** o app ensina o cuidador a ativar:
   - Android, **Fixar app** (Configurações → Segurança → Fixação de apps). Para sair, é preciso segurar Voltar + Visão geral e digitar o PIN.
   - iPhone/iPad, **Acesso Guiado** (Ajustes → Acessibilidade → Acesso Guiado). Clique triplo no botão lateral; código para sair.
2. **No web (agora):** tela cheia (Fullscreen API), tela sempre acesa (Screen Wake Lock API) e **modo bloqueio interno**, para que a criança não edite pranchas nem entre nas configurações. Nada disso impede sair do app; só complementa o nível 1.
3. **Capacitor (fase 2):** no Android, modo travado nativo (*lock task*/*screen pinning*, saída com PIN do cuidador); num aparelho dedicado (*device owner*), quiosque completo. No iOS, travar sem MDM só pelo Acesso Guiado.

**O que a web cobre e o que não cobre:**

| Recurso | Na web |
|---|---|
| Pranchas, vocabulário núcleo, busca, frases rápidas, editor, apoios visuais | Sim |
| Offline | Sim (PWA). Peça `navigator.storage.persist()` para os dados não serem apagados pelo navegador |
| Acionador (switch) | Sim: acionadores Bluetooth aparecem como teclado; a varredura é lógica do app |
| Voz | Parcial: depende das vozes do aparelho. O Capacitor permite usar o TTS nativo, melhor e offline |
| Voz gravada da própria pessoa | Só frases gravadas (áudio); voz sintetizada a partir dela não |
| Eye gaze | Fora do escopo: rastrear o olhar pela câmera é impreciso; os aparelhos dedicados usam hardware próprio |
| Backup na nuvem com a equipe | Possível, mas exige um servidor (decisão futura) |

## Pendências conhecidas / próximos passos possíveis

Em ordem aproximada de ganho para o usuário por esforço:

- **Perfis por paciente**: ajustes, palavras ocultas e registro separados por pessoa (a fono usa um tablet com vários pacientes).
- **Modo adultos/afasia**: frases e temas adultos (consulta, remédio, dinheiro, trabalho), sem infantilização.
- **Teclado com previsão de palavras** (alfabetização e quem já soletra).
- **Mais assuntos**: comidas e bebidas regionais, casa (cômodos e objetos), clima, festas, esportes, emoções mais finas.
- **Retirada gradual da dica**: reduzir o nível automaticamente conforme a pessoa acerta sem ajuda.
- Editor de pranchas (adicionar/editar células sem mexer no código), persistido em `localStorage`/IndexedDB.
- **Apoios visuais**: agenda visual e "primeiro/depois" com os mesmos pictogramas.
- **Varredura com acionador**: destaque automático das células, seleção por tecla/acionador. Importante para paralisia cerebral e ELA.
- Playwright com perfis de celular + axe.
- **Fase 2, Capacitor:** modo travado nativo no Android e TTS nativo.
