/**
 * boards.ts — Estrutura de dados das pranchas (tipos em types.ts).
 *
 * `pic`   — ID do pictograma ARASAAC (https://api.arasaac.org/api/pictograms/{id})
 * `emoji` — fallback renderizado localmente (sem rede)
 * `text`  — texto falado pelo TTS
 * `label` — rótulo exibido no cartão
 * `board` — ID de sub-prancha (células que são categorias/navegação)
 * `pos`   — classe da palavra (cor); obrigatória em palavras, ausente em categorias
 * `fem`   — rótulo/fala no feminino, usados quando a pessoa fala de si no feminino
 *
 * LAYOUT CONGELADO: a pessoa aprende ONDE fica cada palavra (memória motora).
 * Não reordene células nem a faixa núcleo. Palavra nova vai para o FIM da prancha
 * ou para uma prancha nova; para introduzir aos poucos, use "ocultar palavras".
 */
import type { Boards, Cell } from './types';

/**
 * Vocabulário núcleo: faixa fixa visível em TODAS as pranchas, sempre na mesma
 * posição (memória motora). Não repita estas palavras na prancha inicial.
 */
export const CORE: Cell[] = [
  { id: 'eu',    text: 'eu',                  pic: 6632,  label: 'eu',    pos: 'pessoa' },
  { id: 'voce',  text: 'você',                pic: 2608,  label: 'você',  pos: 'pessoa' },
  { id: 'quero', text: 'eu quero',            pic: 5441,  label: 'quero', pos: 'verbo' },
  { id: 'nao',   text: 'não',                 pic: 5526,  label: 'não',   pos: 'negacao' },
  { id: 'mais',  text: 'mais',                pic: 3220,  label: 'mais',  pos: 'descritivo' },
  { id: 'ajuda', text: 'eu preciso de ajuda', pic: 32648, label: 'ajuda', pos: 'verbo' },
];

