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

async function lookup(id: number): Promise<string[] | null> {
  const res = await fetch(`https://api.arasaac.org/api/pictograms/pt/${id}`);
  if (!res.ok) return null;
  const data = (await res.json()) as ArasaacPictogram;
  return data.keywords.map(k => k.keyword);
}

const results = await Promise.all(rows.map(async r => ({ ...r, keywords: await lookup(r.pic) })));

let missing = 0;
for (const r of results) {
  if (!r.keywords) missing++;
  const kw = r.keywords ? r.keywords.slice(0, 3).join(', ') : '✗ NÃO EXISTE';
  console.log(`${r.where.padEnd(24)} ${r.label.padEnd(18)} ${String(r.pic).padStart(6)}  ${kw}`);
}
console.log(`\n${results.length} pictogramas, ${missing} inexistentes.`);
process.exit(missing > 0 ? 1 : 0);
