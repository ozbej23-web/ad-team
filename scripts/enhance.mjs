/**
 * AD TEAM – image enhancement pipeline (sharp)
 *
 *   npm run images
 *
 * 1. Cleanup:  EXIF rotate → auto-level (normalise) → gentle noise reduction
 * 2. Grade:    ONE shared warm, slightly desaturated, matte grade
 * 3. Crop:     smart-crop (attention) to 16:9 / 4:3 / 1:1
 * 4. Export:   WebP + JPG fallback in several widths (srcset), progressive JPG
 *
 * Originals in ./images/original and ./images/stock are NEVER modified.
 * Output → ./images/processed  +  ./images/processed/manifest.json
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'images', 'processed');

const RATIOS = { '16x9': 16 / 9, '4x3': 4 / 3, '1x1': 1 };
const WIDTHS = [480, 800, 1200, 1920];

/**
 * Which image gets which crops.
 * kind: 'owner' = AD TEAM's real photos (used in Reference)
 *       'stock' = Unsplash mood images (never labelled as AD TEAM projects)
 * maxUpscale: how far a tiny photo may be enlarged (owner photos are small)
 */
const JOBS = [
  // ── Owner photos ────────────────────────────────────────────────
  { src: 'original/IMG_1598895827892.jpg', name: 'ref-fasada-1', kind: 'owner', ratios: ['4x3', '16x9', '1x1'] },
  { src: 'original/IMG_20200815_162503.jpg', name: 'ref-fasada-2', kind: 'owner', ratios: ['1x1'], maxUpscale: 2 },
  { src: 'original/IMG_20200815_162543.jpg', name: 'ref-fasada-3', kind: 'owner', ratios: ['1x1'], maxUpscale: 2 },
  // NOTE: original/24669699.jpg is deliberately NOT processed – it carries a
  // "NEPREMICNINE.net" watermark (real-estate listing photo, not verified as AD TEAM work).

  // ── Stock (Unsplash License) ────────────────────────────────────
  { src: 'stock/svetel-interier.jpg', name: 'stock-hero', kind: 'stock', ratios: ['16x9', '4x3'] },
  { src: 'stock/ciscenje-okna.jpg', name: 'stock-ciscenje', kind: 'stock', ratios: ['4x3'] },
  { src: 'stock/slikopleskarstvo-valjcek.jpg', name: 'stock-slikopleskarstvo', kind: 'stock', ratios: ['4x3'] },
  { src: 'stock/talne-obloge-interier.jpg', name: 'stock-talne-obloge', kind: 'stock', ratios: ['4x3'] },
  { src: 'stock/fasada-moderna-hisa.jpg', name: 'stock-fasada', kind: 'stock', ratios: ['16x9'] },
  // extract: optional pre-crop as fractions of the source (here: drop the dark speaker on the left edge)
  { src: 'stock/hero-prenovljen-prostor.jpg', name: 'stock-interier', kind: 'stock', ratios: ['4x3'], extract: { left: 0.2, top: 0.25, width: 0.8, height: 0.6 } },
  { src: 'stock/prenova-mansarda.jpg', name: 'stock-prenova', kind: 'stock', ratios: ['4x3'] },
  { src: 'stock/prenova-hise.jpg', name: 'stock-prenova-hise', kind: 'stock', ratios: ['4x3'] },
  { src: 'stock/prenova-stanovanja.jpg', name: 'stock-prenova-stanovanja', kind: 'stock', ratios: ['4x3', '16x9'] },
  { src: 'stock/prenova-kopalnice.jpg', name: 'stock-prenova-kopalnice', kind: 'stock', ratios: ['4x3'] },
  { src: 'stock/suhomontaza.jpg', name: 'stock-suhomontaza', kind: 'stock', ratios: ['4x3', '16x9'] },
  // Reference gallery + slider: marked "Simbolična fotografija" on the page until the owner sends real photos
  { src: 'stock/pleskanje-valjcek.jpg', name: 'stock-pleskanje', kind: 'stock', ratios: ['4x3'] },
  { src: 'stock/tapete-hotel.jpg', name: 'stock-tapete', kind: 'stock', ratios: ['4x3'], extract: { left: 0.25, top: 0, width: 0.75, height: 1 } },
  { src: 'stock/ciscenje-prazno-stanovanje.jpg', name: 'stock-po-gradnji', kind: 'stock', ratios: ['4x3'] },
  // crops chosen so that floor line and room corner match in both photos
  { src: 'stock/pred-prenovo.jpg', name: 'stock-pred', kind: 'stock', ratios: ['4x3'], extract: { left: 0, top: 0, width: 0.889, height: 1 } },
  { src: 'stock/po-prenovi.jpg', name: 'stock-po', kind: 'stock', ratios: ['4x3'], flop: true, extract: { left: 0.122, top: 0.01, width: 0.845, height: 0.95 } },
  { src: 'stock/ciscenje-razprsilo.jpg', name: 'stock-ciscenje-2', kind: 'stock', ratios: ['16x9'] },
];

