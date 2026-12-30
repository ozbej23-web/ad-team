const sharp=require('sharp');const fs=require('fs');
// Generates favicons, app icons and the Open Graph image (run after scripts/enhance.mjs)
(async()=>{const svg=fs.readFileSync('favicon.svg');
await sharp(svg,{density:400}).resize(180,180).png().toFile('apple-touch-icon.png');
await sharp(svg,{density:400}).resize(192,192).png().toFile('assets/img/icon-192.png');
await sharp(svg,{density:400}).resize(512,512).png().toFile('assets/img/icon-512.png');
await sharp(svg,{density:400}).resize(32,32).png().toFile('favicon-32.png');
// OG image: graded hero + graphite overlay + text
const ov=Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#2B2E33" stop-opacity=".95"/><stop offset=".6" stop-color="#2B2E33" stop-opacity=".75"/><stop offset="1" stop-color="#2B2E33" stop-opacity=".3"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
<rect x="80" y="92" width="44" height="20" rx="7" fill="#B8684E"/><path d="M124 102h6a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-24v8" fill="none" stroke="#F5F2ED" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="101" y="124" width="10" height="22" rx="3" fill="#F5F2ED"/>
<text x="152" y="128" font-family="Arial, sans-serif" font-size="38" font-weight="800" letter-spacing="2" fill="#F5F2ED">AD TEAM</text>
<text x="80" y="300" font-family="Arial, sans-serif" font-size="62" font-weight="800" fill="#F5F2ED">15 let izkušenj</text>
<text x="80" y="372" font-family="Arial, sans-serif" font-size="62" font-weight="800" fill="#F5F2ED">z zaključnimi deli</text>
<text x="80" y="440" font-family="Arial, sans-serif" font-size="28" fill="#E4DACB">Celovite prenove · Suhomontaža · Talne obloge · Slikopleskarstvo · Čiščenje</text>
<rect x="80" y="490" width="330" height="62" rx="12" fill="#A65A41"/><text x="108" y="531" font-family="Arial, sans-serif" font-size="27" font-weight="700" fill="#fff">068 620 989</text>
<text x="440" y="531" font-family="Arial, sans-serif" font-size="25" fill="#E4DACB">Ljubljana in okolica</text></svg>`);
await sharp('assets/img/og-bg.jpg').composite([{input:ov}]).jpeg({quality:84,mozjpeg:true}).toFile('assets/img/og-image.jpg');
fs.unlinkSync('assets/img/og-bg.jpg');})();
