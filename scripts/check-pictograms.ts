/**
 * Confere se todo `pic` de src/boards.ts existe no ARASAAC e lista as palavras-chave
 * de cada um ao lado do rótulo da célula, para revisão humana.
 *
 * Uso: npm run check:pics   (precisa de internet; sai com código 1 se algum ID não existir)
 */
import { BOARDS, CORE } from '../src/boards.ts';

interface ArasaacPictogram {
  _id: number;
  keywords: { keyword: string }[];
}

const rows: { where: string; label: string; pic: number }[] = CORE.flatMap(c => (c.pic === undefined ? [] : [{ where: `nucleo/${c.id}`, label: c.label, pic: c.pic }]));
for (const [boardId, board] of Object.entries(BOARDS)) {
  for (const cell of board.cells) {
    if (cell.pic !== undefined) rows.push({ where: `${boardId}/${cell.id}`, label: cell.label, pic: cell.pic });
  }
}

const cache = new Map<number, Promise<string[] | null>>();

async function fetchKeywords(id: number, tries = 3): Promise<string[] | null> {
  try {
    const res = await fetch(`https://api.arasaac.org/api/pictograms/pt/${id}`, { signal: AbortSignal.timeout(20000) });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as ArasaacPictogram;
    return data.keywords.map(k => k.keyword);
  } catch (err) {
    if (tries > 1) return fetchKeywords(id, tries - 1);
    throw err;
  }
}

/** O mesmo ID usado em várias células é consultado uma vez só. */
function lookup(id: number): Promise<string[] | null> {
  if (!cache.has(id)) cache.set(id, fetchKeywords(id));
  return cache.get(id) as Promise<string[] | null>;
}

// Poucas requisições por vez: a API do ARASAAC recusa rajadas grandes.
const CONCURRENCY = 8;
const results: (typeof rows[number] & { keywords: string[] | null })[] = new Array(rows.length);
let next = 0;
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (next < rows.length) {
    const i = next++;
    const row = rows[i] as typeof rows[number];
    results[i] = { ...row, keywords: await lookup(row.pic) };
  }
}));

let missing = 0;
for (const r of results) {
  if (!r.keywords) missing++;
  const kw = r.keywords ? r.keywords.slice(0, 3).join(', ') : '✗ NÃO EXISTE';
  console.log(`${r.where.padEnd(24)} ${r.label.padEnd(18)} ${String(r.pic).padStart(6)}  ${kw}`);
}
console.log(`\n${results.length} pictogramas, ${missing} inexistentes.`);
process.exit(missing > 0 ? 1 : 0);
