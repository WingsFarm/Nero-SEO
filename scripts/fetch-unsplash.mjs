// Fetch a hero image from Unsplash for a NERO blog post.
// Usage: node --env-file=.env scripts/fetch-unsplash.mjs "<query>" <out-name> <slug>
import { writeFile, mkdir } from 'node:fs/promises';

const KEY = process.env.UNSPLASH_ACCESS_KEY;
if (!KEY) throw new Error('UNSPLASH_ACCESS_KEY missing (put it in .env, never commit)');

const [query, outName, slug] = process.argv.slice(2);
if (!query || !outName || !slug) {
  throw new Error('usage: fetch-unsplash.mjs "<query>" <out-name> <slug>');
}
const auth = { Authorization: `Client-ID ${KEY}` };

const searchRes = await fetch(
  `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&per_page=5&content_filter=high`,
  { headers: auth },
);
if (!searchRes.ok) throw new Error(`search failed: ${searchRes.status} ${await searchRes.text()}`);
const { results } = await searchRes.json();
if (!results?.length) throw new Error(`no results for "${query}"`);
const photo = results[0];

// REQUIRED: trigger download endpoint (credits photographer)
await fetch(photo.links.download_location, { headers: auth });

const dir = `context/posts/${slug}/images`;
await mkdir(dir, { recursive: true });
const imgRes = await fetch(`${photo.urls.raw}&w=1200&fm=jpg&q=65&fit=crop`);
const buf = Buffer.from(await imgRes.arrayBuffer());
await writeFile(`${dir}/${outName}.jpg`, buf);

console.log(`saved ${dir}/${outName}.jpg (${(buf.length / 1024).toFixed(1)} KB)`);
console.log(`photo id: ${photo.id}`);
console.log(`credit: Photo by ${photo.user.name} (${photo.user.links.html}?utm_source=nero-studio&utm_medium=referral) on Unsplash (https://unsplash.com/?utm_source=nero-studio&utm_medium=referral)`);
