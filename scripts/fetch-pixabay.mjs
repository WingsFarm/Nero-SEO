// Fetch a hero image from Pixabay for a NERO blog post (fallback when Unsplash is rate-limited).
// Usage: node --env-file=.env scripts/fetch-pixabay.mjs "<query>" <out-name> <slug>
import { writeFile, mkdir } from 'node:fs/promises';

const KEY = process.env.PIXABAY_API_KEY;
if (!KEY) throw new Error('PIXABAY_API_KEY missing (put it in .env, never commit)');

const [query, outName, slug] = process.argv.slice(2);
if (!query || !outName || !slug) {
  throw new Error('usage: fetch-pixabay.mjs "<query>" <out-name> <slug>');
}

const res = await fetch(
  `https://pixabay.com/api/?key=${KEY}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&safesearch=true&per_page=5`,
);
if (!res.ok) throw new Error(`search failed: ${res.status} ${await res.text()}`);
const { hits } = await res.json();
if (!hits?.length) throw new Error(`no results for "${query}"`);
const photo = hits[0];

const img = await fetch(photo.largeImageURL);
const buf = Buffer.from(await img.arrayBuffer());

const dir = `context/posts/${slug}/images`;
await mkdir(dir, { recursive: true });
await writeFile(`${dir}/${outName}.jpg`, buf);

console.log(`saved ${dir}/${outName}.jpg (${(buf.length / 1024).toFixed(1)} KB)`);
console.log(`pixabay id: ${photo.id}`);
console.log(`credit (optional): Image by ${photo.user} on Pixabay (${photo.pageURL})`);
