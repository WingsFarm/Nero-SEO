// Download a chosen Pixabay image as a NERO blog hero and record it in context/used-images.json.
// Refuses any Pixabay ID (or identical file) already used on the site, so no image repeats.
// Pick the ID first with scripts/pixabay-search.mjs.
// Usage: node --env-file=.env scripts/fetch-pixabay.mjs <pixabay-id> <out-name> <slug>
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const KEY = process.env.PIXABAY_API_KEY;
if (!KEY) throw new Error('PIXABAY_API_KEY missing (put it in .env, never commit)');

const [id, outName, slug] = process.argv.slice(2);
if (!/^\d+$/.test(id ?? '') || !outName || !slug) {
  throw new Error('usage: fetch-pixabay.mjs <pixabay-id> <out-name> <slug>');
}

const REGISTRY = 'context/used-images.json';
const registry = JSON.parse(await readFile(REGISTRY, 'utf8'));
const prior = registry.images.find((i) => i.source === 'pixabay' && String(i.id) === id);
if (prior) throw new Error(`pixabay ${id} already used on post "${prior.post}" - pick another`);

const res = await fetch(`https://pixabay.com/api/?key=${KEY}&id=${id}`);
if (!res.ok) throw new Error(`lookup failed: ${res.status} ${await res.text()}`);
const photo = (await res.json()).hits?.[0];
if (!photo) throw new Error(`pixabay id ${id} not found`);

const imgRes = await fetch(photo.largeImageURL);
const buf = Buffer.from(await imgRes.arrayBuffer());
// Throttled downloads return a short text body, not an image: refuse anything that is not a JPEG.
if (!imgRes.ok || buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error(`not a JPEG (HTTP ${imgRes.status}, ${buf.length} bytes) - wait and retry`);
const md5 = createHash('md5').update(buf).digest('hex');

// Guard against the same file arriving under another source/ID. Registry md5 is of the
// original download (saved files may be recompressed afterwards), so check both.
const sameMd5 = registry.images.find((i) => i.md5 === md5);
if (sameMd5) throw new Error(`identical file already used on post "${sameMd5.post}"`);
for (const post of await readdir('context/posts')) {
  const dir = join('context/posts', post, 'images');
  const files = await readdir(dir).catch(() => []);
  for (const f of files.filter((f) => /\.(jpe?g|webp|png)$/i.test(f))) {
    if (createHash('md5').update(await readFile(join(dir, f))).digest('hex') === md5) {
      throw new Error(`identical file already used: ${dir}/${f}`);
    }
  }
}

const dir = `context/posts/${slug}/images`;
await mkdir(dir, { recursive: true });
const file = `${outName}.jpg`;
await writeFile(`${dir}/${file}`, buf);

registry.images.push({
  source: 'pixabay',
  id: photo.id,
  post: slug,
  file,
  credit: `${photo.user} (pixabay user ${photo.user_id})`,
  page: photo.pageURL,
  md5,
  added: new Date().toISOString().slice(0, 10),
});
await writeFile(REGISTRY, JSON.stringify(registry, null, 2) + '\n');

await writeFile(
  `${dir}/SOURCE.txt`,
  `Hero image (final):\nImage by ${photo.user} (https://pixabay.com/users/${photo.user}-${photo.user_id}/) from Pixabay (https://pixabay.com/)\nPixabay photo id: ${photo.id}\nPage: ${photo.pageURL}\nSaved: ${file} (${(buf.length / 1024).toFixed(1)} KB, ${photo.imageWidth}x${photo.imageHeight} original, largeImageURL)\nLicense: Pixabay Content License\n`,
  { flag: 'a' },
);

console.log(`saved ${dir}/${file} (${(buf.length / 1024).toFixed(1)} KB), registered pixabay ${photo.id}`);