export const BOARDS: Boards = {
  root: {
    title: 'Início',
    cells: [
      { id: 'preciso',  text: 'eu preciso',         pic: 37160, label: 'preciso', pos: 'verbo' },
      { id: 'sim',      text: 'sim',                pic: 5584, label: 'sim', pos: 'social' },
      { id: 'oi',       text: 'olá',                pic: 6522, label: 'oi', pos: 'social' },
      { id: 'tchau',    text: 'tchau',              pic: 6028, label: 'tchau', pos: 'social' },
      { id: 'obrigado', text: 'obrigado',           pic: 8129, label: 'obrigado', pos: 'social', fem: { label: 'obrigada', text: 'obrigada' } },
      { id: 'banheiro', text: 'quero ir ao banheiro',pic: 2430, label: 'banheiro', pos: 'substantivo' },
      // núcleo ampliado: verbos, comentários e perguntas (não só pedidos)
      { id: 'ir',       text: 'ir',                 pic: 8142,  label: 'ir',       pos: 'verbo' },
      { id: 'fazer',    text: 'fazer',              pic: 32751, label: 'fazer',    pos: 'verbo' },
      { id: 'pegar',    text: 'pegar',              pic: 32773, label: 'pegar',    pos: 'verbo' },
      { id: 'olha',     text: 'olha!',              pic: 6564,  label: 'olha!',    pos: 'social' },
      { id: 'isso',     text: 'isso',               pic: 7091,  label: 'isso',     pos: 'pessoa' },
      { id: 'de-novo',  text: 'de novo',            pic: 37163, label: 'de novo',  pos: 'tempo' },
      { id: 'acabou',   text: 'acabou',             pic: 28429, label: 'acabou',   pos: 'tempo' },
      { id: 'legal',    text: 'legal!',             pic: 38564, label: 'legal!',   pos: 'descritivo' },
      { id: 'o-que',    text: 'o quê?',             pic: 22620, label: 'o quê?',   pos: 'pergunta' },
      { id: 'onde',     text: 'onde?',              pic: 7764,  label: 'onde?',    pos: 'pergunta' },
      { id: 'quem',     text: 'quem?',              pic: 9853,  label: 'quem?',    pos: 'pergunta' },
      { id: 'cat-frases', pic: 6517,   label: 'frases rápidas', emoji: '💬', board: 'frases' },
      { id: 'cat-comida', pic: 4610,    label: 'comida',        emoji: '🍎', board: 'comida' },
      { id: 'cat-bebida', pic: 4575,    label: 'bebida',        emoji: '🥛', board: 'bebida' },
      { id: 'cat-pessoas', pic: 2392,   label: 'pessoas',       emoji: '👨‍👩‍👧', board: 'pessoas' },
      { id: 'cat-sentir', pic: 11476,    label: 'como me sinto', emoji: '😊', board: 'sentimentos' },
      { id: 'cat-acoes', pic: 7297,     label: 'ações',         emoji: '🏃', board: 'acoes' },
      { id: 'cat-lugares', pic: 32598,   label: 'lugares',       emoji: '🏠', board: 'lugares' },
      { id: 'cat-objetos', pic: 11318,   label: 'objetos',       emoji: '📱', board: 'objetos' },
      { id: 'cat-tempo', pic: 3071,     label: 'tempo',         emoji: '🕒', board: 'tempo' },
      { id: 'cat-conversa', pic: 36544,  label: 'conversa',      emoji: '💬', board: 'conversa' },
      { id: 'cat-corpo', pic: 6473,      label: 'corpo e saúde', emoji: '🩺', board: 'corpo' },
    ],
  },

  frases: {
    title: 'Frases rápidas',
    cells: [
      { id: 'fr-dor',       text: 'estou com dor',         pic: 2367,  label: 'estou com dor',   pos: 'frase' },
      { id: 'fr-ajuda',     text: 'me ajuda, por favor',   pic: 32648, label: 'me ajuda',        pos: 'frase' },
      { id: 'fr-banheiro',  text: 'quero ir ao banheiro',  pic: 2430,  label: 'ir ao banheiro',  pos: 'frase' },
      { id: 'fr-para',      text: 'para!',                 pic: 7196,  label: 'para!',           pos: 'frase' },
      { id: 'fr-espera',    text: 'espera um pouco',       pic: 36914, label: 'espera',          pos: 'frase' },
      { id: 'fr-acabou',    text: 'acabou',                pic: 28429, label: 'acabou',          pos: 'frase' },
      { id: 'fr-fome',      text: 'estou com fome',        pic: 35559, label: 'estou com fome',  pos: 'frase' },
      { id: 'fr-sede',      text: 'estou com sede',        pic: 7273,  label: 'estou com sede',  pos: 'frase' },
      { id: 'fr-cansado',   text: 'estou cansado',         pic: 35537, label: 'estou cansado',   pos: 'frase', fem: { label: 'estou cansada', text: 'estou cansada' } },
      { id: 'fr-frio',      text: 'estou com frio',        pic: 4652,  label: 'estou com frio',  pos: 'frase' },
      { id: 'fr-nao-sei',   text: 'não sei',               pic: 7180,  label: 'não sei',         pos: 'frase' },
      { id: 'fr-nao-ent',   text: 'não entendi',           pic: 37827, label: 'não entendi',     pos: 'frase' },
      { id: 'fr-repetir',   text: 'pode repetir?',         pic: 11752, label: 'pode repetir?',   pos: 'frase' },
      { id: 'fr-sozinho',   text: 'quero ficar sozinho',   pic: 7076,  label: 'me deixa sozinho', pos: 'frase', fem: { label: 'me deixa sozinha', text: 'quero ficar sozinha' } },
      { id: 'fr-silencio',  text: 'silêncio, por favor',   pic: 5936,  label: 'silêncio',        pos: 'frase' },
    ],
  },

  comida: {
    title: 'Comida',
    cells: [
      { id: 'pao',       text: 'pão',         pic: 2494, label: 'pão', pos: 'substantivo' },
      { id: 'arroz',     text: 'arroz',       pic: 6911, label: 'arroz', pos: 'substantivo' },
      { id: 'feijao',    text: 'feijão',      pic: 3294, label: 'feijão', pos: 'substantivo' },
      { id: 'macarrao',  text: 'macarrão',    pic: 2455, label: 'macarrão', pos: 'substantivo' },
      { id: 'frango',    text: 'frango',      pic: 4952, label: 'frango', pos: 'substantivo' },
      { id: 'carne',     text: 'carne',       pic: 2316,  label: 'carne', pos: 'substantivo' },
      { id: 'ovo',       text: 'ovo',         pic: 2427,  label: 'ovo', pos: 'substantivo' },
      { id: 'queijo',    text: 'queijo',      pic: 2541,  label: 'queijo', pos: 'substantivo' },
      { id: 'banana',    text: 'banana',      pic: 2530, label: 'banana', pos: 'substantivo' },
      { id: 'maca',      text: 'maçã',        pic: 2462, label: 'maçã', pos: 'substantivo' },
      { id: 'bolo',      text: 'bolo',        pic: 2502, label: 'bolo', pos: 'substantivo' },
      { id: 'biscoito',  text: 'biscoito',    pic: 8295, label: 'biscoito', pos: 'substantivo' },
      { id: 'sopa',      text: 'sopa',        pic: 2573, label: 'sopa', pos: 'substantivo' },
      { id: 'salada',    text: 'salada',      pic: 8104, label: 'salada', pos: 'substantivo' },
      { id: 'sorvete',   text: 'sorvete',     pic: 35209, label: 'sorvete', pos: 'substantivo' },
      { id: 'mel',       text: 'mel',         pic: 2911, label: 'mel', pos: 'substantivo' },
    ],
  },

  bebida: {
    title: 'Bebida',
    cells: [
      { id: 'agua',        text: 'água',               pic: 32464, label: 'água', pos: 'substantivo' },
      { id: 'suco',        text: 'suco',               pic: 11461, label: 'suco', pos: 'substantivo' },
      { id: 'leite',       text: 'leite',              pic: 2445, label: 'leite', pos: 'substantivo' },
      { id: 'cafe',        text: 'café',               pic: 24479,  label: 'café', pos: 'substantivo' },
      { id: 'cha',         text: 'chá',                pic: 2429, label: 'chá', pos: 'substantivo' },
      { id: 'refri',       text: 'refrigerante',       pic: 4732, label: 'refrigerante', pos: 'substantivo' },
      { id: 'choco-quente',text: 'chocolate quente',   pic: 21326,  label: 'chocolate quente', pos: 'substantivo' },
      { id: 'vitamina',    text: 'vitamina',           pic: 32368, label: 'vitamina', pos: 'substantivo' },
    ],
  },

  pessoas: {
    title: 'Pessoas',
    cells: [
      { id: 'mae',    text: 'mamãe',      pic: 2458, label: 'mamãe', pos: 'pessoa' },
      { id: 'pai',    text: 'papai',      pic: 2497, label: 'papai', pos: 'pessoa' },
      { id: 'irmao',  text: 'irmão',      pic: 2423, label: 'irmão', pos: 'pessoa' },
      { id: 'irma',   text: 'irmã',       pic: 2422, label: 'irmã', pos: 'pessoa' },
      { id: 'avo',    text: 'avó',        pic: 23710, label: 'avó', pos: 'pessoa' },
      { id: 'avo2',   text: 'avô',        pic: 23718, label: 'avô', pos: 'pessoa' },
      { id: 'prof',   text: 'professora', pic: 2456, label: 'professora', pos: 'pessoa' },
      { id: 'medico', text: 'médico',     pic: 6561, label: 'médico', pos: 'pessoa' },
      { id: 'amigo',  text: 'amigo',      pic: 25790, label: 'amigo', pos: 'pessoa' },
      { id: 'eu',     text: 'eu',         pic: 6632, label: 'eu', pos: 'pessoa' },
    ],
  },

  sentimentos: {
    title: 'Como me sinto',
    cells: [
      { id: 'feliz',   text: 'feliz',           pic: 9907, label: 'feliz', pos: 'descritivo' },
      { id: 'triste',  text: 'triste',          pic: 35545, label: 'triste', pos: 'descritivo' },
      { id: 'bravo',   text: 'com raiva',        pic: 35539, label: 'com raiva', pos: 'descritivo' },
      { id: 'cansado', text: 'cansado',          pic: 35537, label: 'cansado', pos: 'descritivo', fem: { label: 'cansada', text: 'cansada' } },
      { id: 'doente',  text: 'me sinto doente',  pic: 3308,  label: 'doente', pos: 'descritivo' },
      { id: 'dor',     text: 'estou com dor',    pic: 2367, label: 'dor', pos: 'substantivo' },
      { id: 'medo',    text: 'com medo',         pic: 10261, label: 'com medo', pos: 'descritivo' },
      { id: 'amor',    text: 'amor',             pic: 8020, label: 'amor', pos: 'substantivo' },
      { id: 'calor',   text: 'estou com calor',  pic: 35561, label: 'com calor', pos: 'descritivo' },
      { id: 'frio',    text: 'estou com frio',   pic: 4652, label: 'com frio', pos: 'descritivo' },
      { id: 'nervoso', text: 'estou nervoso',    pic: 38930, label: 'nervoso', pos: 'descritivo', fem: { label: 'nervosa', text: 'estou nervosa' } },
      { id: 'entediado', text: 'estou entediado', pic: 35531, label: 'entediado', pos: 'descritivo', fem: { label: 'entediada', text: 'estou entediada' } },
    ],
  },

  acoes: {
    title: 'Ações',
    cells: [
      { id: 'comer',    text: 'comer',           pic: 6456, label: 'comer', pos: 'verbo' },
      { id: 'beber',    text: 'beber',           pic: 6061, label: 'beber', pos: 'verbo' },
      { id: 'dormir',   text: 'dormir',          pic: 6479, label: 'dormir', pos: 'verbo' },
      { id: 'brincar',  text: 'brincar',         pic: 23392, label: 'brincar', pos: 'verbo' },
      { id: 'ver-tv',   text: 'ver televisão',   pic: 29123, label: 'ver TV', pos: 'verbo' },
      { id: 'musica',   text: 'ouvir música',    pic: 2746, label: 'ouvir música', pos: 'verbo' },
      { id: 'estudar',  text: 'estudar',         pic: 6495, label: 'estudar', pos: 'verbo' },
      { id: 'passear',  text: 'passear',         pic: 29951, label: 'passear', pos: 'verbo' },
      { id: 'banho',    text: 'tomar banho',     pic: 6058, label: 'tomar banho', pos: 'verbo' },
      { id: 'ler',      text: 'ler',             pic: 7141, label: 'ler', pos: 'verbo' },
      { id: 'escrever', text: 'escrever',        pic: 2380, label: 'escrever', pos: 'verbo' },
      { id: 'abracar',  text: 'abraçar',         pic: 6023, label: 'abraçar', pos: 'verbo' },
    ],
  },

  lugares: {
    title: 'Lugares',
    cells: [
      { id: 'casa',     text: 'em casa',    pic: 6964, label: 'casa', pos: 'substantivo' },
      { id: 'escola',   text: 'na escola',  pic: 32446, label: 'escola', pos: 'substantivo' },
      { id: 'praia',    text: 'na praia',   pic: 30518, label: 'praia', pos: 'substantivo' },
      { id: 'parque',   text: 'no parque',  pic: 2859, label: 'parque', pos: 'substantivo' },
      { id: 'mercado',  text: 'no mercado', pic: 3389, label: 'mercado', pos: 'substantivo' },
      { id: 'hospital', text: 'no hospital',pic: 3116, label: 'hospital', pos: 'substantivo' },
      { id: 'rua',      text: 'na rua',     pic: 2299, label: 'rua', pos: 'substantivo' },
      { id: 'quarto',   text: 'no quarto',  pic: 5988, label: 'quarto', pos: 'substantivo' },
      { id: 'cozinha',  text: 'na cozinha', pic: 25966, label: 'cozinha', pos: 'substantivo' },
      { id: 'carro',    text: 'no carro',   pic: 2339, label: 'carro', pos: 'substantivo' },
    ],
  },

  objetos: {
    title: 'Objetos',
    cells: [
      { id: 'celular', text: 'celular',    pic: 25269, label: 'celular', pos: 'substantivo' },
      { id: 'tv',      text: 'televisão',  pic: 25498, label: 'televisão', pos: 'substantivo' },
      { id: 'livro',   text: 'livro',      pic: 25191, label: 'livro', pos: 'substantivo' },
      { id: 'bola',    text: 'bola',       pic: 3241,  label: 'bola', pos: 'substantivo' },
      { id: 'brinq',   text: 'brinquedo',  pic: 9813, label: 'brinquedo', pos: 'substantivo' },
      { id: 'cama',    text: 'cama',       pic: 25900, label: 'cama', pos: 'substantivo' },
      { id: 'cadeira', text: 'cadeira',    pic: 3155, label: 'cadeira', pos: 'substantivo' },
      { id: 'roupa',   text: 'roupa',      pic: 7233, label: 'roupa', pos: 'substantivo' },
      { id: 'oculos',  text: 'óculos',     pic: 3329, label: 'óculos', pos: 'substantivo' },
      { id: 'caneta',  text: 'caneta',     pic: 2282, label: 'caneta', pos: 'substantivo' },
    ],
  },

  tempo: {
    title: 'Tempo',
    cells: [
      { id: 'hoje',    text: 'hoje',        pic: 7131, label: 'hoje', pos: 'tempo' },
      { id: 'agora',   text: 'agora',       pic: 32747,  label: 'agora', pos: 'tempo' },
      { id: 'manha',   text: 'de manhã',    pic: 25704, label: 'de manhã', pos: 'tempo' },
      { id: 'tarde',   text: 'à tarde',     pic: 7268, label: 'à tarde', pos: 'tempo' },
      { id: 'noite',   text: 'à noite',     pic: 26997, label: 'à noite', pos: 'tempo' },
      { id: 'amanha',  text: 'amanhã',      pic: 38278, label: 'amanhã', pos: 'tempo' },
      { id: 'domingo', text: 'domingo',     pic: 37725, label: 'domingo', pos: 'tempo' },
      { id: 'verao',   text: 'verão',       pic: 5604, label: 'verão', pos: 'tempo' },
      { id: 'inverno', text: 'inverno',     pic: 5493, label: 'inverno', pos: 'tempo' },
      { id: 'sol',     text: 'sol',         pic: 7252,  label: 'sol', pos: 'substantivo' },
      { id: 'chuva',   text: 'chuva',       pic: 3123,  label: 'chuva', pos: 'substantivo' },
      { id: 'ferias',  text: 'férias',      pic: 39447, label: 'férias', pos: 'tempo' },
    ],
  },

  conversa: {
    title: 'Conversa',
    cells: [
      { id: 'tudo-bem',  text: 'tudo bem?',           pic: 5397, label: 'tudo bem?', pos: 'pergunta' },
      { id: 'tudo-bom',  text: 'tudo bom',            pic: 5397, label: 'tudo bom', pos: 'social' },
      { id: 'meu-nome',  text: 'meu nome é',          pic: 27357, label: 'meu nome é', pos: 'social' },
      { id: 'qual-nome', text: 'qual é o seu nome?',  pic: 7061,  label: 'qual seu nome?', pos: 'pergunta' },
      { id: 'como-vai',  text: 'como vai você?',      pic: 11597, label: 'como vai?', pos: 'pergunta' },
      { id: 'desculpa',  text: 'desculpa',            pic: 38360, label: 'desculpa', pos: 'social' },
      { id: 'por-favor', text: 'por favor',           pic: 8195, label: 'por favor', pos: 'social' },
      { id: 'gosto',     text: 'eu gosto',            pic: 37826, label: 'eu gosto', pos: 'verbo' },
      { id: 'nao-gosto', text: 'eu não gosto',        pic: 37825,  label: 'não gosto', pos: 'negacao' },
      { id: 'tenho',     text: 'eu tenho',            pic: 32761, label: 'eu tenho', pos: 'verbo' },
      { id: 'que-horas', text: 'que horas são?',      pic: 29175, label: 'que horas?', pos: 'pergunta' },
      { id: 'adeus',     text: 'até logo!',           pic: 6028, label: 'até logo!', pos: 'social' },
    ],
  },

  corpo: {
    title: 'Corpo e saúde',
    cells: [
      { id: 'cabeca',   text: 'cabeça',            pic: 2673,  label: 'cabeça',    pos: 'substantivo' },
      { id: 'barriga',  text: 'barriga',           pic: 2786,  label: 'barriga',   pos: 'substantivo' },
      { id: 'dente',    text: 'dente',             pic: 10267, label: 'dente',     pos: 'substantivo' },
      { id: 'ouvido',   text: 'ouvido',            pic: 39498, label: 'ouvido',    pos: 'substantivo' },
      { id: 'garganta', text: 'garganta',          pic: 3332,  label: 'garganta',  pos: 'substantivo' },
      { id: 'dor-c',    text: 'está doendo',       pic: 2367,  label: 'dói',       pos: 'verbo' },
      { id: 'machucou', text: 'eu me machuquei',   pic: 5484,  label: 'machucou',  pos: 'verbo' },
      { id: 'enjoado',  text: 'estou enjoado',     pic: 38405, label: 'enjoado',   pos: 'descritivo', fem: { label: 'enjoada', text: 'estou enjoada' } },
      { id: 'remedio',  text: 'remédio',           pic: 8163,  label: 'remédio',   pos: 'substantivo' },
      { id: 'medico-c', text: 'quero ir ao médico', pic: 6561, label: 'médico',    pos: 'substantivo' },
    ],
  },
};
