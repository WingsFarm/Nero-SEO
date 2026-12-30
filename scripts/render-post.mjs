// Render a post's body.md (light markup) into Shopify-ready inline-styled content.html,
// matching context/blog-template.html, and print SEO checks for meta.json + body.
// Usage: node scripts/render-post.mjs <slug> [<slug> ...]
//
// body.md markup, one block per line group:
//   LEAD: text            intro paragraph (larger)
//   P: text               paragraph
//   H2: text / H3: text   headings (no H1 - Shopify renders the title as H1)
//   - text                bullet (consecutive lines form one list)
//   1. text               numbered step (consecutive lines form one list)
//   TABLE: a | b | c      header row; following "| x | y | z" lines are rows; ends at blank line
//   CTA: text | /collections/x | button label
//   CONTACT: text         lead box with WhatsApp + contact-form buttons (use once, near the top; the post ends with the CTA box)
// A "שאלות נפוצות" H2 followed by H3 question + P answer pairs is emitted as FAQPage JSON-LD.
// Inline: **bold**, [anchor](/internal/path) or [anchor](https://external)
import { readFile, writeFile } from 'node:fs/promises';

const S = {
  wrap: "max-width:760px; margin:0 auto; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif; color:#1a1a1a; line-height:1.7; padding:0 16px;",
  lead: 'font-size:1.125rem; color:#333; margin:0 0 20px; line-height:1.8;',
  p: 'font-size:1.05rem; color:#333; margin:0 0 20px; line-height:1.8;',
  h2: 'font-size:1.375rem; font-weight:700; margin:12px 0 16px; padding-bottom:10px; border-bottom:2px solid #e0e0e0; color:#0d0d0d; letter-spacing:-0.01em;',
  h3: 'font-size:1.15rem; font-weight:700; margin:28px 0 12px; color:#0d0d0d;',
  ul: 'margin:0 0 32px; padding-right:24px; list-style:disc;',
  li: 'font-size:1.05rem; color:#333; margin-bottom:10px; line-height:1.7;',
  a: 'color:#0d0d0d; font-weight:600; text-decoration:underline; text-underline-offset:3px;',
  tableWrap: 'overflow-x:auto; margin:0 0 32px;',
  table: 'width:100%; border-collapse:collapse; font-size:0.95rem;',
  th: 'padding:10px 14px; text-align:right; font-weight:600;',
  td: 'padding:10px 14px;',
  ctaBox: 'background:#f5f5f5; border-radius:8px; padding:28px 32px; margin:40px 0 0; text-align:center;',
  ctaP: 'font-size:1.05rem; color:#1a1a1a; margin:0 0 16px; font-weight:500; line-height:1.6;',
  contactBox: 'border:1px solid #e0e0e0; border-radius:8px; padding:20px 24px; margin:8px 0 32px; text-align:center;',
  contactA: 'display:inline-block; margin:4px 6px; border:1px solid #0d0d0d; color:#0d0d0d; font-size:0.95rem; font-weight:600; padding:10px 22px; border-radius:4px; text-decoration:none;',
  ctaA: 'display:inline-block; background:#0d0d0d; color:#fff; font-size:0.95rem; font-weight:600; padding:12px 28px; border-radius:4px; text-decoration:none; letter-spacing:0.03em;',
};

const WHATSAPP = 'https://wa.me/972538811791';
const plain = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

// FAQPage JSON-LD from the "שאלות נפוצות" section: each H3 is a question, following P/bullet lines its answer.
function faqSchema(md) {
  const lines = md.replace(/\r/g, '').split('\n').map((l) => l.trim());
  const start = lines.findIndex((l) => /^H2:.*שאלות נפוצות/.test(l));
  if (start < 0) return null;
  const qa = [];
  for (const l of lines.slice(start + 1)) {
    if (l.startsWith('H2:') || l.startsWith('CTA:') || l.startsWith('CONTACT:')) break;
    if (l.startsWith('H3:')) qa.push({ q: plain(l.slice(3).trim()), a: [] });
    else if (qa.length && (l.startsWith('P:') || l.startsWith('- '))) qa.at(-1).a.push(plain(l.replace(/^(P:|-)\s*/, '')));
  }
  if (!qa.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qa.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.join(' ') } })),
  };
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_, t, href) => `<a href="${href}" target="_blank" rel="noopener noreferrer" style="${S.a}">${t}</a>`,
    );

