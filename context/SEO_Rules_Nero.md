# SEO Rules - NERO Studio (Men's Jewelry, Shopify)

> **Scope:** Hebrew blog on a Shopify store selling minimalist men's jewelry (316L stainless steel). URL slugs in English. Content fully in Hebrew. Goal: rank blog posts for Hebrew style/jewelry intent and funnel readers into the right collection/product page.
>
> **Status:** No Google Search Console history available yet. Until GSC data is connected, the priorities below are content + structure + internal linking. Re-prioritize once impression/CTR data exists.

---

## 1. Meta Title Formula - Max 60 Characters

**Required format for every blog post:**
```
[Primary keyword in Hebrew] | NERO STUDIO
```

| ✅ Correct | ❌ Wrong |
|-----------|---------|
| תכשיטים לגברים וביטחון עצמי: למה זה עובד? \| NERO STUDIO | תכשיטים יפים |
| איך לשלב שרשראות לגברים - מדריך layering \| NERO STUDIO | טיפים לסטייל |
| פלדת 316L: למה זו פלדת התכשיטים המובילה \| NERO STUDIO | החומר הכי טוב |

**Rules:**
- Brand suffix always `| NERO STUDIO` - last position.
- Primary keyword in the first 40 characters (Hebrew is wider in pixels; 60 chars is a hard ceiling, not a target).
- One colon max. No double pipes. No emojis. No exclamation marks unless the keyword itself is a question.
- Never reuse a title across two posts.

---

## 2. Meta Description - 140–160 Characters, Hebrew, Soft CTA

Every meta description must:
- Be 140–160 characters (Hebrew renders narrower on desktop - closer to 160 is fine).
- State a concrete benefit or hook, not a summary of the post.
- End with a soft, brand-aligned action line. NERO is not a discount brand - no urgency.

**Approved CTA phrasings (soft only):**
- `גלה את הקולקציה`
- `קרא את המדריך`
- `הכר את הסגנון`
- `ראה את הפריטים`

**Banned phrasings:**
- `קנה עכשיו` / `מהר לפני שאוזל`
- `הנחה`, `מבצע`, `דחוף`
- Anything resembling an ad.

**Template:**
```
[1 sentence hook on the problem/topic]. [1 sentence on what the reader will learn or gain]. [Soft CTA].
```

---

## 3. URL Slug - English Only

- All blog post slugs are in **English**, lowercase, hyphen-separated.
- Slug contains the post's main concept, not the full Hebrew title transliterated.
- Max 5 words. Drop filler ("how-to", "the", "a", "guide" - unless the guide format is the whole point).
- Examples:
  - ✅ `/blogs/news/how-to-layer-jewelry-men`
  - ✅ `/blogs/news/stainless-steel-vs-silver`
  - ❌ `/blogs/news/the-best-guide-to-how-to-layer-jewelry-for-men-in-2026`

**Rule:** Slug is permanent. Once a post is live, never rename - set up a 301 redirect on the rare occasion you must.

---

## 4. Shopify-Specific HTML Rules

These are non-negotiable because the content is pasted directly into Shopify's editor:

1. **Do NOT include `<h1>`.** Shopify auto-renders the post title as `<h1>`. The body must start with `<p>` or `<h2>`.
2. **Inline styles only.** No external CSS classes - Shopify strips them.
3. **Every `<a>` tag must include `target="_blank" rel="noopener noreferrer"`.** No exceptions, internal links included.
4. Use the exact structure and inline styles from `context/blog-template.html`.
5. **Do NOT add a hero image `<img>` tag in the HTML body.** Hero image is uploaded directly in Shopify admin - Shopify renders it above the post content automatically.
6. Always include the CTA block at the end, pointing to the **correct collection** (see Section 9).

---

## 5. Article Length and Structure

| Item | Target |
|------|--------|
| Word count | 900–1500 Hebrew words |
| Paragraphs | 2–4 lines max |
| H2 sections | 4–7 |
| H3 sub-sections | Where they add structure, not for show |
| Primary keyword | H1 (= Shopify title), first 100 words, ≥2 H2 headings, meta description |
| Keyword density | 1–2%. Use synonyms and semantic variations the rest of the time |

