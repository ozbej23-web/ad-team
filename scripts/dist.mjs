/**
 * Copies only the files the live site needs into ./dist  →  npm run dist
 * Then upload the CONTENTS of ./dist to the GitHub Pages repository (max. 100 files per upload on github.com).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const FILES = ['index.html', '404.html', 'prenove.html', 'suhomontaza.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png'];
// Public address of the site. GitHub Actions passes it in; e.g. https://name.github.io/ad-team
const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');
// While the customer is still reviewing the site it must not appear in Google. Set to false at launch.
const PREVIEW = true;
const DIRS = ['assets'];

await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(DIST, { recursive: true });
for (const f of FILES) await fs.copyFile(path.join(ROOT, f), path.join(DIST, f));
for (const d of DIRS) await fs.cp(path.join(ROOT, d), path.join(DIST, d), { recursive: true, filter: (s) => !s.endsWith('manifest.json') });
// every browser in use reads WebP: one JPG per photo is enough as a fallback
const slim = (s) => s.replace(/(<img[^>]*?src="[^"]+\.jpg") srcset="[^"]+"( sizes="[^"]+")?/g, '$1')
  // phones pick the 800px version anyway (sharp screens), so 480px is dropped wherever 800px exists
  .replace(/[\w./-]+-480\.webp 480w, (?=[\w./-]+-800\.webp)/g, '');
// only the photos the pages really use
const used = new Set();
for (const f of FILES.filter((n) => n.endsWith('.html'))) {
  const live = slim(await fs.readFile(path.join(ROOT, f), 'utf8')).replace(/<!--[\s\S]*?-->/g, '');
  for (const m of live.matchAll(/images\/processed\/[\w.-]+/g)) used.add(m[0]);
}
await fs.mkdir(path.join(DIST, 'images/processed'), { recursive: true });
for (const f of used) await fs.copyFile(path.join(ROOT, f), path.join(DIST, f));
// CSS/JS are cached for a year, so give each new version its own address (?v=…)
for (const f of FILES.filter((n) => n.endsWith('.html'))) {
  let html = slim(await fs.readFile(path.join(DIST, f), 'utf8'));
  for (const asset of ['assets/css/styles.css', 'assets/js/main.js']) {
    const v = crypto.createHash('sha256').update(await fs.readFile(path.join(ROOT, asset))).digest('hex').slice(0, 8);
    html = html.replaceAll(`${asset}"`, `${asset}?v=${v}"`);
  }
  await fs.writeFile(path.join(DIST, f), html);
}
for (const f of FILES.filter((n) => /\.(html|xml|txt)$/.test(n))) {
  let s = await fs.readFile(path.join(DIST, f), 'utf8');
  if (SITE_URL) s = s.replaceAll('https://SITE_URL', SITE_URL);
  if (PREVIEW && f.endsWith('.html')) s = s.replace(/\s*<meta name="robots"[^>]*>/g, '').replace('<head>', '<head>\n  <meta name="robots" content="noindex, nofollow">');
  await fs.writeFile(path.join(DIST, f), s);
}
console.log('✓ dist/ ready – upload its contents to GitHub');
