// Insert a batch inbound-link paragraph into an article body, right before its closing CTA box.
// Usage:
//   node scripts/inbound-link.mjs <target-slug>            -> patches context/posts/<source>/content.html
//   node scripts/inbound-link.mjs <target-slug> --stdin    -> reads a live Shopify body on stdin, prints patched body
// Plan + anchors live in context/inbound-links-batch7.json. Refuses to insert twice.
import { readFileSync, writeFileSync } from 'node:fs';

const [target, mode] = process.argv.slice(2);
const plan = JSON.parse(readFileSync('context/inbound-links-batch7.json', 'utf8'));
const link = plan.links.find((l) => l.target === target);
if (!link) throw new Error(`no inbound link planned for ${target}`);

const A = 'color:#0d0d0d; font-weight:600; text-decoration:underline; text-underline-offset:3px;';
const P = 'font-size:1.05rem; color:#333; margin:0 0 20px; line-height:1.8;';
const para = `<p style="${P}">${link.text} <a href="/blogs/news/${link.target}" target="_blank" rel="noopener noreferrer" style="${A}">${link.anchor}</a>.</p>`;

function patch(body) {
  if (body.includes(`/blogs/news/${link.target}"`)) throw new Error(`${link.source} already links to ${link.target}`);
  const i = body.lastIndexOf('<div style="background:#f5f5f5;');
  if (i < 0) throw new Error('closing CTA box not found');
  return body.slice(0, i) + para + '\n\n  ' + body.slice(i);
}

if (mode === '--stdin') {
  process.stdout.write(patch(readFileSync(0, 'utf8')));
} else {
  const f = `context/posts/${link.source}/content.html`;
  writeFileSync(f, patch(readFileSync(f, 'utf8')));
  console.log(`patched ${f} -> /blogs/news/${link.target}`);
}