**Structure:**
1. **Hook** (2–4 short paragraphs) - define the problem or topic, set expectation, no fluff.
2. **Main body** (H2/H3) - clear sections, bullets only when they aid clarity.
3. **Practical value block** - every post must include real style advice, outfit examples, or actionable tips.
4. **Closing** - 2–3 paragraph summary, brand-aligned soft close, optional subtle CTA.

**Do not pad to hit word count.** If the topic is genuinely short, write it short and prioritize clarity.

---

## 6. Brand Voice - Banned and Required Patterns

**Banned (will trigger a rewrite):**
- AI filler: `בעולם המהיר של היום`, `חשוב לציין`, `לסיכום`, `בעידן הדיגיטלי`
- Aggressive CTAs: `קנה עכשיו`, `מהר`, `אל תפספס`
- Slang, emojis, hype, dramatic adjectives.
- Long compound sentences. Default to short, active voice.

**Required tone:**
- Confident, clean, modern, masculine but refined.
- Brand positions to reinforce in every post: style awareness, confidence, simplicity, quality craftsmanship, timeless design, minimalist masculinity.

Full guidelines: `context/brand-voice.md`.

---

## 7. Internal Linking - Using `posts-index.json`, `collections-index.json`, `products-index.json`

The three index files in `context/` are the **master source of truth** for every internal link. Do not link to URLs that are not in these files.

### Link count per post
- **Minimum 2, maximum 4** internal links per post (per `context/seo-rules.md`).
- Distribution target:
  - **50–60%** → other blog posts (build topic authority)
  - **20–30%** → product pages (conversion)
  - **10–20%** → collection pages (broader category ranking)

### How to choose links when writing a new post
1. Open `posts-index.json`, `collections-index.json`, `products-index.json`.
2. Read `topics`, `main_keyword`, `secondary_keywords`, and `summary` for each entry.
3. Pick entries whose topics overlap with the new post's content.
4. Use the target's primary keyword (or a natural Hebrew variant) as the anchor.

### Anchor text rules
- Always natural, descriptive Hebrew anchor text.
- Vary anchors across posts - never reuse the exact same phrase pointing to the same target.
- Banned anchors: `לחץ כאן`, `כאן`, `קרא עוד`, `מידע נוסף`.

### Required HTML format for every internal link
```html
<a href="/blogs/news/slug" target="_blank" rel="noopener noreferrer"
   style="color:#0d0d0d; font-weight:600; text-decoration:underline; text-underline-offset:3px;">
  anchor text
</a>
```

### Updating the indexes
When a new post is published, add an entry to `posts-index.json` immediately with:
- `title`, `slug`, `meta_title`, `meta_description`
- `main_keyword`, `secondary_keywords` (3–6)
- `topics` (4–8)
- `summary` (1–2 sentences)
- `published_at` (YYYY-MM-DD), `word_count`, `funnel_stage` (`tofu` / `mofu` / `bofu`)
- `internal_links` - the actual links used in the post
- `image_alt` - Hebrew, natural sentence with primary keyword where it fits
- `image_prompt` - English, detailed visual description for AI image generation (composition, materials, lighting, mood; no text, no hands unless intentional)

A new post is not "done" until it appears in `posts-index.json`.

---

## 8. CTA Block - Collection Mapping

The CTA block at the bottom of every post must point to the **most relevant collection**, never blindly to `/collections/all`.

| Post topic | Target collection |
|-----------|-------------------|
| Ocean-themed products, Meduza, Beluga, Lagoon, Reef | `/collections/ocean-gems` |
| Natural stones, beaded necklaces, Onyx, Tulum, Marine, Kai, Bloom | `/collections/wild-spirit` |
| Minimalist chains/bracelets, Helios, Eros, Zeus, Apollo, Aura, Neptune | `/collections/essence-of-god` |
| Clean lines, stacking, first jewelry, everyday wear, Orca, Manta, Piranha, Barracuda, Polar | `/collections/minimalist` |
| General style guides, mistakes, dosage, layering with no clear collection fit | `/collections/best-sellers` |

**Rule:** If a post mentions specific product names, the CTA collection is determined by those product names, not by the general theme.

---

## 9. Images

