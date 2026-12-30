// Push prepared article bodies to Shopify, one articleUpdate per article.
// Usage: node scripts/push-article-bodies.mjs <bodies.jsonl> <backup articles.json> [--only <handle>] [--write]
// Without --write it only reports. An article is skipped when its live body no longer matches the backup.
import { readFileSync } from 'node:fs';
import { gql, sleep } from './shopify-api.mjs';

const [file, backupFile, ...rest] = process.argv.slice(2);
const write = rest.includes('--write');
const only = rest.includes('--only') ? rest[rest.indexOf('--only') + 1] : null;
const backup = new Map(JSON.parse(readFileSync(backupFile, 'utf8')).map((a) => [a.id, a]));
const items = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const norm = (s) => s.replace(/\r\n/g, '\n').trim();
const count = {};
for (const { id, article } of items) {
  const old = backup.get(id);
  if (only && old.handle !== only) continue;
  const live = (await gql('query($id:ID!){article(id:$id){handle isPublished body}}', { id })).article;
  let state;
  if (!live) state = 'MISSING';
  else if (norm(live.body) === norm(article.body)) state = 'already-live';
  else if (norm(live.body) !== norm(old.body)) state = 'CHANGED-SINCE-BACKUP';
  else if (!write) state = 'ready';
  else {
    const r = (await gql('mutation($id:ID!,$article:ArticleUpdateInput!){articleUpdate(id:$id,article:$article){article{body isPublished} userErrors{field message}}}', { id, article: { body: article.body } })).articleUpdate;
    if (r.userErrors.length) state = 'ERROR ' + JSON.stringify(r.userErrors);
    else state = norm(r.article.body) === norm(article.body) && r.article.isPublished === live.isPublished ? 'updated' : 'MISMATCH';
    await sleep(400);
  }
  count[state] = (count[state] || 0) + 1;
  if (!['ready', 'updated'].includes(state) || only) console.log(state, old.handle);
  if (/^(ERROR|MISMATCH)/.test(state)) { console.log('Stopped.'); break; }
}
console.log(count);
