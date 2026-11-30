/**
 * boards.ts — Estrutura de dados das pranchas (tipos em types.ts).
 *
 * `pic`   — ID do pictograma ARASAAC (https://api.arasaac.org/api/pictograms/{id})
 * `emoji` — fallback renderizado localmente (sem rede)
 * `text`  — texto falado pelo TTS
 * `label` — rótulo exibido no cartão
 * `board` — ID de sub-prancha (células que são categorias/navegação)
 */
import type { Boards } from './types';

export const BOARDS: Boards = {
  root: {
    title: 'Início',
    cells: [
      { id: 'quero',    text: 'eu quero',          pic: 5441, label: 'quero' },
      { id: 'preciso',  text: 'eu preciso',         pic: 37160, label: 'preciso' },
      { id: 'nao',      text: 'não',                pic: 5526, label: 'não' },
      { id: 'sim',      text: 'sim',                pic: 5584, label: 'sim' },
      { id: 'oi',       text: 'olá',                pic: 6522, label: 'oi' },
      { id: 'tchau',    text: 'tchau',              pic: 6028, label: 'tchau' },
      { id: 'obrigado', text: 'obrigado',           pic: 8129, label: 'obrigado' },
      { id: 'mais',     text: 'mais',               pic: 3220, label: 'mais' },
      { id: 'ajuda',    text: 'eu preciso de ajuda',pic: 32648, label: 'ajuda' },
      { id: 'banheiro', text: 'quero ir ao banheiro',pic: 2430, label: 'banheiro' },
      { id: 'cat-comida',    label: 'comida',        emoji: '🍎', board: 'comida' },
      { id: 'cat-bebida',    label: 'bebida',        emoji: '🥛', board: 'bebida' },
      { id: 'cat-pessoas',   label: 'pessoas',       emoji: '👨‍👩‍👧', board: 'pessoas' },
      { id: 'cat-sentir',    label: 'como me sinto', emoji: '😊', board: 'sentimentos' },
      { id: 'cat-acoes',     label: 'ações',         emoji: '🏃', board: 'acoes' },
      { id: 'cat-lugares',   label: 'lugares',       emoji: '🏠', board: 'lugares' },
      { id: 'cat-objetos',   label: 'objetos',       emoji: '📱', board: 'objetos' },
      { id: 'cat-tempo',     label: 'tempo',         emoji: '🕒', board: 'tempo' },
      { id: 'cat-conversa',  label: 'conversa',      emoji: '💬', board: 'conversa' },
    ],
  },

  comida: {
    title: 'Comida',
    cells: [
      { id: 'pao',       text: 'pão',         pic: 2494, label: 'pão' },
      { id: 'arroz',     text: 'arroz',       pic: 6911, label: 'arroz' },
      { id: 'feijao',    text: 'feijão',      pic: 3294, label: 'feijão' },
      { id: 'macarrao',  text: 'macarrão',    pic: 2455, label: 'macarrão' },
      { id: 'frango',    text: 'frango',      pic: 4952, label: 'frango' },
      { id: 'carne',     text: 'carne',       pic: 2316,  label: 'carne' },
      { id: 'ovo',       text: 'ovo',         pic: 2427,  label: 'ovo' },
      { id: 'queijo',    text: 'queijo',      pic: 2541,  label: 'queijo' },
      { id: 'banana',    text: 'banana',      pic: 2530, label: 'banana' },
      { id: 'maca',      text: 'maçã',        pic: 2462, label: 'maçã' },
      { id: 'bolo',      text: 'bolo',        pic: 2502, label: 'bolo' },
      { id: 'biscoito',  text: 'biscoito',    pic: 8295, label: 'biscoito' },
      { id: 'sopa',      text: 'sopa',        pic: 2573, label: 'sopa' },
      { id: 'salada',    text: 'salada',      pic: 8104, label: 'salada' },
      { id: 'sorvete',   text: 'sorvete',     pic: 35209, label: 'sorvete' },
      { id: 'mel',       text: 'mel',         pic: 2911, label: 'mel' },
    ],
  },

  bebida: {
    title: 'Bebida',
    cells: [
      { id: 'agua',        text: 'água',               pic: 32464, label: 'água' },
      { id: 'suco',        text: 'suco',               pic: 11461, label: 'suco' },
      { id: 'leite',       text: 'leite',              pic: 2445, label: 'leite' },
      { id: 'cafe',        text: 'café',               pic: 24479,  label: 'café' },
      { id: 'cha',         text: 'chá',                pic: 2429, label: 'chá' },
      { id: 'refri',       text: 'refrigerante',       pic: 4732, label: 'refrigerante' },
      { id: 'choco-quente',text: 'chocolate quente',   pic: 21326,  label: 'chocolate quente' },
      { id: 'vitamina',    text: 'vitamina',           pic: 32368, label: 'vitamina' },
    ],
  },

  pessoas: {
    title: 'Pessoas',
    cells: [
      { id: 'mae',    text: 'mamãe',      pic: 2458, label: 'mamãe' },
      { id: 'pai',    text: 'papai',      pic: 2497, label: 'papai' },
      { id: 'irmao',  text: 'irmão',      pic: 2423, label: 'irmão' },
      { id: 'irma',   text: 'irmã',       pic: 2422, label: 'irmã' },
      { id: 'avo',    text: 'avó',        pic: 23710, label: 'avó' },
      { id: 'avo2',   text: 'avô',        pic: 23718, label: 'avô' },
      { id: 'prof',   text: 'professora', pic: 2456, label: 'professora' },
      { id: 'medico', text: 'médico',     pic: 6561, label: 'médico' },
      { id: 'amigo',  text: 'amigo',      pic: 25790, label: 'amigo' },
      { id: 'eu',     text: 'eu',         pic: 6632, label: 'eu' },
    ],
  },

  sentimentos: {
    title: 'Como me sinto',
    cells: [
      { id: 'feliz',   text: 'feliz',           pic: 9907, label: 'feliz' },
      { id: 'triste',  text: 'triste',          pic: 35545, label: 'triste' },
      { id: 'bravo',   text: 'com raiva',        pic: 35539, label: 'com raiva' },
      { id: 'cansado', text: 'cansado',          pic: 35537, label: 'cansado' },
      { id: 'doente',  text: 'me sinto doente',  pic: 3308,  label: 'doente' },
      { id: 'dor',     text: 'estou com dor',    pic: 2367, label: 'dor' },
      { id: 'medo',    text: 'com medo',         pic: 10261, label: 'com medo' },
      { id: 'amor',    text: 'amor',             pic: 8020, label: 'amor' },
      { id: 'calor',   text: 'estou com calor',  pic: 35561, label: 'com calor' },
      { id: 'frio',    text: 'estou com frio',   pic: 4652, label: 'com frio' },
    ],
  },

  acoes: {
    title: 'Ações',
    cells: [
      { id: 'comer',    text: 'comer',           pic: 6456, label: 'comer' },
      { id: 'beber',    text: 'beber',           pic: 6061, label: 'beber' },
      { id: 'dormir',   text: 'dormir',          pic: 6479, label: 'dormir' },
      { id: 'brincar',  text: 'brincar',         pic: 23392, label: 'brincar' },
      { id: 'ver-tv',   text: 'ver televisão',   pic: 29123, label: 'ver TV' },
      { id: 'musica',   text: 'ouvir música',    pic: 2746, label: 'ouvir música' },
      { id: 'estudar',  text: 'estudar',         pic: 6495, label: 'estudar' },
      { id: 'passear',  text: 'passear',         pic: 29951, label: 'passear' },
      { id: 'banho',    text: 'tomar banho',     pic: 6058, label: 'tomar banho' },
      { id: 'ler',      text: 'ler',             pic: 7141, label: 'ler' },
      { id: 'escrever', text: 'escrever',        pic: 2380, label: 'escrever' },
      { id: 'abracar',  text: 'abraçar',         pic: 6023, label: 'abraçar' },
    ],
  },

  lugares: {
    title: 'Lugares',
    cells: [
      { id: 'casa',     text: 'em casa',    pic: 6964, label: 'casa' },
      { id: 'escola',   text: 'na escola',  pic: 32446, label: 'escola' },
      { id: 'praia',    text: 'na praia',   pic: 30518, label: 'praia' },
      { id: 'parque',   text: 'no parque',  pic: 2859, label: 'parque' },
      { id: 'mercado',  text: 'no mercado', pic: 3389, label: 'mercado' },
      { id: 'hospital', text: 'no hospital',pic: 3116, label: 'hospital' },
      { id: 'rua',      text: 'na rua',     pic: 2299, label: 'rua' },
      { id: 'quarto',   text: 'no quarto',  pic: 5988, label: 'quarto' },
      { id: 'cozinha',  text: 'na cozinha', pic: 25966, label: 'cozinha' },
      { id: 'carro',    text: 'no carro',   pic: 2339, label: 'carro' },
    ],
  },

  objetos: {
    title: 'Objetos',
    cells: [
      { id: 'celular', text: 'celular',    pic: 25269, label: 'celular' },
      { id: 'tv',      text: 'televisão',  pic: 25498, label: 'televisão' },
      { id: 'livro',   text: 'livro',      pic: 25191, label: 'livro' },
      { id: 'bola',    text: 'bola',       pic: 3241,  label: 'bola' },
      { id: 'brinq',   text: 'brinquedo',  pic: 9813, label: 'brinquedo' },
      { id: 'cama',    text: 'cama',       pic: 25900, label: 'cama' },
      { id: 'cadeira', text: 'cadeira',    pic: 3155, label: 'cadeira' },
      { id: 'roupa',   text: 'roupa',      pic: 7233, label: 'roupa' },
      { id: 'oculos',  text: 'óculos',     pic: 3329, label: 'óculos' },
      { id: 'caneta',  text: 'caneta',     pic: 2282, label: 'caneta' },
    ],
  },

  tempo: {
    title: 'Tempo',
    cells: [
      { id: 'hoje',    text: 'hoje',        pic: 7131, label: 'hoje' },
      { id: 'agora',   text: 'agora',       pic: 32747,  label: 'agora' },
      { id: 'manha',   text: 'de manhã',    pic: 25704, label: 'de manhã' },
      { id: 'tarde',   text: 'à tarde',     pic: 7268, label: 'à tarde' },
      { id: 'noite',   text: 'à noite',     pic: 26997, label: 'à noite' },
      { id: 'amanha',  text: 'amanhã',      pic: 38278, label: 'amanhã' },
      { id: 'domingo', text: 'domingo',     pic: 37725, label: 'domingo' },
      { id: 'verao',   text: 'verão',       pic: 5604, label: 'verão' },
      { id: 'inverno', text: 'inverno',     pic: 5493, label: 'inverno' },
      { id: 'sol',     text: 'sol',         pic: 7252,  label: 'sol' },
      { id: 'chuva',   text: 'chuva',       pic: 3123,  label: 'chuva' },
      { id: 'ferias',  text: 'férias',      pic: 39447, label: 'férias' },
    ],
  },

  conversa: {
    title: 'Conversa',
    cells: [
      { id: 'tudo-bem',  text: 'tudo bem?',           pic: 5397, label: 'tudo bem?' },
      { id: 'tudo-bom',  text: 'tudo bom',            pic: 5397, label: 'tudo bom' },
      { id: 'meu-nome',  text: 'meu nome é',          pic: 27357, label: 'meu nome é' },
      { id: 'qual-nome', text: 'qual é o seu nome?',  pic: 7061,  label: 'qual seu nome?' },
      { id: 'como-vai',  text: 'como vai você?',      pic: 11597, label: 'como vai?' },
      { id: 'desculpa',  text: 'desculpa',            pic: 38360, label: 'desculpa' },
      { id: 'por-favor', text: 'por favor',           pic: 8195, label: 'por favor' },
      { id: 'gosto',     text: 'eu gosto',            pic: 37826, label: 'eu gosto' },
      { id: 'nao-gosto', text: 'eu não gosto',        pic: 37825,  label: 'não gosto' },
      { id: 'tenho',     text: 'eu tenho',            pic: 32761, label: 'eu tenho' },
      { id: 'que-horas', text: 'que horas são?',      pic: 29175, label: 'que horas?' },
      { id: 'adeus',     text: 'até logo!',           pic: 6028, label: 'até logo!' },
    ],
  },
};
