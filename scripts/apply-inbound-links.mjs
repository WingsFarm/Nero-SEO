// Add the planned inbound links (context/inbound-links-batch*.json) to live articles once the target post is live.
// Dry run by default: node scripts/apply-inbound-links.mjs [--all to also test links that are not due yet]
// Apply: node scripts/apply-inbound-links.mjs --write   (saves the old body to context/backups/inbound-links/)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { gql, sleep } from './shopify-api.mjs';

const write = process.argv.includes('--write');
const all = !write && process.argv.includes('--all');
const today = new Date().toISOString().slice(0, 10);
const A = 'color:#0d0d0d; font-weight:600; text-decoration:underline; text-underline-offset:3px;';
const P = 'font-size:1.05rem; color:#333; margin:0 0 20px; line-height:1.8;';
const get = async (handle) => (await gql(
  'query($q:String!){articles(first:5,query:$q){nodes{id handle isPublished publishedAt body}}}', { q: `handle:${handle}` })).articles.nodes.find((a) => a.handle === handle);

// Before the closing CTA box; posts without one: before the FAQ or summary heading, else after the last paragraph.
function place(body) {
  const box = body.lastIndexOf('<div style="background:#f5f5f5;');
  if (box >= 0) return box;
  const h = [...body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].find((m) => /שאלות נפוצות|סיכום/.test(m[1]));
  if (h) return h.index;
  const p = body.lastIndexOf('</p>');
  return p < 0 ? -1 : p + 4;
}

for (const f of readdirSync('context').filter((n) => /^inbound-links-batch\d+\.json$/.test(n))) {
  let raw = readFileSync(`context/${f}`, 'utf8');
  for (const l of JSON.parse(raw).links) {
    if (l.status !== 'pending' || (!all && l.apply_on > today)) continue;
    const tag = `${l.source} -> ${l.target}`;
    const src = await get(l.source);
    const target = await get(l.target);
    await sleep(300);
    if (!src?.isPublished) { console.log(`SKIP ${tag}: source not live`); continue; }
    if (!target?.isPublished && !all) { console.log(`SKIP ${tag}: target not live`); continue; }
    const flip = () => {
      const line = raw.split('\n').find((x) => x.includes(`"target": "${l.target}"`));
      raw = raw.replace(line, line.replace('"pending"', '"applied"'));
      writeFileSync(`context/${f}`, raw);
    };
    if (src.body.includes(`/blogs/news/${l.target}"`)) { console.log(`ALREADY ${tag}`); if (write) flip(); continue; }
    const i = place(src.body);
    if (i < 0) { console.log(`SKIP ${tag}: no place found`); continue; }
    if (!write) { console.log(`WOULD ADD ${tag} (${l.apply_on}) at ${Math.round((100 * i) / src.body.length)}%`); continue; }
    // Joins the text to the anchor without a space after a Hebrew prefix letter such as "ל".
    const gap = /(^|\s)[לבהמ]$/.test(l.text) ? '' : ' ';
    const para = `<p style="${P}">${l.text}${gap}<a href="/blogs/news/${l.target}" target="_blank" rel="noopener noreferrer" style="${A}">${l.anchor}</a>.</p>`;
    mkdirSync('context/backups/inbound-links', { recursive: true });
    writeFileSync(`context/backups/inbound-links/${today}-${l.source}.html`, src.body);
    const r = await gql('mutation($id:ID!,$article:ArticleUpdateInput!){articleUpdate(id:$id,article:$article){article{body} userErrors{field message}}}',
      { id: src.id, article: { body: src.body.slice(0, i) + para + src.body.slice(i) } });
    if (r.articleUpdate.userErrors.length || !r.articleUpdate.article.body.includes(`/blogs/news/${l.target}"`)) throw new Error(`${tag}: ${JSON.stringify(r.articleUpdate.userErrors)}`);
    flip();
    console.log(`ADDED ${tag}`);
  }
}
