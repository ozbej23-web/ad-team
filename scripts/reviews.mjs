/**
 * Builds the "Mnenja strank" section from reviews.txt  →  npm run reviews
 *
 * The text is copied VERBATIM – nothing is rewritten, shortened or invented.
 * If reviews.txt is missing or has no reviews, the "Ocenite nas na Googlu" CTA is rendered.
 *
 * reviews.txt format (lines starting with # are ignored):
 *
 *   OCENA: 4,9            ← overall Google rating exactly as shown on Google
 *   STEVILO: 23           ← number of reviews exactly as shown on Google
 *   ---
 *   IME: Janez N.
 *   ZVEZDICE: 5
 *   DATUM: pred 2 mesecema        (optional)
 *   BESEDILO: Text of the review, may continue
 *   on several lines.
 *   ---
 *   IME: ...
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GOOGLE_PROFILE_URL = 'GOOGLE_PROFILE_URL'; // PLACEHOLDER – link to the Google Business profile / reviews
const GOOGLE_REVIEW_URL = 'GOOGLE_REVIEW_URL'; // PLACEHOLDER – "write a review" link

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const STAR = '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>';
const GLOGO = '<svg class="h-6 w-6" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

const stars = (n, cls = 'h-5 w-5') => {
  const full = Math.round(Number(n) || 0);
  return Array.from({ length: 5 }, (_, i) => `<svg class="${cls} ${i < full ? 'text-terracotta' : 'text-graphite/15'}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${STAR}</svg>`).join('');
};

function parse(txt) {
  const lines = txt.replace(/\r/g, '').split('\n').filter((l) => !l.trim().startsWith('#'));
  const blocks = lines.join('\n').split(/^\s*---\s*$/m);
  const head = {}, reviews = [];
  for (const b of blocks) {
    const rec = {}; let key = null;
    for (const line of b.split('\n')) {
      const m = line.match(/^\s*(OCENA|STEVILO|ŠTEVILO|IME|ZVEZDICE|DATUM|BESEDILO)\s*:\s*(.*)$/i);
      if (m) { key = m[1].toUpperCase().replace('Š', 'S'); rec[key] = m[2].trim(); }
      else if (key === 'BESEDILO' && line.trim()) rec.BESEDILO += '\n' + line.trim();
    }
    if (rec.OCENA) head.rating = rec.OCENA;
    if (rec.STEVILO) head.count = rec.STEVILO;
    if (rec.IME && rec.BESEDILO) reviews.push(rec);
  }
  return { head, reviews };
}

function renderReviews({ head, reviews }) {
  const cards = reviews.map((r, i) => `
          <figure class="reveal flex flex-col rounded-2xl bg-cream p-7 shadow-soft ring-1 ring-graphite/5" style="--d:${(i % 3) * 80}ms">
            <div class="flex items-center justify-between">
              <div class="flex gap-0.5" role="img" aria-label="Ocena: ${esc(r.ZVEZDICE || '')} od 5">${stars(r.ZVEZDICE)}</div>
              ${GLOGO}
            </div>
            <blockquote class="mt-5 flex-1 whitespace-pre-line leading-relaxed text-graphite">${esc(r.BESEDILO)}</blockquote>
            <figcaption class="mt-6 flex items-center gap-3 border-t border-graphite/10 pt-5">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sage-100 font-heading font-extrabold text-sage-700">${esc(r.IME.trim().charAt(0).toUpperCase())}</span>
              <span><span class="block font-heading font-bold">${esc(r.IME)}</span>${r.DATUM ? `<span class="block text-sm text-muted">${esc(r.DATUM)}</span>` : ''}</span>
            </figcaption>
          </figure>`).join('\n');

  const summary = head.rating ? `
          <div class="reveal flex items-center gap-5 rounded-2xl bg-cream px-6 py-5 shadow-soft ring-1 ring-graphite/5">
            ${GLOGO.replace('h-6 w-6', 'h-10 w-10')}
            <div>
              <div class="flex items-center gap-3"><span class="font-heading text-3xl font-extrabold">${esc(head.rating)}</span><span class="flex gap-0.5" aria-hidden="true">${stars(String(head.rating).replace(',', '.'))}</span></div>
              <p class="text-sm text-muted">Ocena na Googlu${head.count ? ` · ${esc(head.count)} ocen` : ''}</p>
            </div>
          </div>` : '';

  return `<!-- REVIEWS:START – ta blok samodejno ustvari \`npm run reviews\` iz datoteke reviews.txt. Ne urejajte ročno. -->
        <div class="mb-12 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-xl">
            <p class="eyebrow reveal">Mnenja strank</p>
            <h2 id="mnenja-title" class="h2 reveal">Kaj o nas pravijo stranke</h2>
            <p class="lead reveal mt-5">Ocene, ki so jih naše stranke objavile na Googlu.</p>
          </div>${summary}
        </div>
        <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
${cards}
        </div>
        <div class="reveal mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="${GOOGLE_PROFILE_URL}" class="btn btn-dark" target="_blank" rel="noopener">Preberite vse ocene na Googlu</a>
          <a href="${GOOGLE_REVIEW_URL}" class="btn btn-outline" target="_blank" rel="noopener">Oddajte svojo oceno</a>
        </div>
<!-- REVIEWS:END -->`;
}

async function main() {
  const htmlPath = path.join(ROOT, 'index.html');
  let html = await fs.readFile(htmlPath, 'utf8');
  let txt = '';
  try { txt = await fs.readFile(path.join(ROOT, 'reviews.txt'), 'utf8'); } catch { /* missing → CTA */ }
  const parsed = parse(txt);
  if (!parsed.reviews.length) {
    console.log('reviews.txt is empty or missing – keeping the "Ocenite nas na Googlu" CTA block.');
    return;
  }
  const re = /<!-- REVIEWS:START[\s\S]*?<!-- REVIEWS:END -->/;
  if (!re.test(html)) throw new Error('REVIEWS markers not found in index.html');
  html = html.replace(re, renderReviews(parsed));
  await fs.writeFile(htmlPath, html);
  console.log(`✓ ${parsed.reviews.length} reviews rendered${parsed.head.rating ? `, rating ${parsed.head.rating}` : ''}. Run "npm run build:css" afterwards.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
