// Search Pixabay for hero-image candidates, skipping any image already used on the site.
// Downloads small previews so candidates can be reviewed by eye before picking one.
// Usage: node --env-file=.env scripts/pixabay-search.mjs "<query>" <preview-dir> [count]
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const KEY = process.env.PIXABAY_API_KEY;
if (!KEY) throw new Error('PIXABAY_API_KEY missing (put it in .env, never commit)');

const [query, previewDir, count = '8'] = process.argv.slice(2);
if (!query || !previewDir) {
  throw new Error('usage: pixabay-search.mjs "<query>" <preview-dir> [count]');
}

const registry = JSON.parse(await readFile('context/used-images.json', 'utf8'));
const used = new Set(
  registry.images.filter((i) => i.source === 'pixabay').map((i) => String(i.id)),
);

const res = await fetch(
  `https://pixabay.com/api/?key=${KEY}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&safesearch=true&min_width=1200&per_page=50`,
);
if (!res.ok) throw new Error(`search failed: ${res.status} ${await res.text()}`);
const { totalHits, hits } = await res.json();

const fresh = hits.filter((h) => !used.has(String(h.id))).slice(0, Number(count));
console.log(`"${query}": ${totalHits} total hits, ${hits.length} returned, ${fresh.length} unused shown`);

await mkdir(previewDir, { recursive: true });
for (const h of fresh) {
  const img = await fetch(h.webformatURL);
  await writeFile(`${previewDir}/${h.id}.jpg`, Buffer.from(await img.arrayBuffer()));
  console.log(`${h.id}\t${h.imageWidth}x${h.imageHeight}\t${h.user}\t${h.tags}`);
}
