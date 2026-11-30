/**
 * morfologia.ts — Formas das palavras em português do Brasil (lógica pura).
 *
 * Conjugação no registro falado do dia a dia: "a gente" e "você" usam a 3ª pessoa,
 * futuro com "ir + infinitivo" (vou comer) e "agora" com "estar + gerúndio"
 * (estou comendo). Plural e feminino para substantivos e descrições.
 */

/** Pessoa gramatical: eu / você-ele-ela-a gente / nós / vocês-eles-elas. */
export type Pessoa = '1s' | '3s' | '1p' | '3p';
export type Tempo = 'presente' | 'passado' | 'futuro' | 'agora' | 'infinitivo';

type Quatro = readonly [string, string, string, string]; // 1s, 3s, 1p, 3p
const IDX: Record<Pessoa, number> = { '1s': 0, '3s': 1, '1p': 2, '3p': 3 };

interface Irregular {
  presente?: Quatro;
  passado?: Quatro;
  gerundio?: string;
}

/** Verbos irregulares (ou com mudança de grafia) usados no app. */
const IRREGULARES: Record<string, Irregular> = {
  ser:     { presente: ['sou', 'é', 'somos', 'são'], passado: ['fui', 'foi', 'fomos', 'foram'] },
  estar:   { presente: ['estou', 'está', 'estamos', 'estão'], passado: ['estive', 'esteve', 'estivemos', 'estiveram'] },
  ter:     { presente: ['tenho', 'tem', 'temos', 'têm'], passado: ['tive', 'teve', 'tivemos', 'tiveram'] },
  ir:      { presente: ['vou', 'vai', 'vamos', 'vão'], passado: ['fui', 'foi', 'fomos', 'foram'] },
  fazer:   { presente: ['faço', 'faz', 'fazemos', 'fazem'], passado: ['fiz', 'fez', 'fizemos', 'fizeram'] },
  querer:  { presente: ['quero', 'quer', 'queremos', 'querem'], passado: ['quis', 'quis', 'quisemos', 'quiseram'] },
  poder:   { presente: ['posso', 'pode', 'podemos', 'podem'], passado: ['pude', 'pôde', 'pudemos', 'puderam'] },
  dar:     { presente: ['dou', 'dá', 'damos', 'dão'], passado: ['dei', 'deu', 'demos', 'deram'] },
  ver:     { presente: ['vejo', 'vê', 'vemos', 'veem'], passado: ['vi', 'viu', 'vimos', 'viram'] },
  vir:     { presente: ['venho', 'vem', 'vimos', 'vêm'], passado: ['vim', 'veio', 'viemos', 'vieram'], gerundio: 'vindo' },
  dizer:   { presente: ['digo', 'diz', 'dizemos', 'dizem'], passado: ['disse', 'disse', 'dissemos', 'disseram'] },
  trazer:  { presente: ['trago', 'traz', 'trazemos', 'trazem'], passado: ['trouxe', 'trouxe', 'trouxemos', 'trouxeram'] },
  saber:   { presente: ['sei', 'sabe', 'sabemos', 'sabem'], passado: ['soube', 'soube', 'soubemos', 'souberam'] },
  'pôr':   { presente: ['ponho', 'põe', 'pomos', 'põem'], passado: ['pus', 'pôs', 'pusemos', 'puseram'], gerundio: 'pondo' },
  ler:     { presente: ['leio', 'lê', 'lemos', 'leem'] },
  dormir:  { presente: ['durmo', 'dorme', 'dormimos', 'dormem'] },
  ouvir:   { presente: ['ouço', 'ouve', 'ouvimos', 'ouvem'] },
  pedir:   { presente: ['peço', 'pede', 'pedimos', 'pedem'] },
  sair:    { presente: ['saio', 'sai', 'saímos', 'saem'], passado: ['saí', 'saiu', 'saímos', 'saíram'] },
  cair:    { presente: ['caio', 'cai', 'caímos', 'caem'], passado: ['caí', 'caiu', 'caímos', 'caíram'] },
  sentir:  { presente: ['sinto', 'sente', 'sentimos', 'sentem'] },
  vestir:  { presente: ['visto', 'veste', 'vestimos', 'vestem'] },
  subir:   { presente: ['subo', 'sobe', 'subimos', 'sobem'] },
  doer:    { presente: ['doo', 'dói', 'doemos', 'doem'] },
  rir:     { presente: ['rio', 'ri', 'rimos', 'riem'], passado: ['ri', 'riu', 'rimos', 'riram'] },
  perder:  { presente: ['perco', 'perde', 'perdemos', 'perdem'] },
  conseguir: { presente: ['consigo', 'consegue', 'conseguimos', 'conseguem'] },
  seguir:  { presente: ['sigo', 'segue', 'seguimos', 'seguem'] },
};

