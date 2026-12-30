// Push every NERO blog post (live and scheduled) from Shopify to the CPL admin panel.
// Needs in .env: ADMIN_URL, SITE_SLUG, INGEST_TOKEN (shown once when the site is added in the admin).
// Usage: node scripts/sync-posts.mjs [--dry-run]
import { readFileSync } from 'node:fs';
import { gql } from './shopify-api.mjs';

const dry = process.argv.includes('--dry-run');
const env = { ...process.env };
for (const l of readFileSync(new URL('../.env', import.meta.url), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
  if (m) env[m[1]] ??= m[2].replace(/^["']|["']$/g, '');
}

const posts = [];
let after = null;
do {
  const { articles: a } = await gql(
    'query($after:String){articles(first:100,after:$after){nodes{handle title isPublished publishedAt blog{handle}} pageInfo{hasNextPage endCursor}}}', { after });
  for (const n of a.nodes) {
    // Unpublished drafts have no future date: leave them out.
    if (!n.publishedAt || (!n.isPublished && new Date(n.publishedAt) <= new Date())) continue;
    posts.push({ slug: n.handle, title: n.title, pub_date: n.publishedAt, path: `/blogs/${n.blog.handle}/${n.handle}` });
  }
  after = a.pageInfo.hasNextPage ? a.pageInfo.endCursor : null;
} while (after);

const future = posts.filter((p) => new Date(p.pub_date) > new Date()).length;
console.log(`${posts.length} posts from Shopify (${future} scheduled)`);
if (dry) process.exit(0);

const missing = ['ADMIN_URL', 'SITE_SLUG', 'INGEST_TOKEN'].filter((k) => !env[k]);
if (missing.length) { console.error(`Not synced. Missing in .env: ${missing.join(', ')}`); process.exit(1); }
const res = await fetch(`${env.ADMIN_URL.replace(/\/$/, '')}/api/ingest/${env.SITE_SLUG}/posts`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.INGEST_TOKEN}` },
  body: JSON.stringify({ posts }),
});
if (!res.ok) { console.error('Sync failed:', res.status, (await res.text()).slice(0, 300)); process.exit(1); }
console.log(`Synced ${(await res.json()).synced} posts for ${env.SITE_SLUG}.`);
