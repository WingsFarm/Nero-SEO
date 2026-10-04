// Print articleCreate variables for a post (body from content.html, comment stripped, whitespace collapsed).
// Usage: node scripts/article-vars.mjs <slug> <stagedImageUrl>
import { readFileSync } from 'node:fs';
const [slug, imageUrl] = process.argv.slice(2);
const dir = `context/posts/${slug}`;
const meta = JSON.parse(readFileSync(`${dir}/meta.json`, 'utf8'));
const body = readFileSync(`${dir}/content.html`, 'utf8')
  .replace(/<!--[\s\S]*?-->/, '')
  .replace(/>\s+</g, '><')
  .replace(/\s+/g, ' ')
  .trim();
const article = {
  blogId: 'gid://shopify/Blog/99713122622',
  title: meta.title,
  handle: slug,
  author: { name: 'Omer Daniel' },
  body,
  summary: `<p>${meta.summary}</p>`,
  tags: meta.tags,
  publishDate: meta.publish_at_utc,
  image: { url: imageUrl, altText: meta.image_alt },
  metafields: [
    { namespace: 'global', key: 'title_tag', type: 'single_line_text_field', value: meta.meta_title },
    { namespace: 'global', key: 'description_tag', type: 'single_line_text_field', value: meta.meta_description },
  ],
};
console.log(JSON.stringify({ article }));