function render(md) {
  const out = [];
  const lines = md.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    let m;
    if ((m = line.match(/^LEAD:\s*(.+)$/))) out.push(`  <p style="${S.lead}">\n    ${inline(m[1])}\n  </p>`);
    else if ((m = line.match(/^P:\s*(.+)$/))) out.push(`  <p style="${S.p}">\n    ${inline(m[1])}\n  </p>`);
    else if ((m = line.match(/^H2:\s*(.+)$/))) out.push(`  <h2 style="${S.h2}">\n    ${inline(m[1])}\n  </h2>`);
    else if ((m = line.match(/^H3:\s*(.+)$/))) out.push(`  <h3 style="${S.h3}">${inline(m[1])}</h3>`);
    else if (line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) items.push(lines[i++].trim().slice(2));
      i--;
      out.push(
        `  <ul style="${S.ul}">\n${items.map((t) => `    <li style="${S.li}">${inline(t)}</li>`).join('\n')}\n  </ul>`,
      );
    } else if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i].trim())) items.push(lines[i++].trim().replace(/^\d+\. /, ''));
      i--;
      out.push(
        `  <ol style="${S.ul.replace('disc', 'decimal')}">\n${items.map((t) => `    <li style="${S.li}">${inline(t)}</li>`).join('\n')}\n  </ol>`,
      );
    } else if ((m = line.match(/^TABLE:\s*(.+)$/))) {
      const head = m[1].split('|').map((c) => c.trim());
      const rows = [];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
        rows.push(lines[++i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
      }
      const tr = rows
        .map(
          (r, k) =>
            `        <tr style="${k < rows.length - 1 ? 'border-bottom:1px solid #e0e0e0;' : ''}${k % 2 ? ' background:#f9f9f9;' : ''}">\n${r.map((c) => `          <td style="${S.td}">${inline(c)}</td>`).join('\n')}\n        </tr>`,
        )
        .join('\n');
      out.push(
        `  <div style="${S.tableWrap}">\n    <table style="${S.table}">\n      <thead>\n        <tr style="background:#0d0d0d; color:#fff;">\n${head.map((h) => `          <th style="${S.th}">${inline(h)}</th>`).join('\n')}\n        </tr>\n      </thead>\n      <tbody>\n${tr}\n      </tbody>\n    </table>\n  </div>`,
      );
    } else if ((m = line.match(/^CTA:\s*(.+?)\s*\|\s*(\S+)\s*\|\s*(.+)$/))) {
      out.push(
        `  <div style="${S.ctaBox}">\n    <p style="${S.ctaP}">\n      ${inline(m[1])}\n    </p>\n    <a href="${m[2]}" target="_blank" rel="noopener noreferrer" style="${S.ctaA}">\n      ${inline(m[3])}\n    </a>\n  </div>`,
      );
    } else if ((m = line.match(/^CONTACT:\s*(.+)$/))) {
      out.push(
        `  <div style="${S.contactBox}">\n    <p style="${S.ctaP}">\n      ${inline(m[1])}\n    </p>\n    <a href="${WHATSAPP}" target="_blank" rel="noopener noreferrer" style="${S.contactA}">וואטסאפ 053-8811791</a>\n    <a href="/pages/contact" target="_blank" rel="noopener noreferrer" style="${S.contactA}">טופס יצירת קשר</a>\n  </div>`,
      );
    } else throw new Error(`unrecognized line ${i + 1}: ${line}`);
  }
  return out.join('\n\n');
}

const words = (html) =>
  html.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

