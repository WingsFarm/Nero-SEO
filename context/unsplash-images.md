# Unsplash API - Sourcing Real Photos for NERO Blog Posts

How to pull real photography from the Unsplash API for NERO blog posts, when a real
photo (lifestyle shot, model, texture, material context) serves the post better than
an AI-generated image from `generate_image` (`src/tools/generate-image.ts`). End
state matches `context/image-guidelines.md`: a renamed file in
`context/posts/{slug}/images/` with Hebrew alt text, ready to paste into the post or
upload as the Shopify hero.

> **Use case split:** exact NERO product close-ups still come from NERO's own product
> photography or `generate_image`. Reach for Unsplash for *contextual* shots the
> brand doesn't have on hand - a model's outfit, a texture, an ocean/concrete
> background - that must still pass the visual bar in
> `context/image-guidelines.md` (dark, minimal, moody - not stock-photo bright).

---

## 0. Security - Keys Are Secret (READ FIRST)

- **Access Key** - used to call the API (search/download). Needed here.
- **Secret Key** - only for OAuth (acting as a user: upload, like). Not needed for
  this workflow.
- Both keys currently live in `.env` at the repo root (gitignored) - correct
  location. **Remove `UNSPLASH_SECRET_KEY` from `.env` if nothing uses it**; unused
  secrets are just extra exposure risk.
- Never put a key in a `.md`, `.ts`, or any tracked file. If a key is ever pasted
  into chat, a commit, or a log, rotate it at
  <https://unsplash.com/oauth/applications> - exposed keys are burned.

Load it in scripts the same way the project already loads env vars - Node reads
`.env` via `--env-file=.env` (no `dotenv` dependency needed):

```bash
node --env-file=.env scripts/fetch-unsplash.mjs "query" output-name slug
```

---

## 1. Register & Rate Limits

- App + keys: <https://unsplash.com/oauth/applications>.
- **Demo mode: 50 requests/hour.** Fine for occasional blog images; apply for
  production (5000/hour) if this becomes a regular part of the pipeline.
- Auth header on every call:
  ```
  Authorization: Client-ID <UNSPLASH_ACCESS_KEY>
  ```

---

## 2. Search for Photos

`GET https://api.unsplash.com/search/photos`

Key params: `query`, `per_page` (max 30), `orientation` (`landscape` for hero,
`squarish` for inline), `content_filter=high`.

```bash
curl -s "https://api.unsplash.com/search/photos?query=minimalist%20mens%20fashion%20dark&orientation=landscape&per_page=5&content_filter=high" \
  -H "Authorization: Client-ID $UNSPLASH_ACCESS_KEY"
```

Each result gives: `id`, `urls.raw`/`.regular`, `alt_description`, `links.download_location`
(needed in §4), `user.name` + `user.links.html` (attribution, §5).

> Search `query` is English. Pick the shot by eye against
> `context/image-guidelines.md` (dark background, moody lighting, minimal
> composition) - then write the **Hebrew** alt yourself (§6). Don't trust
> `alt_description`, and reject anything bright/stock-looking even if it matches the
> keyword.

---

## 3. Size & Format via the Dynamic URL

`urls.raw` accepts Imgix params - pull it already sized and as webp/jpg:

```
<urls.raw>&w=1792&fm=jpg&q=80&fit=crop
```

- `w=` - blog header ~1792 (matches `image-guidelines.md` header spec), inline body
  images ~1200.
- `fm=jpg` (or `fm=webp`) - `image-guidelines.md` accepts either; keep file size
  under 200 KB for hero images after compression.
- `q=80` - quality/size balance.

---

## 4. Trigger the Download Endpoint (REQUIRED)

Unsplash requires hitting the photo's `download_location` whenever a photo is
actually used - it credits the photographer, separate from fetching the image bytes.

```bash
curl -s "<links.download_location>" \
  -H "Authorization: Client-ID $UNSPLASH_ACCESS_KEY"
```

Skipping this risks the app's production access being revoked. Do it once per image
kept.

---

## 5. Attribution (REQUIRED)

Unsplash requires visible, linked credit to the photographer and Unsplash, with UTM:

