# SEO audit log

## 2026-12-30

Source: approved report NERO-SEO-Report-2026-12-30.pdf (items A1-G1).
Content before the changes: `context/backups/2026-12-30/` (all 126 articles, pages, menus).

### Live on the store

| URL | Change |
|---|---|
| /blogs/news/stainless-steel-vs-silver | A1: corrected the "nickel free" claim |
| /blogs/news/million-dollar-look | A1: corrected the "no nickel" claim |
| /pages/rings-size-guide | A2: new SEO title and description |
| /blogs/news/does-stainless-steel-tarnish | A4: typo "316Lw" fixed in the title |
| /products/green-lagoon-necklace | A5: SEO title now says green stone (description unchanged) |
| /pages/test | A6: noindex, page stays live |
| /blogs/news/wedding-ring-which-hand-men | B1: new SEO title and description |
| /blogs/news/what-is-stainless-steel | B2: new SEO title and description |
| /blogs/news/jewelry-stamps-meaning | B3: new SEO title and description |
| /blogs/news/engagement-ring-which-hand | B4: new SEO title and description |
| /blogs/news/jewelry-metals-guide | B5: new SEO title and description |
| /pages/סוגי-תכשיטים | B6: new SEO title and description (H1 and intro are in the theme copy) |
| /collections/necklaces | B7: title "שרשראות לגבר" |
| /collections/bracelets | B7: title "צמידים לגבר" |
| /collections/rings | B7: title "טבעות לגבר" |
| /blogs/news/men-jewelry-2026-guide2 | C1: unpublished, 301 to men-jewelry-2026-guide |
| /blogs/news/beaded-necklace-men | C2: unpublished, 301 to beaded-necklace-guide-men |
| /blogs/news/jewelry-under-150-men | C4: unpublished, 301 to affordable-jewelry-men |
| /blogs/news/ring-size-guide-men | C3: text merged into how-to-measure-ring-size-men, unpublished, 301 |
| 59 articles (listed below) | A3 dead links, A7, C3 text, D1 internal links, links to merged articles, F5 body H1s removed |
| Main menu | D2: added "מתנות לעובדים" (/pages/corporate-gifts) |

### On an unpublished theme copy

Theme "SEO audit 2026-12-30 - review" (190619517246), a copy of "Nero Club app to live" (189762634046).

- F1: Product brand is always NERO STUDIO; Organization is now OnlineStore
- F2: shipping (30 ILS, free from 250 ILS, 1-3 business days) and returns (14 days, 40 ILS courier) in Product schema
- F3: dateModified on articles
- F4: BreadcrumbList on products, collections, articles, blog and pages
- F5: size guide popups no longer add a second H1 on product pages
- F6: alt text on Instagram video thumbnails
- F7: noindex,follow on blog tag pages and /collections/vendors
- B6: H1 and intro on /pages/סוגי-תכשיטים
- Extra (not in the report): `assets/nero-custom.css` makes button text visible inside blog posts. The theme's transparent link fill hid the label on 71 published posts
- F8: no fix needed. priceValidUntil is calculated as today + 1 day

### Rewrites and article bodies

- E1-E7 rewrites: approved and published 2026-12-30. Articles: stainless-steel-vs-silver, gold-plated-vs-gold-filled, engagement-ring-which-hand, gold-rhodium-waterproof, men-ring-which-finger, does-stainless-steel-tarnish, meaningful-jewelry-men. Text is identical to the drafts; FAQPage schema added. Previous bodies: `context/backups/2026-12-30/articles-before-rewrites.json`. Titles and descriptions updated afterwards (approved): new page title, SEO title and description on stainless-steel-vs-silver; new descriptions on does-stainless-steel-tarnish and meaningful-jewelry-men. Old values: `context/backups/2026-12-30/titles-before-rewrites.json`.

Bodies pushed on 2026-12-30 with `scripts/push-article-bodies.mjs` (source: `context/pending/2026-12-30/article-bodies.jsonl`): wedding-ring-which-hand-men, ring-finger-meanings-men, men-ring-which-finger, how-to-measure-bracelet-size-men, bracelet-size-guide-men, what-is-silver-925, silver-925-tarnish-care, what-is-stainless-steel, stainless-steel-316l, does-stainless-steel-tarnish, gold-rhodium-waterproof, necklace-length-guide-men, beaded-necklace-guide-men, gemstones-mens-jewelry, sea-pool-shower-jewelry-men, chain-link-types-guide-men, gold-chain-men-guide, wax-cord-bracelet-men, how-to-layer-jewelry-men, gift-for-men-jewelry-guide, perfect-gift-for-him, meaningful-jewelry-men, formal-event-jewelry-men, minimalist-wedding-ring-men, jewelry-first-date-men, ocean-inspired-jewelry-men, men-jewelry-2026-guide, first-jewelry-men, men-jewelry-myths, look-expensive-jewelry-men, how-to-choose-employee-gifts, year-end-gifts-tech-employees, employee-gifts-under-200, business-to-bar-jewelry, anniversary-gift-men-jewelry, mens-jewelry-by-age, colorful-jewelry-men, how-to-measure-ring-size-men, men-jewelry-body-guide, men-jewelry-trends-2026, how-to-layer-beaded-necklaces-men, stainless-steel-vs-nirosta, jewelry-face-shape-men, signet-ring-men-guide, chain-vs-beaded-necklace-men, thumb-ring-men-guide, how-to-choose-ring-men, wedding-vs-engagement-ring-men, index-finger-ring-men-guide, pinky-ring-men-guide, silver-ring-men, waterproof-rings-men, hypoallergenic-jewelry-men, 316l-vs-304-stainless-steel, pvd-coating-jewelry-explained, jewelry-gym-workout-men, groom-jewelry-guide-men, jewelry-with-tattoos-men, waterproof-gold-jewelry-men

### Found during the work

- /blogs/news/waterproof-jewelry-men showed the text of what-is-stainless-steel. Restored the original text on 2026-12-30 (approved separately) and added links to waterproof-rings-men and jewelry-gym-workout-men.

- Contact box (not in the report): removed the second WhatsApp/contact box at the end of the 12 batch 7 posts (7 published, 5 scheduled); the one near the top stays. Previous bodies: `context/backups/2026-12-30/articles-before-contact-box.json`.

### Verification

- 59 edited articles: live body matches, one H1 each. 132 internal links in them all return 200. 7 rewrites: live body matches, one H1, valid JSON-LD.
