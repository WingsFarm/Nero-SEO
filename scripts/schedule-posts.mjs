// Upload each post's hero image and create the scheduled article in Shopify (Admin API).
// Skips handles that already exist. Verifies the created article and writes ids/status to meta.json.
// The app has content scopes only, so create the image targets first with the Shopify MCP
// (stagedUploadsCreate, resource IMAGE, httpMethod PUT) and save them as {"<slug>":{"url","resourceUrl"}}.
// Usage: node scripts/schedule-posts.mjs <staged.json> <slug> [<slug> ...]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gql, sleep } from './shopify-api.mjs';

const staged = JSON.parse(readFileSync(process.argv[2], 'utf8'));
for (const slug of process.argv.slice(3)) {
  const dir = `context/posts/${slug}`;
  const meta = JSON.parse(readFileSync(`${dir}/meta.json`, 'utf8'));
  if (new Date(meta.publish_at_utc) <= new Date()) throw new Error(`${slug}: publish date is not in the future`);
  const found = await gql('query($q:String!){articles(first:5,query:$q){nodes{id handle}}}', { q: `handle:${slug}` });
  if (found.articles.nodes.some((a) => a.handle === slug)) { console.log(`SKIP ${slug}: handle exists`); continue; }

  const file = readdirSync(`${dir}/images`).find((f) => /-hero\.jpg$/.test(f));
  const buf = readFileSync(`${dir}/images/${file}`);
  if (buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error(`${slug}: hero is not a JPEG`);
  const t = staged[slug];
  if (!t) throw new Error(`${slug}: no staged upload target`);
  const up = await fetch(t.url, { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: buf });
  if (!up.ok) throw new Error(`${slug}: image upload HTTP ${up.status}`);

  const vars = JSON.parse(execFileSync('node', ['scripts/article-vars.mjs', slug, t.resourceUrl], { encoding: 'utf8', maxBuffer: 1e8 }));
  const r = await gql('mutation($article:ArticleCreateInput!){articleCreate(article:$article){article{id} userErrors{field message}}}', vars);
  if (r.articleCreate.userErrors.length) throw new Error(`${slug}: ${JSON.stringify(r.articleCreate.userErrors)}`);
  await sleep(4000);
  const { article: a } = await gql(
    'query($id:ID!){article(id:$id){id handle title isPublished publishedAt body author{name} image{url altText} t:metafield(namespace:"global",key:"title_tag"){value} d:metafield(namespace:"global",key:"description_tag"){value}}}',
    { id: r.articleCreate.article.id });
  const ok = a.handle === slug && a.title === meta.title && a.isPublished === false && new Date(a.publishedAt).getTime() === new Date(meta.publish_at_utc).getTime()
    && a.image?.altText === meta.image_alt && a.t?.value === meta.meta_title && a.d?.value === meta.meta_description && a.body.includes('application/ld+json') && a.body.length > 5000;
  Object.assign(meta, { status: 'scheduled', shopify_article_id: a.id, shopify_image_url: a.image?.url, scheduled_on: new Date().toISOString().slice(0, 10) });
  writeFileSync(`${dir}/meta.json`, JSON.stringify(meta, null, 2) + '\n');
  console.log(`${ok ? 'OK' : 'CHECK'} ${slug} ${a.publishedAt} published=${a.isPublished} author=${a.author?.name} img=${!!a.image} body=${a.body.length}`);
  if (!ok) { console.log(JSON.stringify({ ...a, body: undefined }, null, 1)); process.exit(1); }
}