```html
Photo by
<a href="https://unsplash.com/@USER?utm_source=nero-studio&utm_medium=referral" target="_blank" rel="noopener noreferrer">Name</a>
on
<a href="https://unsplash.com/?utm_source=nero-studio&utm_medium=referral" target="_blank" rel="noopener noreferrer">Unsplash</a>
```

NERO's hero image is uploaded via Shopify admin, not in the HTML body
(`SEO_Rules_Nero.md` §4.5) - so credit for a hero photo can't live inline in the post.
Keep a running note of which images came from Unsplash (e.g. a line in the post's
`context/posts/{slug}/` folder) so credit stays traceable even without an on-page
line; add the credit link near the image if it's used inline in the body instead of
as the hero.

---

## 6. Land It in the Post (per `context/image-guidelines.md`)

1. **Rename** to English, lowercase, hyphens, descriptive: `mens-layered-chains-dark.jpg`
   (never the Unsplash id).
2. Save to **`context/images/`** (flat - all Unsplash-sourced images go in this one
   folder, no per-post subfolder needed). Note: this is separate from
   `context/posts/{slug}/images/`, which `SEO_Rules_Nero.md` §9 reserves for
   AI-generated/product images.
3. **Hebrew alt** describing the image, natural sentence, primary keyword only where
   it fits - never forced (`image-guidelines.md`, `SEO_Rules_Nero.md` §9).
4. Do §4 (download trigger) + §5 (attribution note).
5. Add the `image_alt` (Hebrew) and note the source (Unsplash + photographer) when
   updating `posts-index.json` (`SEO_Rules_Nero.md` §7).

---

## 7. Script Pattern (Optional)

```bash
node --env-file=.env scripts/fetch-unsplash.mjs "minimalist mens jewelry dark background" mens-layered-chains-dark
```

```js
// scripts/fetch-unsplash.mjs
import { writeFile, mkdir } from 'node:fs/promises';

const KEY = process.env.UNSPLASH_ACCESS_KEY;
if (!KEY) throw new Error('UNSPLASH_ACCESS_KEY missing (put it in .env, never commit)');

const [query, outName] = process.argv.slice(2);
const auth = { Authorization: `Client-ID ${KEY}` };

// 1. search
const res = await fetch(
  `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&per_page=1&content_filter=high`,
  { headers: auth },
);
const [photo] = (await res.json()).results;
if (!photo) throw new Error(`no results for "${query}"`);

// 2. REQUIRED download trigger (§4)
await fetch(photo.links.download_location, { headers: auth });

// 3. fetch sized image (§3) and save into the flat images folder (§6)
const dir = `context/images`;
await mkdir(dir, { recursive: true });
const img = await fetch(`${photo.urls.raw}&w=1792&fm=jpg&q=80&fit=crop`);
await writeFile(`${dir}/${outName}.jpg`, Buffer.from(await img.arrayBuffer()));

// 4. attribution to record (§5)
console.log(`saved ${dir}/${outName}.jpg`);
console.log(`credit: Photo by ${photo.user.name} (${photo.user.links.html}) on Unsplash`);
```

Still: rename meaningfully, write Hebrew alt by hand, check it against
`image-guidelines.md`'s dark/moody bar before keeping it, and record the credit.

---

## 8. Checklist

- [ ] Real photo needed for context/lifestyle - not a substitute for NERO product
      shots (§0)
- [ ] `UNSPLASH_SECRET_KEY` removed from `.env` if unused; Access Key only (§0)
- [ ] Any exposed key rotated (§0)
- [ ] `Authorization: Client-ID` header on every call (§1)
- [ ] Rate limit respected (50/hr demo) (§1)
- [ ] Shot matches NERO's visual bar - dark, minimal, moody, not stock-bright
      (§2, `image-guidelines.md`)
- [ ] Image pulled sized (`w=1792` hero / `w=1200` inline), compressed (§3)
- [ ] **Download endpoint triggered** for each kept image (§4)
- [ ] **Attribution** recorded, with UTM links (§5)
- [ ] File renamed English, descriptive, saved to `context/images/` (flat) (§6)
- [ ] **Hebrew alt** written by hand, not `alt_description` (§6)
- [ ] `posts-index.json` updated with `image_alt` and image source note (§6)
