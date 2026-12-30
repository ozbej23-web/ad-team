/**
 * Builds the service pages prenove.html and suhomontaza.html  →  npm run pages
 *
 * Header, footer, call bar and the shared blocks (<!-- BLOCK:name --> … <!-- /BLOCK:name -->)
 * are taken from index.html, so they are edited in ONE place. Page-specific text is below.
 * Do not edit prenove.html / suhomontaza.html by hand – they are overwritten.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = await fs.readFile(path.join(ROOT, 'index.html'), 'utf8');

const between = (a, b) => {
  const i = index.indexOf(a), j = index.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error(`index.html: "${a}" not found`);
  return index.slice(i, j);
};
const block = (name) => between(`<!-- BLOCK:${name} -->`, `<!-- /BLOCK:${name} -->`);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const ARROW = '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

const picture = (name, ratio, alt, sizes, eager) => {
  const set = (e) => [480, 800, 1200, ...(eager ? [1920] : [])].map((w) => `images/processed/${name}-${ratio}-${w}.${e} ${w}w`).join(', ');
  const [w, h] = ratio === '16x9' ? [1200, 675] : [800, 600];
  return `<picture${eager ? ' class="absolute inset-0 -z-20"' : ''}>
          <source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
          <img src="images/processed/${name}-${ratio}-${w}.jpg" srcset="${set('jpg')}" sizes="${sizes}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'class="h-full w-full object-cover" fetchpriority="high"' : 'loading="lazy"'} decoding="async">
        </picture>`;
};

const hero = (p) => `    <section class="relative isolate flex min-h-[70svh] items-end overflow-hidden bg-graphite pb-16 pt-32 md:pb-20 md:pt-40" aria-labelledby="page-title">
      ${picture(p.heroImg, '16x9', '', '100vw', true)}
      <div class="absolute inset-0 -z-10 bg-gradient-to-t from-graphite via-graphite/85 to-graphite/50 md:bg-gradient-to-r md:from-graphite/95 md:via-graphite/80 md:to-graphite/45" aria-hidden="true"></div>
      <div class="absolute inset-x-0 bottom-0 -z-10 h-1.5 bg-terracotta" aria-hidden="true"></div>
      <div class="container">
        <nav class="mb-6 text-sm text-cream/80" aria-label="Pot do strani"><a class="underline decoration-cream/40 underline-offset-4 hover:text-cream" href="index.html">Domov</a> <span aria-hidden="true">/</span> <span aria-current="page">${p.crumb}</span></nav>
        <h1 id="page-title" class="max-w-3xl text-[2.35rem] font-extrabold leading-[1.08] !text-cream sm:text-5xl lg:text-6xl">${p.h1}</h1>
        <p class="mt-6 max-w-2xl text-lg leading-relaxed text-cream/85 md:text-xl">${p.lead}</p>
        <div class="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href="#kontakt" data-service="${p.service}" class="btn btn-primary">${p.cta}</a>
          <a href="tel:+38668620989" class="btn btn-ghost">Pokličite 068 620 989</a>
        </div>
      </div>
    </section>
`;

/** Alternating image + text rows */
const rows = (items) => items.map((r, i) => `    <section id="${r.id}" class="py-16 md:py-24${i % 2 ? ' bg-sand' : ''}" aria-labelledby="${r.id}-title">
      <div class="container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="img-frame reveal aspect-[4/3]${i % 2 ? ' lg:order-2' : ''}">
          ${picture(r.img, '4x3', r.alt, '(min-width:1024px) 560px, 100vw')}
        </div>
        <div>
          <h2 id="${r.id}-title" class="h2 reveal">${r.h2}</h2>
          ${r.text.map((t, n) => `<p class="reveal mt-5 leading-relaxed text-muted${n ? '' : ' text-lg'}">${t}</p>`).join('\n          ')}
          <ul class="check-list reveal mt-7 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            ${r.li.map((l) => `<li>${l}</li>`).join('\n            ')}
          </ul>
          <a href="#kontakt" data-service="${r.service}" class="reveal mt-8 inline-flex items-center gap-2 font-heading font-bold text-terracotta-800 transition hover:gap-3">${r.cta} ${ARROW}</a>
        </div>
      </div>
    </section>
`).join('\n');