/** Step 1 – technical cleanup (each stage materialised so order is guaranteed). */
async function cleanup(file, small) {
  // auto-level: stretch histogram, ignoring the 1% extremes
  let buf = await sharp(file).rotate().normalise({ lower: 1, upper: 99 }).toColourspace('srgb').png().toBuffer();
  // gentle noise reduction: median 3 on small/noisy phone shots, very light blur-then-sharpen otherwise
  // tiny phone shots (<800px) skip the median – it smears detail when upscaled
  if (!small) buf = await sharp(buf).median(3).png().toBuffer();
  return buf;
}

/** Step 2 – the ONE shared colour grade: warm, ~15 % desaturated, slightly matte. */
async function grade(buf) {
  return sharp(buf)
    .modulate({ saturation: 0.84, brightness: 1.02 })
    // warm shift: a touch more red, a little less blue
    .recomb([
      [1.03, 0.02, 0.0],
      [0.01, 1.0, 0.0],
      [0.0, 0.02, 0.94],
    ])
    // matte: lift the blacks, soften the whites
    .linear([0.92, 0.92, 0.92], [14, 12, 12])
    .png()
    .toBuffer();
}

async function exportCrops(buf, job, meta) {
  const entry = { kind: job.kind, source: job.src, crops: {} };
  for (const r of job.ratios) {
    const ratio = RATIOS[r];
    // largest crop that fits in the source
    let cw = meta.width, ch = Math.round(cw / ratio);
    if (ch > meta.height) { ch = meta.height; cw = Math.round(ch * ratio); }
    const maxW = Math.round(cw * (job.maxUpscale || 1));
    let widths = WIDTHS.filter((w) => w <= maxW);
    if (!widths.length) widths = [Math.min(480, maxW)];
    entry.crops[r] = [];
    for (const w of widths) {
      const h = Math.round(w / ratio);
      const base = sharp(buf)
        .resize(w, h, { fit: 'cover', position: sharp.strategy.attention, kernel: 'lanczos3' })
        // slight sharpen after resize
        .sharpen({ sigma: w <= 480 ? 0.6 : 0.8, m1: 0.6, m2: 1.2 });
      const stem = `${job.name}-${r}-${w}`;
      await base.clone().webp({ quality: 78, effort: 5 }).toFile(path.join(OUT, `${stem}.webp`));
      await base.clone().jpeg({ quality: 80, progressive: true, mozjpeg: true }).toFile(path.join(OUT, `${stem}.jpg`));
      entry.crops[r].push(w);
    }
  }
  return entry;
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  // optional filter: node scripts/enhance.mjs stock-prenova  → only that image
  const only = process.argv.slice(2);
  const manifest = only.length ? JSON.parse(await fs.readFile(path.join(OUT, 'manifest.json'), 'utf8')) : {};
  for (const job of JOBS.filter((j) => !only.length || only.includes(j.name))) {
    const file = path.join(ROOT, 'images', job.src);
    let meta = await sharp(file).rotate().metadata();
    const small = Math.max(meta.width, meta.height) < 800;
    let clean = await cleanup(file, small);
    if (job.flop) clean = await sharp(clean).flop().png().toBuffer(); // mirror
    if (job.extract) {
      const e = job.extract;
      const box = { left: Math.round(e.left * meta.width), top: Math.round(e.top * meta.height), width: Math.round(e.width * meta.width), height: Math.round(e.height * meta.height) };
      clean = await sharp(clean).extract(box).png().toBuffer();
      meta = { ...meta, width: box.width, height: box.height };
    }
    const graded = await grade(clean);
    manifest[job.name] = await exportCrops(graded, job, meta);
    console.log(`✓ ${job.name.padEnd(24)} ${meta.width}×${meta.height} → ${Object.entries(manifest[job.name].crops).map(([r, w]) => `${r}[${w.join(',')}]`).join(' ')}`);
  }
  if (only.length) { await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2)); return; }
  // OG image (1200×630) from the hero
  const hero = await grade(await cleanup(path.join(ROOT, 'images/stock/svetel-interier.jpg'), false));
  await sharp(hero).resize(1200, 630, { fit: 'cover', position: sharp.strategy.attention }).jpeg({ quality: 82 }).toFile(path.join(ROOT, 'assets/img/og-bg.jpg'));
  await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('Done → images/processed');
}

main().catch((e) => { console.error(e); process.exit(1); });
