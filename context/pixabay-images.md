# Pixabay API - Fetching Images for the Template

> **NERO workflow (current, use this):** never repeat an image on the site.
> 1. `node --env-file=.env scripts/pixabay-search.mjs "<query>" <preview-dir>` - lists unused candidates
>    (skips IDs in `context/used-images.json`) and saves previews to review by eye.
> 2. `node --env-file=.env scripts/fetch-pixabay.mjs <pixabay-id> <slug>-hero <slug>` - refuses any ID or
>    identical file already used, saves to `context/posts/<slug>/images/`, appends to
>    `context/used-images.json` and the post's `SOURCE.txt`.
> 3. Compress to < 200 KB (ffmpeg `-q:v 4..8`), write Hebrew alt by hand.

How to pull images from the Pixabay **API** (search, pick, download, localize) into
this template. End state same as `docs/image-rules.md`: renamed, compressed
**`public/*.webp`** with Hebrew alt text. API is just the sourcing step.

**General template doc.** Trade-neutral; examples use placeholder locksmith.

> **This is the API workflow.** For one-off image, manual path in
> `docs/image-rules.md` faster. Use API when scripting many images or automating
> guide/service covers.

---

## 0. Security - Keys Are Secret (READ FIRST)

- **API Key** - one key, used to call the API (search/fetch). No OAuth, no secret
  pair.
- **Never commit keys.** Goes in **`.env`** (already gitignored). Never in a `.md`,
  `.astro`, `astro.config.mjs`, `site.config.ts`, or any tracked file.
- If key ever pasted into chat, commit, or log, **rotate it** at
  <https://pixabay.com/api/docs/> (account API settings). Exposed = burned.

`.env` (create at repo root, not committed):
```bash
PIXABAY_API_KEY=your_api_key_here
```

Load it: Node 22 (`engines` in `package.json`) reads `.env` natively with
`node --env-file=.env script.mjs`. No `dotenv` dependency needed.

---

## 1. Register & Rate Limits

- Key: <https://pixabay.com/api/docs/> (sign up, key shown on docs page while
  logged in).
- **Rate limit: 100 requests/60s**, up to 5000 requests/day.
- Key passed as query param on every call (no header):
  ```
  https://pixabay.com/api/?key=<PIXABAY_API_KEY>&...
  ```

---

## 2. Search for Photos

`GET https://pixabay.com/api/`

Key params: `q` (URL-encoded, max 100 chars), `image_type=photo`, `orientation`
(`horizontal`/`vertical`), `category` (e.g. `buildings`), `min_width`, `min_height`,
`safesearch=true`, `per_page` (3-200, default 20), `lang=en` (search terms; `q`
itself is English-biased like Unsplash).

```bash
curl -s "https://pixabay.com/api/?key=$PIXABAY_API_KEY&q=locksmith%20door&image_type=photo&orientation=horizontal&safesearch=true&per_page=5"
```

Each hit gives: `id`, `pageURL`, `largeImageURL` (~1280px, use this), `imageURL`
(original, needs higher-tier key access for some accounts), `webformatURL` (~640px
preview), `tags`, `user`, `user_id`.

> `q` is English. Pick shot by eye, then write **Hebrew** alt yourself (§5) - don't
> trust `tags`.

---

## 3. Size & Format

Pixabay does **not** offer on-the-fly dynamic resizing (no Imgix-style params).
`largeImageURL` is fixed at ~1280px wide JPG. Fetch it, then convert/compress to
`.webp` locally (per `image-rules.md`) - this step is **not** optional here like it
sometimes is with Unsplash's `&fm=webp`.

- Hero images: `largeImageURL` (~1280px) usually enough; upscale not needed.
- If a larger original is required and account has access, `imageURL` gives full
  res - most keys are capped to `largeImageURL`.

---

## 4. No Download-Trigger Endpoint

Unlike Unsplash, Pixabay has **no required "download location" ping**. Fetching
`largeImageURL` directly is the whole download step. Nothing else to call.

---

## 5. Attribution (Not Required, but Good Practice)

Pixabay content is released under the **Pixabay Content License** - free for
commercial use, **no attribution legally required**. Still, crediting costs nothing
and is good practice:

```html
Image by <a href="https://pixabay.com/users/USER-USER_ID/">User</a> from
<a href="https://pixabay.com/">Pixabay</a>
```

Optional - skip if it clutters the page. Do not treat as a compliance requirement
like Unsplash's §5.

---

## 6. Land It in the Template (per `image-rules.md`)

Sourcing is API; file rules unchanged:

1. **Rename** to English, lowercase, hyphens, descriptive: `hero-lockout.webp`
   (never the Pixabay id).
2. Save to **`public/`**, converted to `.webp` (§3 - conversion required, no
   `fm=webp` shortcut).
3. Reference by root-relative path: `src="/hero-lockout.webp"`.
4. **Hebrew alt** describing the image (not `tags`), under ~125 chars, no
   "תמונה של" prefix (`image-rules.md` §3):
   ```astro
   <img src="/hero-lockout.webp" alt="מנעולן פותח דלת נעולה בכניסה לדירה" />
   ```
5. Optionally do §5 (attribution).

For a per-guide cover, add a `cover` field to the schema first (`content.config.ts`),
same as noted in `image-rules.md` §4.

---

## 7. Script Pattern (Optional)

Fetch → convert-to-webp → save to `public/` in one script. Place in `scripts/`
(alongside `fetch-unsplash.mjs`), run with the env file:

```bash
node --env-file=.env scripts/fetch-pixabay.mjs "locksmith door" hero-lockout
```

```js
// scripts/fetch-pixabay.mjs
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const KEY = process.env.PIXABAY_API_KEY;
if (!KEY) throw new Error('PIXABAY_API_KEY missing (put it in .env, never commit)');

const [query, outName] = process.argv.slice(2);

// 1. search
const res = await fetch(
  `https://pixabay.com/api/?key=${KEY}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&safesearch=true&per_page=3`,
);
const { hits } = await res.json();
const photo = hits[0];
if (!photo) throw new Error(`no results for "${query}"`);

// 2. fetch (no download-trigger endpoint needed, §4)
const img = await fetch(photo.largeImageURL);
const buf = Buffer.from(await img.arrayBuffer());

// 3. convert to webp (§3 - required, Pixabay gives JPG only)
const webp = await sharp(buf).webp({ quality: 75 }).toBuffer();
await writeFile(`public/${outName}.webp`, webp);

// 4. attribution to record (§5, optional)
console.log(`saved public/${outName}.webp`);
console.log(`credit (optional): Image by ${photo.user} on Pixabay (${photo.pageURL})`);
```

Still: rename meaningfully, write Hebrew alt by hand.

---

## 8. Checklist

- [ ] Key in `.env` only, never committed (§0)
- [ ] Any exposed key **rotated** (§0)
- [ ] `key=` query param on every call (§1)
- [ ] Rate limit respected (100/60s, 5000/day) (§1)
- [ ] `safesearch=true` set on search (§2)
- [ ] Image **converted to `.webp`** locally - no dynamic format param exists (§3)
- [ ] File renamed English `.webp`, in `public/`, root-relative ref (§6)
- [ ] **Hebrew alt** written by hand, not `tags` (§6)