const faqHtml = (items) => items.map(([q, a]) => `          <details class="faq-item">
            <summary>${q}<span class="faq-icon" aria-hidden="true"></span></summary>
            <p class="faq-body">${a}</p>
          </details>`).join('\n');

const faqSection = (inner, bg) => `    <section class="section${bg}" aria-labelledby="faq-title">
      <div class="container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div><p class="eyebrow reveal">Pogosta vprašanja</p><h2 id="faq-title" class="h2 reveal">Dobro je vedeti</h2></div>
        <div class="reveal border-t border-graphite/10">
${inner}
        </div>
      </div>
    </section>
`;

const closing = (p) => `    <section class="bg-sand py-16 md:py-20" aria-labelledby="cta-title">
      <div class="container flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-2xl">
          <h2 id="cta-title" class="h2">${p.endTitle}</h2>
          <p class="mt-4 text-lg text-muted">Ogled in ponudba sta brezplačna in brez obveznosti.</p>
        </div>
        <div class="flex shrink-0 flex-col gap-3 sm:flex-row">
          <a href="#kontakt" data-service="${p.service}" class="btn btn-primary">${p.cta}</a>
          <a href="tel:+38668620989" class="btn btn-dark">068 620 989</a>
        </div>
      </div>
    </section>
`;

/* ═════════════ PAGE CONTENT ═════════════ */
const prenove = {
  file: 'prenove.html', crumb: 'Celovite prenove', heroImg: 'stock-prenova-stanovanja',
  title: 'Prenova stanovanja, hiše in kopalnice Ljubljana | AD TEAM',
  description: 'Celovita prenova stanovanja, hiše ali kopalnice v Ljubljani: rušitev, suhomontaža, talne obloge, pleskanje in čiščenje. Brezplačen ogled: 068 620 989.',
  h1: 'Celovite prenove hiš, stanovanj in kopalnic v Ljubljani',
  lead: 'Vse na enem mestu, od rušitve do končnega čiščenja. Vi imate en kontakt in eno ponudbo, mi poskrbimo za izvedbo.',
  service: 'Celovita prenova stanovanja', cta: 'Pridobite ponudbo za prenovo', endTitle: 'Načrtujete prenovo?',
  serviceType: 'Celovita prenova hiš, stanovanj in kopalnic',
};
const suho = {
  file: 'suhomontaza.html', crumb: 'Suhomontažna dela', heroImg: 'stock-suhomontaza',
  title: 'Suhomontaža Ljubljana: predelne stene in stropi | AD TEAM',
  description: 'Suhomontaža v Ljubljani: mavčne plošče Knauf, predelne stene, spuščeni stropi in obloge sten. Brezplačen ogled in ponudba: 068 620 989.',
  h1: 'Suhomontažna dela v Ljubljani in okolici',
  lead: 'Predelne stene, spuščeni stropi in obloge sten iz mavčnih plošč Knauf. Po želji stene tudi prepleskamo in prostor očistimo.',
  service: 'Suhomontaža / Knauf', cta: 'Pridobite ponudbo za suhomontažo', endTitle: 'Potrebujete novo steno ali strop?',
  serviceType: 'Suhomontažna dela',
};

