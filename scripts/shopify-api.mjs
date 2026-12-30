// Minimal Shopify Admin API client for content edits (client credentials grant).
// Reads SHOPIFY_SHOP, SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET from .env. Never prints secrets.
import { readFileSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean)
    .map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]));
const missing = ['SHOPIFY_SHOP', 'SHOPIFY_CLIENT_ID', 'SHOPIFY_CLIENT_SECRET'].filter((k) => !env[k] || /\.\.\.|paste/i.test(env[k]));
if (missing.length) { console.error('Missing in .env:', missing.join(', ')); process.exit(1); }
const host = `https://${env.SHOPIFY_SHOP.replace(/\.myshopify\.com$/, '')}.myshopify.com`;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const res = await fetch(`${host}/admin/oauth/access_token`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET }),
});
const text = await res.text();
let auth; try { auth = JSON.parse(text); } catch { auth = {}; }
if (!auth.access_token) {
  console.error('Login failed: HTTP', res.status, auth.error || '', auth.error_description || (text.match(/<title>(.*?)<\/title>/) || [])[1] || '');
  process.exit(1);
}
export const scope = auth.scope;

export async function gql(query, variables = {}) {
  const r = await fetch(`${host}/admin/api/2026-10/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': auth.access_token },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