- Every post needs **at least one** image. The header image is required.
- **Hero image is uploaded via Shopify admin** - do not add it to the HTML body. Shopify renders it automatically above post content.
- Save images inside the post folder: `context/posts/{slug}/images/`. **Never** use the top-level `context/images/` folder.
- Compress before uploading (target < 200 KB for hero images).
- Alt text:
  - Hebrew, natural sentence describing what is visible.
  - Include the primary keyword where it fits naturally - never force.
  - Banned: `image1.jpg`, `NERO`, generic single words.
- File names: English, hyphenated, descriptive - e.g. `silver-cuban-bracelet-wrist.jpg`.

Full image rules: `context/image-guidelines.md`.

---

## 10. Schema Markup - Theme Only, Never in HTML Body

Shopify does not add Article schema for blog posts by default. Schema must be added **via the Shopify theme** (`article.liquid` or equivalent) - **never** injected into the post HTML body.

**Rule:** Never add `<!-- SCHEMA MARKUP -->` or any JSON-LD `<script>` block inside the post HTML. It belongs in the theme, not the content.

For product pages and the store homepage, ensure `Product` and `Organization` schema are in place - these are usually theme-controlled; audit once.

---

## 11. Pages to Set as Noindex

These pages do not contribute to SEO and should be `noindex, follow`:
- `/cart`, `/checkout`, `/account` and any logged-in URL
- Internal search results: `/search?q=…`
- `/policies/*` (privacy, refund, shipping, terms) - let them stay `index` only if they have unique, useful content
- Filtered collection URLs that duplicate the main collection (`?sort_by=`, `?filter.*=`)
- Any duplicate language paths if a translation layer is added later

In Shopify: handle via `robots.txt.liquid` and theme-level `<meta name="robots">` tags.

---

## 12. New Post Checklist

Verify every item before publishing:

- [ ] Primary keyword appears in the post title (= H1 rendered by Shopify)
- [ ] Primary keyword appears in the first 100 words
- [ ] Primary keyword appears in at least 2 H2 headings
- [ ] Meta title ≤ 60 characters, ends with ` | NERO STUDIO`
- [ ] Meta description 140–160 characters, includes a soft CTA, no banned phrases
- [ ] URL slug is English, lowercase, hyphen-separated, ≤ 5 words
- [ ] HTML body starts with `<p>` or `<h2>` - **no `<h1>` tag**
- [ ] 2–4 internal links chosen from `posts-index.json` / `collections-index.json` / `products-index.json`
- [ ] Link distribution roughly 50–60% posts / 20–30% products / 10–20% collections
- [ ] Every `<a>` has `target="_blank" rel="noopener noreferrer"`
- [ ] At least one image, stored in `context/posts/{slug}/images/`, with Hebrew alt text
- [ ] Hero image uploaded via Shopify admin - **not** added as `<img>` in HTML body
- [ ] CTA block present at bottom of HTML
- [ ] CTA block points to the correct collection per Section 8 - not `/collections/all` by default
- [ ] No banned filler phrases (Section 6)
- [ ] No `<!-- SCHEMA MARKUP -->` or JSON-LD in the HTML body (schema is theme-managed)
- [ ] Entry added to `posts-index.json` with all required fields including `image_alt` and `image_prompt`

---

## 13. Priority Summary (Pre-GSC)

Until Google Search Console data is connected and analyzed, priorities are structural:

| Priority | Task | Why |
|----------|------|-----|
| 🔴 Immediate | Backfill missing `internal_links` in existing `posts-index.json` entries | Several existing posts have empty `internal_links` arrays - they are leaking authority |
| 🔴 Immediate | Audit current published posts against the checklist in Section 12 | Establish a clean baseline |
| 🔴 Immediate | Verify every existing post's CTA points to the right collection per Section 8 | Conversion lift, no traffic needed |
| 🟠 Next | Add `Article` schema to all blog posts | Eligibility for rich results |
| 🟠 Next | Connect Google Search Console and Bing Webmaster Tools | Enables data-driven re-prioritization |
| 🟡 Later | Build pillar pages for the 3–4 highest-intent jewelry topics, link all related posts to them | Topical authority |
| 🟡 Later | Once GSC has 60+ days of data, replace this section with an audit-driven priority list (see ksmile rules as a model) | Decisions based on impressions, CTR, position |

---

*Last updated: 2026-05-20 | Internal linking source: `context/posts-index.json`, `context/collections-index.json`, `context/products-index.json` | Brand voice source: `context/brand-voice.md` | Image rules: `context/image-guidelines.md`*