const prenoveMain = hero(prenove) + rows([
  { id: 'hisa', h2: 'Prenova hiše', img: 'stock-prenova-hise', alt: 'Prenovljena notranjost hiše z lesenim stopniščem', service: 'Celovita prenova hiše', cta: 'Ponudba za prenovo hiše',
    text: ['Hišo lahko prenovimo naenkrat ali postopoma, po prostorih in etažah.', 'Na ogledu preverimo stanje sten, stropov in tal ter se pogovorimo, kaj je smiselno ohraniti in kaj zamenjati. Ker izvajamo tudi fasade, lahko notranjo prenovo povežete z obnovo zunanjosti.'],
    li: ['Rušitvena dela in priprava', 'Predelne stene in stropi', 'Parket, vinil in druge obloge', 'Slikopleskarska dela', 'Izdelava ali sanacija fasade', 'Končno čiščenje'] },
  { id: 'stanovanje', h2: 'Prenova stanovanja', img: 'stock-prenova-stanovanja', alt: 'Prenovljena kuhinja z jedilnico v stanovanju', service: 'Celovita prenova stanovanja', cta: 'Ponudba za prenovo stanovanja',
    text: ['Primerna za starejša stanovanja, nov nakup ali pripravo na oddajo.', 'S predelnimi stenami lahko iz enega prostora naredimo dva ali pa prostore združimo, če konstrukcija to dopušča. Nato uredimo stropove, tla in stene, da stanovanje deluje kot celota.'],
    li: ['Odstranitev starih oblog', 'Nova razporeditev prostorov', 'Spuščeni stropi', 'Polaganje parketa ali vinila', 'Pleskanje in tapete', 'Končno čiščenje'] },
  { id: 'kopalnica', h2: 'Prenova kopalnice', img: 'stock-prenova-kopalnice', alt: 'Svetla prenovljena kopalnica z lesenim umivalniškim elementom', service: 'Prenova kopalnice', cta: 'Ponudba za prenovo kopalnice',
    text: ['Majhen prostor, v katerem si sledi veliko različnih del.', 'Odstranimo staro opremo in obloge, z mavčnimi ploščami za vlažne prostore uredimo stene in strop ter pripravimo prostor za napeljave in končne obloge. Obseg del natančno določimo na ogledu.'],
    li: ['Odstranitev stare opreme', 'Plošče za vlažne prostore', 'Spuščen strop', 'Priprava za napeljave', 'Pleskanje', 'Končno čiščenje'] },
]) + `
    <section class="bg-sand pb-20 pt-4 md:pb-24"><div class="container">
${block('vkljucuje')}
    </div></section>
${block('potek')}
${block('enomesto')}
${faqSection(block('faq'), '')}
${closing(prenove)}`;

const suhoFaq = [
  ['Katere mavčne plošče uporabljate?', 'Uporabljamo mavčne plošče Knauf. Vrsto plošče izberemo glede na prostor, na primer posebne plošče za kopalnice in druge vlažne prostore.'],
  ['Ali steno po montaži tudi prepleskate?', 'Da. Ker smo tudi slikopleskarji, lahko stene in strope po montaži pripravimo in prepleskamo, na koncu pa prostor še očistimo.'],
  ['Koliko stane predelna stena ali spuščen strop?', 'Cena je odvisna od površine, vrste plošč in zahtevnosti izvedbe. Po brezplačnem ogledu pripravimo ponudbo.'],
];
const suhoMain = hero(suho) + rows([
  { id: 'predelne-stene', h2: 'Predelne stene', img: 'stock-suhomontaza', alt: 'Predelna stena iz mavčnih plošč na kovinski podkonstrukciji', service: suho.service, cta: 'Ponudba za predelno steno',
    text: ['Nov prostor brez zidanja in dolgega sušenja.', 'Na kovinsko podkonstrukcijo pritrdimo mavčne plošče Knauf, v votlino pa lahko vgradimo izolacijo. Tako iz večjega prostora nastane dodatna soba, pisarna ali garderoba.'],
    li: ['Delitev prostorov', 'Stene z izolacijo', 'Odprtine za vrata', 'Stanovanja in poslovni prostori'] },
  { id: 'spusceni-stropi', h2: 'Spuščeni stropi', img: 'stock-interier', alt: 'Urejen prostor z ravnimi stenami in stropom', service: suho.service, cta: 'Ponudba za spuščen strop',
    text: ['Raven strop, ki skrije napeljave in neravnine.', 'Spuščen strop olajša vgradnjo svetil in zakrije star, poškodovan strop. Višino in izvedbo prilagodimo prostoru.'],
    li: ['Ravni spuščeni stropi', 'Priprava odprtin za svetila', 'Zakrivanje napeljav', 'Stropi v kopalnicah'] },
  { id: 'obloge-sten', h2: 'Obloge sten in druga dela', img: 'stock-prenova', alt: 'Mansardno stanovanje z obloženo poševnino', service: suho.service, cta: 'Ponudba za obloge sten',
    text: ['Hitra pot do ravnih sten v starejših prostorih.', 'Z mavčnimi ploščami obložimo neravne stene, uredimo mansardne poševnine in zapremo inštalacijske jaške. Če potrebujete kaj drugega iz mavčnih plošč, nam to opišite in dogovorimo se za ogled.'],
    li: ['Obloge neravnih sten', 'Mansardne poševnine', 'Inštalacijski jaški', 'Druga suhomontažna dela'] },
]) + `
    <section class="bg-sand py-14 md:py-16"><div class="container flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <p class="max-w-2xl font-heading text-xl font-extrabold">Je suhomontaža del večje prenove? Prevzamemo tudi rušitev, talne obloge, pleskanje in čiščenje.</p>
      <a href="prenove.html" class="btn btn-dark shrink-0">Celovite prenove</a>
    </div></section>
${faqSection(faqHtml(suhoFaq), '')}
${closing(suho)}`;