/** Finais regulares: [presente, passado] × [1s, 3s, 1p, 3p]. */
const REGULAR: Record<'ar' | 'er' | 'ir', { presente: Quatro; passado: Quatro }> = {
  ar: { presente: ['o', 'a', 'amos', 'am'], passado: ['ei', 'ou', 'amos', 'aram'] },
  er: { presente: ['o', 'e', 'emos', 'em'], passado: ['i', 'eu', 'emos', 'eram'] },
  ir: { presente: ['o', 'e', 'imos', 'em'], passado: ['i', 'iu', 'imos', 'iram'] },
};

function grupo(inf: string): 'ar' | 'er' | 'ir' {
  if (inf.endsWith('ar')) return 'ar';
  if (inf.endsWith('er') || inf.endsWith('ôr') || inf.endsWith('or')) return 'er';
  return 'ir';
}

function presenteRegular(inf: string, p: Pessoa): string {
  const g = grupo(inf);
  let radical = inf.slice(0, -2);
  // -ear: passear → passeio, passeia, passeamos, passeiam
  if (inf.endsWith('ear') && p !== '1p') radical += 'i';
  // -cer → ço (conhecer → conheço); -ger/-gir → jo (proteger → protejo)
  if (p === '1s') {
    if (/[^s]cer$/.test(inf)) radical = radical.slice(0, -1) + 'ç';
    else if (/g(er|ir)$/.test(inf)) radical = radical.slice(0, -1) + 'j';
  }
  return radical + REGULAR[g].presente[IDX[p]];
}

function passadoRegular(inf: string, p: Pessoa): string {
  const g = grupo(inf);
  let radical = inf.slice(0, -2);
  // mudanças de grafia antes de "e": brinquei, peguei, abracei
  if (g === 'ar' && p === '1s') {
    if (radical.endsWith('c')) radical = radical.slice(0, -1) + 'qu';
    else if (radical.endsWith('g')) radical = radical.slice(0, -1) + 'gu';
    else if (radical.endsWith('ç')) radical = radical.slice(0, -1) + 'c';
  }
  return radical + REGULAR[g].passado[IDX[p]];
}

export function gerundio(inf: string): string {
  const irr = IRREGULARES[inf];
  if (irr?.gerundio) return irr.gerundio;
  return inf.slice(0, -1) + 'ndo'; // comer → comendo, ir → indo
}

/** Conjuga só o verbo (uma palavra). */
function conjugarVerbo(inf: string, p: Pessoa, t: Tempo): string {
  const irr = IRREGULARES[inf];
  switch (t) {
    case 'infinitivo': return inf;
    case 'presente': return irr?.presente?.[IDX[p]] ?? presenteRegular(inf, p);
    case 'passado': return irr?.passado?.[IDX[p]] ?? passadoRegular(inf, p);
    case 'futuro': {
      const vou = IRREGULARES.ir?.presente?.[IDX[p]] ?? 'vou';
      // "vou ir" é comum na fala, mas soa errado escrito; para "ir", o futuro é o próprio presente
      return inf === 'ir' ? vou : `${vou} ${inf}`;
    }
    case 'agora': {
      const estou = IRREGULARES.estar?.presente?.[IDX[p]] ?? 'estou';
      return `${estou} ${gerundio(inf)}`;
    }
  }
}

/**
 * Conjuga um verbo ou locução ("tomar banho", "ver TV"): só a primeira palavra
 * é conjugada; o resto é mantido.
 */
export function conjugar(locucao: string, pessoa: Pessoa, tempo: Tempo): string {
  const [verbo = '', ...resto] = locucao.trim().split(/\s+/);
  return [conjugarVerbo(verbo, pessoa, tempo), ...resto].join(' ');
}

export const TEMPOS: readonly { tempo: Tempo; nome: string }[] = [
  { tempo: 'presente', nome: 'agora / sempre' },
  { tempo: 'passado', nome: 'já passou' },
  { tempo: 'futuro', nome: 'vai acontecer' },
  { tempo: 'agora', nome: 'acontecendo agora' },
  { tempo: 'infinitivo', nome: 'palavra base' },
];

