# Translate & Adapt - Turning a Source Article into a NERO Hebrew Post

How to turn a verified source skeleton (`context/research.md`) into a Hebrew NERO
blog post that reads as brand-native, not translated. Translation is the easy 20%.
Adaptation - changing tone, examples, units, and product references so the post
sounds like NERO wrote it - is the job.

> **The rule:** a foreign fact or tone that doesn't fit NERO is a brand-trust problem,
> not just a style nitpick. Adapt or drop it - never translate it blindly.

---

## 0. The Workflow (READ FIRST)

1. **Localize, don't translate line-by-line.** Rebuild the post from the verified
   skeleton for NERO's Hebrew reader; the source is reference, not a script.
2. **Convert every context-bound detail** (§2) - units, currency, brands, material
   references, examples.
3. **Drop or replace** what doesn't apply to NERO (foreign brands, irrelevant
   products); **add** what NERO's positioning needs that the source lacks (§3).
4. **Write in NERO's voice**, per `context/brand-voice.md` - not translationese (§4).
5. **Flag business specifics** that must come from NERO, never invent them (§5).
6. Hand the localized draft to `context/SEO_Rules_Nero.md` for structure, meta,
   internal links, CTA collection mapping.

---

## 1. Translate Meaning, Not Words

- Translate the idea and intent, then rewrite in natural Hebrew. Re-order sentences,
  merge/split paragraphs, change examples freely.
- Match terms customers actually search, not a literal dictionary rendering:
  `layering necklaces` → `שכבות שרשראות` / `לשלב שרשראות`, not a stiff calque.
- Keep the reader's problem the same; change everything culturally/brand-bound
  around it.

---

## 2. Convert Context-Bound Details

| Dimension | Source (typical foreign article) | Adapt to NERO |
|---|---|---|
| Currency | `$`, `£` | `₪` - and don't quote prices unless pulled from real store data |
| Units | inch, oz | cm, gram |
| Brands / products mentioned | foreign jewelry brands, unrelated materials (gold-plated, leather cord, etc.) | NERO's own 316L stainless steel products; reference real collections/products from `context/collections-index.json` / `context/products-index.json` |
| Tone | generic lifestyle/fashion blog tone | NERO's confident, clean, masculine-refined tone (`brand-voice.md`) |
| Season / culture | foreign holidays, seasons, city references | Neutral or Israel-relevant framing where it matters |
| CTA style | "buy now", urgency, discounts | Soft CTA only, per `SEO_Rules_Nero.md` §2 and §8 |

If a detail has no clean NERO equivalent, **cut it** - don't leave a foreign artifact
in the post.

---

## 3. Change the Substance, Not Just the Language

- **Reframe examples** around NERO products and the reader's real outfit situations,
  not the source's brand or product line.
- **Drop irrelevant sections** wholesale (a passage about a material or product type
  NERO doesn't sell). Better a shorter true post than a padded foreign one.
- **Add NERO-specific angles** the source lacks - often where research flagged gaps
  (`research.md` §5). This is where the post outranks a generic translated
  competitor and reinforces brand positioning (style awareness, confidence,
  simplicity, craftsmanship, timeless design, minimalist masculinity).
- Weave in real product/collection mentions honestly and subtly
  (`brand-voice.md` §"Product Integration") - never force them.

---

## 4. Write in NERO's Voice (Not Translationese)

- Hebrew, short paragraphs (2-4 lines), active voice, confident and clean
  (`brand-voice.md` §"Writing Style Rules").
- Kill translation tells: English word order, over-literal connectors, calqued
  idioms. Read it aloud - if it sounds translated, rewrite.
- No banned filler openings (`בעולם המהיר של היום`, `חשוב לציין`, `לסיכום`,
  `בעידן הדיגיטלי`) - see `SEO_Rules_Nero.md` §6.
- No slang, no emojis, no hype, no aggressive CTA language.
- Don't keyword-stuff variants - one primary keyword, natural synonyms elsewhere.

---

## 5. Facts, Trust, and What You May Not Invent

- **Verify carried-over hard facts** still hold (material specs, care claims,
  allergy/durability info). If a source fact doesn't apply to 316L stainless steel,
  drop it - don't "translate" a false claim.
- **Never invent** prices, stock availability, shipping times, warranty terms, or
  product specs. These come only from NERO's real store data
  (`context/products-index.json`, `context/collections-index.json`).
- When the structure needs a business detail you don't have, flag it rather than
  guessing:
  > ⚠️ צריך אימות מול הסטור: פרטי מוצר / זמינות / מחיר
- Keep an editorial voice; don't paste marketing fluff from the source.

---

## 6. Hand Off to Writing

The localized draft is not the finished post. Run it through
`context/SEO_Rules_Nero.md` for:

- Meta title / description formulas (§1, §2).
- URL slug rules (§3).
- Shopify HTML structure - no `<h1>`, inline styles only, `context/blog-template.html`
  (§4).
- Length/structure targets (§5).
- Internal links from the three index files (§7).
- CTA block mapped to the correct collection (§8).
- Image sourcing and Hebrew alt text (§9, `context/image-guidelines.md`,
  `context/unsplash-images.md` if using real photography).
- `posts-index.json` entry (§7).

---

## 7. Checklist

- [ ] Rebuilt for NERO's reader, not translated line-by-line (§1)
- [ ] Terms match what customers search, not literal calques (§1)
- [ ] Currency → ₪, units → metric, foreign brands removed (§2)
- [ ] Only NERO's own products/collections referenced, pulled from index files (§2)
- [ ] Tone matches `brand-voice.md`, no urgency/discount CTA language (§2)
- [ ] Examples reframed around NERO products and real outfit situations (§3)
- [ ] Irrelevant foreign sections cut; NERO-specific angles added (§3)
- [ ] Native Hebrew: no translationese, no banned filler openings (§4)
- [ ] Carried-over hard facts verified for 316L steel; false ones dropped (§5)
- [ ] No invented prices/stock/warranty; gaps flagged for store verification (§5)
- [ ] Draft handed to `SEO_Rules_Nero.md` for structure/meta/links/CTA (§6)
