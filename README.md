# AD TEAM – spletna stran

Predstavitvena stran (glavna stran + `prenove.html` + `suhomontaza.html`) za **AD TEAM, Hasija Karahasanović s.p.** (Ljubljana – Polje).
Statični HTML + Tailwind CSS + malo vanilla JS. Brez ogrodij, brez piškotkov za sledenje.

---

## ✅ Seznam placeholderjev (zamenjajte pred objavo)

| # | Placeholder | Kje | Kaj vpisati |
|---|---|---|---|
| 1 | `FORM_ENDPOINT` | `index.html` (obrazec `action=…`) | ID obrazca s [formspree.io](https://formspree.io), npr. `https://formspree.io/f/xyzabcd`. Dokler je placeholder tam, obrazec odpre e-poštni program (mailto). |
| 2 | `SITE_URL` | `index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt`, `sitemap.xml`, `scripts/pages.mjs` | Končna domena, npr. `www.adteam.si` (brez `https://` – ta je že zapisan). Najlažje: *Find & Replace* `SITE_URL` → domena. |
| 3 | `GOOGLE_REVIEW_URL` | `index.html` (gumb »Oddajte oceno na Googlu«), `scripts/reviews.mjs` | Povezava za oddajo ocene (Google Business Profile → »Pridobite več ocen«). |
| 4 | `GOOGLE_PROFILE_URL` | `scripts/reviews.mjs` (gumb »Preberite vse ocene na Googlu«) | Povezava do Google profila / ocen. |
| 5 | `reviews.txt` | koren projekta | Prave Google ocene – glej spodaj. Trenutno prazno → prikazan je CTA »Ocenite nas na Googlu«. |
| 6–8 | Tri simbolične fotografije (`stock-pleskanje`, `stock-tapete`, `stock-po-gradnji`) | Reference (galerija) | Zamenjajte s fotografijami lastnih projektov in odstranite oznako »Simbolična fotografija«. |
| 9 | Opisi fotografij v galeriji | Reference | Trenutno nevtralni (»Fasadna dela«, »Fasada – detajl«). Ko lastnik potrdi, kateri projekt je na sliki, lahko dopišete lokacijo (npr. »Sanacija fasade – Ljubljana Polje«). |
| 10 | Simbolični par pred/po (`stock-pred`, `stock-po`) | Razdelek »Potek prenove« (drsnik) | Par fotografij istega prostora. Navodila so v komentarju nad drsnikom v `index.html`. |
| 12 | Elektrika, vodovod, keramika | Besedila o prenovah | Potrdite z lastnikom, kdo izvaja ta dela. Stran trenutno obljublja le pripravo prostora za napeljave. |
| 11 | Google Business Profile v JSON-LD | `index.html` → `"sameAs": ["…"]` | Neobvezno: dodajte povezavo na Google / Facebook profil, ko obstaja. |

> ⚠️ **Fotografija `images/original/24669699.jpg` NI uporabljena.** Ima vodni žig »NEPREMICNINE.net« (fotografija iz nepremičninskega oglasa). Uporabite jo le, če lastnik potrdi, da gre za njegovo delo in da ima pravice – in brez vodnega žiga.

---

## 🚀 Objava (drag & drop)

### Netlify (najlažje)
1. `npm install` (samo prvič)
2. `npm run dist` → ustvari mapo **`dist/`**
3. Odprite <https://app.netlify.com/drop> in povlecite mapo `dist/` v okno. Končano.
4. Domeno povežete v Netlify → *Domain settings*.

### Vercel
1. `npm run dist`
2. `npx vercel dist --prod` (ali na vercel.com → *Add New → Project* → naložite mapo `dist/`)

Mapa `dist/` vsebuje samo datoteke, ki jih stran potrebuje (brez `node_modules`, originalnih fotografij in skript).
`_headers` (Netlify) in `vercel.json` nastavita predpomnjenje slik/CSS za 1 leto.

---

## 🛠 Ukazi

| Ukaz | Kaj naredi |
|---|---|
| `npm run serve` | Lokalni predogled na <http://localhost:8080> |
| `npm run images` | Obdela vse fotografije (glej spodaj) + favicone in OG sliko |
| `npm run reviews` | Iz `reviews.txt` zgradi razdelek z ocenami |
| `npm run build:css` | Zgradi `assets/css/styles.css` (Tailwind, minificirano) |
| `npm run pages` | Zgradi `prenove.html` in `suhomontaza.html` (glava, noga in skupni bloki se vzamejo iz `index.html`) |
| `npm run dist` | Strani + CSS + kopija za objavo v `dist/` |
| `npm run build` | Vse zgoraj po vrsti |

Po vsaki spremembi razredov v `index.html` zaženite `npm run build:css`.

---

## ⭐ Google ocene (`reviews.txt`)

Ocene se **nikoli ne izmišljujejo ali prepisujejo** – skripta besedilo prenese dobesedno.
V `reviews.txt` prilepite ocene v tej obliki (navodila so tudi v datoteki):

```
OCENA: 5,0
STEVILO: 12
---
IME: Ime P.
ZVEZDICE: 5
DATUM: pred 3 meseci
BESEDILO: Dobesedno besedilo ocene z Googla.
---
```

Nato: `npm run reviews && npm run build:css`. Če je datoteka prazna, ostane prikazan CTA blok »Bili ste zadovoljni? Ocenite nas na Googlu«.

---

## 🖼 Obdelava fotografij (`scripts/enhance.mjs`, knjižnica *sharp*)

- Originali v `images/original/` in `images/stock/` ostanejo **nedotaknjeni**.
- Koraki: EXIF rotacija → samodejna izravnava svetlosti/kontrasta (`normalise`, 1–99 %) → blago odstranjevanje šuma (median 3; pri zelo majhnih fotografijah izpuščeno) → **ena skupna barvna obdelava** (toplejši ton, ~16 % manj nasičenosti, rahlo »mat« dvignjene sence) → pametno obrezovanje (*attention*) na 16:9 / 4:3 / 1:1 → rahlo ostrenje → WebP + JPG v širinah 480 / 800 / 1200 / 1920 px (nikoli večje od izvirnika; majhne fotografije največ 2×).
- Rezultat: `images/processed/` + `manifest.json`.
- Nove fotografije: dodajte v `images/original/`, vpišite v seznam `JOBS` v skripti in zaženite `npm run images`.

**Opomba o lastnikovih fotografijah:** dve fotografiji (`IMG_20200815_*`) imata samo 240 × 240 px, zato sta v galeriji uporabljeni le kot manjši sličici. Za boljši vtis priporočamo nove fotografije s telefonom (vodoravno, podnevi, brez ljudi).

---

## 📷 Avtorstvo fotografij (stock)

Vse stock fotografije so z **Unsplash** pod licenco [Unsplash License](https://unsplash.com/license) (brezplačna komercialna uporaba, navedba avtorja ni obvezna, a zaželena).
Uporabljene so **samo kot razpoloženjske/ozadne slike** in na strani niso predstavljene kot projekti AD TEAM. Galerija »Reference« vsebuje izključno lastnikove fotografije.

| Datoteka (`images/stock/`) | Uporaba | Vir (Unsplash ID) |
|---|---|---|
| `svetel-interier.jpg` | Hero, OG slika | https://images.unsplash.com/photo-1513694203232-719a280e022f |
| `hero-prenovljen-prostor.jpg` | Zakaj AD TEAM | https://images.unsplash.com/photo-1581858726788-75bc0f6a952d |
| `ciscenje-okna.jpg` | Kartica Čiščenje | https://images.unsplash.com/photo-1581578731548-c64695cc6952 |
| `slikopleskarstvo-valjcek.jpg` | Kartica Slikopleskarstvo | https://images.unsplash.com/photo-1562259949-e8e7689d7828 |
| `talne-obloge-interier.jpg` | Kartica Talne obloge | https://images.unsplash.com/photo-1600607687939-ce8a6c25118c |
| `fasada-moderna-hisa.jpg` | CTA pas (duotone) | https://images.unsplash.com/photo-1600585154340-be6161a56a0c |
| `pleskanje-valjcek.jpg` | Reference: slikopleskarska dela | [Andrew Itaga](https://unsplash.com/photos/a-person-using-a-paint-roller-to-paint-a-wall-rMVjOX8nm2U) |
| `tapete-hotel.jpg` | Reference: polaganje tapet | [reisetopia](https://unsplash.com/photos/brown-wooden-table-beside-white-and-brown-floral-sofa-IVgQqmcOB2w) |
| `ciscenje-prazno-stanovanje.jpg` | Reference: čiščenje po gradnji | [Salvo Media LLC](https://unsplash.com/photos/empty-room-with-white-walls-hardwood-floor-and-high-windows-bG8rvtDeExE) |
| `pred-prenovo.jpg` | Drsnik: pred | [Nolan Issac](https://unsplash.com/photos/abandoned-room-with-peeling-wallpaper-K5sjajgbTFw) |
| `po-prenovi.jpg` | Drsnik: po (zrcaljeno) | [Andrew Neel](https://unsplash.com/photos/ladder-stool-and-snake-plant-DLD5LvnFblU) |
| `prenova-mansarda.jpg` | Izpostavljena kartica Celovite prenove, Suhomontaža | [Emily Wang](https://unsplash.com/photos/beige-3-seat-sofa-near-the-window-Wv65tpVIdDg) |
| `prenova-hise.jpg` | Prenova hiše | https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6 |
| `prenova-stanovanja.jpg` | Prenova stanovanja | [taufiq triadi](https://unsplash.com/photos/a-kitchen-with-a-table-and-chairs-next-to-a-window-E7yGIdzNE3k) |
| `prenova-kopalnice.jpg` | Prenova kopalnice | [Clay Banks](https://unsplash.com/photos/modern-bathroom-with-marble-accents-and-a-large-plant-Fuguvv3goCA) |
| `suhomontaza.jpg` | Suhomontažna dela | [Steffen Lemmerzahl](https://unsplash.com/photos/a-room-that-has-some-paint-on-the-floor-Fxv9QVauyD0) |
| `ciscenje-razprsilo.jpg` | (rezerva, trenutno ni na strani) | https://images.unsplash.com/photo-1628177142898-93e36e4e3a50 |

Imena avtorjev lahko preverite tako, da ID vnesete v iskalnik na unsplash.com.

**Pisave:** Manrope in Inter (SIL Open Font License), gostovane lokalno v `assets/fonts/` (brez klicev na Google Fonts).

---

## 🎨 Barve in dostopnost

| Vloga | Barva |
|---|---|
| Graphite (besedilo, temni deli, noga) | `#2B2E33` |
| Topla bela (ozadje) | `#F5F2ED` |
| Pesek (izmenična ozadja, kartice) | `#E4DACB` |
| Terakota (CTA, poudarki) | `#B8684E` |
| Žajbelj (ikone, značke) | `#8C9A84` |
| Prašno modra (detajli, črte) | `#7C8FA1` |

Za WCAG AA so pri **malem besedilu** uporabljeni temnejši odtenki iste terakote: gumbi `#A65A41` (5,05 : 1 z belo), povezave `#9C543D`, nadnaslovi `#86462F`; sivo besedilo `#5A5E66`. Prašno modra je uporabljena samo za dekorativne črte (premalo kontrasta za besedilo).

Lighthouse (lokalno, Edge): **mobilno 95 / 100 / 100 / 100**, **namizje 100 / 100 / 100 / 100** (zmogljivost / dostopnost / dobre prakse / SEO).

---

## 🔒 Zasebnost

- Stran ne nastavlja piškotkov in nima analitike.
- Google zemljevid se naloži šele, ko obiskovalec klikne »Prikaži zemljevid« (Google lahko takrat nastavi piškotke – na to opozarja besedilo pod gumbom).
- Obrazec pošlje podatke prek Formspree. Pod obrazcem je kratko obvestilo o varstvu podatkov.
- **Nalaganje fotografij** prek Formspree deluje samo na plačljivem paketu. Na brezplačnem paketu Formspree datoteke zavrne – v tem primeru se obrazec samodejno preklopi na mailto, kjer stranka fotografije priloži sama. Druga možnost: polje »Fotografije« odstranite.

---

## 📁 Struktura

```
index.html  404.html  prenove.html  suhomontaza.html (zadnji dve ustvari npm run pages)  robots.txt  sitemap.xml  site.webmanifest
favicon.svg  favicon-32.png  apple-touch-icon.png  _headers  vercel.json
reviews.txt                 ← prave Google ocene
assets/css/styles.css       ← zgrajen Tailwind (ne urejajte ročno)
assets/js/main.js           ← meni, animacije, FAQ, galerija, obrazec, zemljevid
assets/fonts/               ← Manrope + Inter (woff2)
assets/img/                 ← logo.svg, ikone, og-image.jpg
images/original/            ← lastnikove fotografije (nedotaknjene)
images/stock/               ← Unsplash originali (nedotaknjeni)
images/processed/           ← obdelane WebP/JPG različice
src/input.css               ← Tailwind vir + komponente
scripts/                    ← enhance.mjs, brand-assets.cjs, reviews.mjs, dist.mjs, serve.mjs
```