/* ═════════════ ASSEMBLY ═════════════ */
const localLinks = (s, file) => s
  // CTA links: keep the chosen service when moving to the form on the main page
  .replace(/href="#kontakt" data-service="([^"]+)"/g, (_, n) => `href="index.html?storitev=${encodeURIComponent(n)}#kontakt"`)
  .replace(/href="#top"/g, 'href="index.html"')
  .replace(/href="#(?!vsebina)([^"]+)"/g, 'href="index.html#$1"')
  .replace(new RegExp(`(<a class="nav-link[^"]*") href="${file}"`, 'g'), `$1 aria-current="page" href="${file}"`);

const fontAndCss = between('  <link rel="icon" href="favicon.svg"', '  <link rel="preload" as="image"');
const chromeTop = between('<body class=', '  <main id="vsebina">');
const chromeBottom = between('  </main>', '  <!-- Lightbox -->');

for (const [p, main] of [[prenove, prenoveMain], [suho, suhoMain]]) {
  const url = `https://SITE_URL/${p.file}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', name: p.crumb, serviceType: p.serviceType, description: p.description, url, areaServed: ['Ljubljana', 'Osrednjeslovenska regija', 'Slovenija'], provider: { '@type': 'HomeAndConstructionBusiness', '@id': 'https://SITE_URL/#business', name: 'AD TEAM', telephone: '+38668620989' } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Domov', item: 'https://SITE_URL/' }, { '@type': 'ListItem', position: 2, name: p.crumb, item: url }] },
    ],
  };
  const html = `<!doctype html>
<!-- Generated by scripts/pages.mjs – edit that file (or index.html for header/footer), then run: npm run pages -->
<html lang="sl" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${p.title}</title>
  <meta name="description" content="${esc(p.description)}">
  <meta name="theme-color" content="#2B2E33">
  <meta name="format-detection" content="telephone=no">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="sl_SI">
  <meta property="og:site_name" content="AD TEAM">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="https://SITE_URL/assets/img/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
${fontAndCss.trimEnd()}
  <link rel="stylesheet" href="assets/css/styles.css">
  <script>document.documentElement.classList.replace('no-js','js')</script>
  <script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
  </script>
</head>

${localLinks(chromeTop, p.file)}  <main id="vsebina">
${localLinks(main, p.file).replace(/<!-- BLOCK:\w+ -->\n?/g, '')}${localLinks(chromeBottom, p.file)}
  <script src="assets/js/main.js" defer></script>
</body>
</html>
`;
  await fs.writeFile(path.join(ROOT, p.file), html);
  console.log(`✓ ${p.file}`);
}