/** Todas as formas de um verbo para uma pessoa, sem repetições (ex.: "ir": vou = futuro). */
export function formasDoVerbo(locucao: string, pessoa: Pessoa): { tempo: Tempo; nome: string; texto: string }[] {
  const vistos = new Set<string>();
  const out: { tempo: Tempo; nome: string; texto: string }[] = [];
  for (const { tempo, nome } of TEMPOS) {
    const texto = conjugar(locucao, pessoa, tempo);
    if (vistos.has(texto)) continue;
    vistos.add(texto);
    out.push({ tempo, nome, texto });
  }
  return out;
}

// ── Sujeito e tempo a partir da frase ──

const SUJEITOS: Record<string, Pessoa> = {
  eu: '1s', 'você': '3s', ele: '3s', ela: '3s', 'a gente': '3s', 'nós': '1p',
  'vocês': '3p', eles: '3p', elas: '3p',
};

/** Pessoa de uma palavra que pode ser sujeito (pronome); null se não for. */
export function pessoaDoSujeito(texto: string): Pessoa | null {
  return SUJEITOS[texto.trim().toLowerCase()] ?? null;
}

const MARCAS_PASSADO = new Set(['ontem', 'já', 'antes', 'semana passada']);
const MARCAS_FUTURO = new Set(['amanhã', 'depois', 'mais tarde', 'semana que vem']);

/** Tempo sugerido por uma palavra de tempo (ontem → passado); null se não for marca. */
export function tempoDaMarca(texto: string): Tempo | null {
  const t = texto.trim().toLowerCase();
  if (MARCAS_PASSADO.has(t)) return 'passado';
  if (MARCAS_FUTURO.has(t)) return 'futuro';
  return null;
}

// ── Plural e feminino ──

const PLURAIS_IRREGULARES: Record<string, string> = {
  'pão': 'pães', 'mão': 'mãos', 'irmão': 'irmãos', 'cão': 'cães', 'alemão': 'alemães',
  'mês': 'meses', 'país': 'países', 'gás': 'gases',
  'papel': 'papéis', 'pastel': 'pastéis', 'anel': 'anéis', 'hotel': 'hotéis',
  'lençol': 'lençóis', 'farol': 'faróis', 'sol': 'sóis',
  'azul': 'azuis', 'fácil': 'fáceis', 'difícil': 'difíceis',
};

/** Palavras que não se flexionam (preposições dentro de locuções, etc.). */
const INVARIAVEIS = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'com', 'em', 'no', 'na', 'para', 'tv']);

function pluralPalavra(w: string): string {
  const lower = w.toLowerCase();
  if (INVARIAVEIS.has(lower)) return w;
  const irr = PLURAIS_IRREGULARES[lower];
  if (irr) return irr;
  if (/ão$/.test(w)) return w.slice(0, -2) + 'ões';            // feijão → feijões
  if (/[aeiouáéíóúâêôã]$/i.test(w)) return w + 's';            // bola → bolas
  if (/[rz]$/i.test(w)) return w + 'es';                       // flor → flores, luz → luzes
  if (/al$/i.test(w)) return w.slice(0, -1) + 'is';           // animal → animais
  if (/el$/i.test(w)) return w.slice(0, -2) + 'éis';          // papel → papéis
  if (/ol$/i.test(w)) return w.slice(0, -2) + 'óis';          // anzol → anzóis
  if (/ul$/i.test(w)) return w.slice(0, -1) + 'is';           // azul → azuis
  if (/il$/i.test(w)) return w.slice(0, -1) + 's';            // barril → barris
  if (/m$/i.test(w)) return w.slice(0, -1) + 'ns';            // homem → homens
  return w;                                                    // lápis, ônibus, tórax
}

/** Plural de uma palavra ou expressão ("chocolate quente" → "chocolates quentes"). */
export function plural(expr: string): string {
  return expr.split(/\s+/).map(pluralPalavra).join(' ');
}

/** Feminino de descrições terminadas em -o (cansado → cansada); null se não houver regra segura. */
export function feminino(palavra: string): string | null {
  if (/o$/.test(palavra)) return palavra.slice(0, -1) + 'a';
  if (/ês$/.test(palavra)) return palavra.slice(0, -2) + 'esa';
  return null;
}