for (const slug of process.argv.slice(2)) {
  const dir = `context/posts/${slug}`;
  const md = await readFile(`${dir}/body.md`, 'utf8');
  const meta = JSON.parse(await readFile(`${dir}/meta.json`, 'utf8'));
  const body = render(md);
  const faq = faqSchema(md);
  const faqTag = faq ? `\n<script type="application/ld+json">${JSON.stringify(faq).replace(/</g, '\\u003c')}</script>\n` : '';
  const html = `<!-- NERO STUDIO - Blog Post
     Title (H1 rendered by Shopify): ${meta.title}
     Slug: /blogs/news/${slug}
-->

<div style="${S.wrap}" dir="rtl">

${body}

</div>
${faqTag}`;
  await writeFile(`${dir}/content.html`, html);

  const wc = words(body);
  const text = body.replace(/<[^>]+>/g, ' ');
  const first100 = text.split(/\s+/).filter(Boolean).slice(0, 100).join(' ');
  const h2s = [...body.matchAll(/<h2[^>]*>\s*([\s\S]*?)\s*<\/h2>/g)].map((m) => m[1]);
  // in-body links only: CTA and contact boxes excluded
  const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const content = body.replace(new RegExp(`<div style="(?:${reEsc(S.ctaBox)}|${reEsc(S.contactBox)})">[\\s\\S]*?<\\/div>`, 'g'), '');
  const links = [...content.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
  const internal = links.filter((l) => l.startsWith('/'));
  const external = links.filter((l) => l.startsWith('http'));
  const kw = meta.main_keyword;
  const checks = {
    words: [wc, wc >= 800 && wc <= 1500],
    meta_title_len: [meta.meta_title.length, meta.meta_title.length <= 60 && meta.meta_title.endsWith('| NERO STUDIO')],
    meta_title_kw_early: [meta.meta_title.indexOf(kw), meta.meta_title.indexOf(kw) >= 0 && meta.meta_title.indexOf(kw) < 20],
    meta_desc_len: [meta.meta_description.length, meta.meta_description.length >= 120 && meta.meta_description.length < 155],
    meta_desc_kw: [null, meta.meta_description.includes(kw)],
    kw_in_title: [null, meta.title.includes(kw)],
    kw_first_100: [null, first100.includes(kw)],
    kw_in_h2: [h2s.filter((h) => h.includes(kw)).length, h2s.filter((h) => h.includes(kw)).length >= 2],
    h2_count: [h2s.length, h2s.length >= 4],
    no_h1: [null, !/<h1/i.test(body)],
    links_internal: [internal.length, internal.length >= 2 && internal.length <= 4],
    links_external: [external.length, external.length >= 1],
    all_links_blank: [null, (body.match(/<a /g) || []).length === (body.match(/target="_blank" rel="noopener noreferrer"/g) || []).length],
    slug_words: [slug.split('-').length, slug.split('-').length <= 5],
    banned: [null, !/(בעולם המהיר של היום|חשוב לציין|לסיכום|בעידן הדיגיטלי|קנה עכשיו|אל תפספס|מבצע|הנחה)/.test(text + meta.meta_description)],
    faq_schema: [faq ? faq.mainEntity.length : 0, !md.includes('שאלות נפוצות') || !!faq],
    kw_count: [(text.match(new RegExp(kw, 'g')) || []).length, true],
  };
  const fails = Object.entries(checks).filter(([, [, ok]]) => !ok);
  console.log(`\n${slug}: ${fails.length ? 'FAIL ' + fails.map(([k, [v]]) => `${k}=${v}`).join(', ') : 'OK'}`);
  console.log('  ' + Object.entries(checks).map(([k, [v]]) => (v === null ? '' : `${k}=${v}`)).filter(Boolean).join(' '));
  meta.word_count = wc;
  meta.internal_links = [...content.matchAll(/<a href="(\/[^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => ({ anchor: m[2], slug: m[1] }));
  meta.external_sources = external;
  await writeFile(`${dir}/meta.json`, JSON.stringify(meta, null, 2) + '\n');
}
