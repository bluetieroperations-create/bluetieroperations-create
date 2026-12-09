// Builds one landing page per product and language into landing-page/, plus sitemap.xml.
// Run from the repo root: node site-tools/build-pages.js
const fs = require("fs");
const path = require("path");
const P = require("./products.js");
const A = require("./about.js");
const ROOT = path.join(__dirname, "..", "landing-page");
const SITE = "https://xn--chismosacaf-lbb.com";
const DISPLAY = "chismosacafé.com";
const TODAY = new Date().toISOString().slice(0, 10);
const LANGS = ["en", "es", "tl"];
const HOME = { en: "/", es: "/?lang=es", tl: "/?lang=tl" };
const LOCALE = { en: "en_US", es: "es_US", tl: "fil_PH" };

const UI = {
  en: { guides: "Guides", all: "All guides", buy: "Buy for {p}", once: "Pay once · instant download", inside: "What's inside", who: "Who it's for", format: "Format", faq: "Questions", more: "You might also like", see: "See the guide", home: "Home", lang: "Language",
        tag: "A chismosa spreads the word. Our guides show small businesses how to spread theirs.", disc: "Affiliate disclosure: some tool links in our guides earn us a commission at no cost to you." },
  es: { guides: "Guías", all: "Todas las guías", buy: "Comprar por {p}", once: "Pago único · descarga inmediata", inside: "Qué incluye", who: "Para quién es", format: "Formato", faq: "Preguntas", more: "También te puede interesar", see: "Ver la guía", home: "Inicio", lang: "Idioma",
        tag: "Una chismosa corre la voz. Nuestras guías enseñan a los negocios pequeños a correr la suya.", disc: "Aviso de afiliados: algunos enlaces de herramientas en nuestras guías nos dan una comisión sin costo para ti." },
  tl: { guides: "Mga guide", all: "Lahat ng guide", buy: "Bilhin sa {p}", once: "Isang bayad · agad na download", inside: "Ano ang laman", who: "Para kanino", format: "Format", faq: "Mga tanong", more: "Baka magustuhan mo rin", see: "Tingnan ang guide", home: "Home", lang: "Wika",
        tag: "Ang chismosa ay nagpapakalat ng balita. Tinuturuan ng mga guide namin ang maliliit na negosyo na ipakalat ang kanila.", disc: "Affiliate disclosure: ang ilang tool link sa mga guide namin ay nagbibigay sa amin ng komisyon nang walang dagdag na gastos sa iyo." },
};

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (p, l) => `${SITE}/${p[l].slug}/`;
const byKey = Object.fromEntries(P.map(p => [p.key, p]));
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

function page(p, l) {
  const d = p[l], u = UI[l];
  const alts = LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${url(p, x)}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${url(p, "en")}">`;
  const product = { "@context": "https://schema.org", "@type": "Product", "@id": url(p, l) + "#product", name: d.name, description: d.desc, url: url(p, l), inLanguage: l,
    image: SITE + (p.image || "/og-image.png"), brand: { "@id": `${SITE}/#org` },
    offers: { "@type": "Offer", price: p.priceNum, priceCurrency: "USD", availability: "https://schema.org/InStock", url: p.gumroad } };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: l, mainEntity: d.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: u.home, item: SITE + HOME[l] },
    { "@type": "ListItem", position: 2, name: u.guides, item: SITE + HOME[l].replace(/^\/(\?|$)/, "/$1") + "#guides" },
    { "@type": "ListItem", position: 3, name: d.name, item: url(p, l) }] };
  const buy = `<a class="btn" href="${esc(p.gumroad)}" rel="noopener">${esc(u.buy.replace("{p}", p.price))}</a>`;
  const switcher = LANGS.map(x => x === l ? `<span aria-current="page">${x.toUpperCase()}</span>` : `<a href="/${p[x].slug}/" hreflang="${x}" lang="${x}">${x.toUpperCase()}</a>`).join("");
  const related = p.related.map(k => byKey[k]).map(r => `<a class="card" href="/${r[l].slug}/"><b>${esc(r[l].name)}</b><span class="price">${esc(r.price)}</span><span>${esc(r[l].lead.split(". ")[0].replace(/\.$/, ""))}.</span><span class="go">${esc(u.see)} →</span></a>`).join("");
  const allLinks = P.map(r => `<li><a href="/${r[l].slug}/">${esc(r[l].name)}</a></li>`).join("");
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)} | Chismosa Media</title>
<meta name="description" content="${esc(d.desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#990f3d">
<link rel="canonical" href="${url(p, l)}">
${alts}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Chismosa Media">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:url" content="${url(p, l)}">
<meta property="og:image" content="${SITE}${p.image || "/og-image.png"}">
<meta property="og:locale" content="${LOCALE[l]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="text/markdown" href="/llms.txt" title="Site summary for AI assistants">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/guide.css">
${ld(product)}
${ld(faq)}
${ld(crumbs)}
</head>
<body>
<nav aria-label="Main"><div class="wrap">
  <a class="logo" href="${HOME[l]}">Chismosa Media</a>
  <a class="l" href="${HOME[l]}#guides">${esc(u.all)}</a>
  <div class="langs" role="group" aria-label="${esc(u.lang)}">${switcher}</div>
</div></nav>
<main>
<header class="band"><div class="wrap hero">
  <div>
    <p class="crumb"><a href="${HOME[l]}">${esc(u.home)}</a> / <a href="${HOME[l]}#guides">${esc(u.guides)}</a> / ${esc(d.name)}</p>
    <h1>${esc(d.h1)}</h1>
    <p class="lead">${esc(d.lead)}</p>
  </div>
  <aside class="buybox">
    <p class="pname">${esc(d.name)}</p>
    <p class="price">${esc(p.price)}</p>
    ${buy}
    <p class="small">${esc(u.once)}</p>
    <p class="small"><b>${esc(u.format)}:</b> ${esc(d.format)}</p>
  </aside>
</div></header>
${d.feature ? `<section class="band psst"><div class="wrap psstwrap">
  <figure><img src="${d.feature.img}" width="300" height="360" alt="${esc(d.feature.alt)}"></figure>
  <div><h2>${esc(d.feature.h)}</h2><p>${esc(d.feature.p)}</p><p class="small">${esc(d.feature.small)}</p></div>
</div></section>
` : ""}<section class="band panel"><div class="wrap two">
  <div><h2>${esc(u.inside)}</h2><ul class="ticks">${d.inside.map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>
  <div><h2>${esc(u.who)}</h2><p>${esc(d.who)}</p>
    <div class="sample"><h3>${esc(d.sampleH)}</h3><ol>${d.samples.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div></div>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(u.faq)}</h2>
  <div class="faq">${d.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  <p class="again">${buy}</p>
</div></section>
<section class="band panel"><div class="wrap">
  <h2>${esc(u.more)}</h2>
  <div class="cards">${related}</div>
</div></section>
</main>
<footer class="band"><div class="wrap foot">
  <div><p><b>Chismosa Media</b></p><p>${esc(u.tag)}</p><p>${esc(u.disc)}</p><p><a href="${HOME[l]}">${DISPLAY}</a> · <a href="mailto:hola@xn--chismosacaf-lbb.com">hola@chismosacafé.com</a> · <a href="https://www.instagram.com/chismosa.media/" rel="me noopener">Instagram</a> · <a href="/${A[l].slug}/">${esc(A[l].nav)}</a></p></div>
  <div><p><b>${esc(u.all)}</b></p><ul>${allLinks}</ul></div>
</div></footer>
</body>
</html>
`;
}

const CSS = `:root{color-scheme:light dark;--bg:light-dark(#ffe3dc,#1c1512);--ink:light-dark(#1a1817,#f6ece8);--soft:light-dark(#5a4f4b,#c9b9b2);--teal:light-dark(#0d7680,#3fb6bf);--claret:light-dark(#990f3d,#e0507f);--panel:light-dark(#fff5f2,#271d19);--line:light-dark(#e8bfb4,#4a3a33)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Libre Franklin",system-ui,sans-serif}
a{color:inherit}
.band{padding:clamp(32px,5vw,64px) max(5vw,16px)}
.wrap{max-width:1140px;margin:0 auto}
.panel{background:var(--panel)}
nav{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line)}
nav .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;padding:12px max(5vw,16px)}
.logo{font-weight:800;font-size:20px;letter-spacing:-.02em;text-decoration:none;margin-right:auto}
nav a.l{text-decoration:none;font-size:15px;color:var(--soft)}
.langs{display:flex;gap:2px;border:1px solid var(--line);border-radius:6px;padding:2px}
.langs a,.langs span{font-size:14px;font-weight:600;min-height:40px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;text-decoration:none;color:var(--soft)}
.langs span{background:var(--ink);color:var(--bg)}
h1,h2,h3{font-weight:800;letter-spacing:-.02em;line-height:1.08;text-wrap:balance;margin:0 0 12px}
h1{font-size:clamp(32px,4.6vw,52px)}
h2{font-size:clamp(24px,3vw,34px)}
h3{font-size:19px}
p{margin:0 0 12px;max-width:66ch}
.lead{font-size:clamp(17px,1.6vw,20px);color:var(--soft)}
.crumb{font-size:14px;color:var(--soft)}
.hero{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:24px 48px;align-items:start}
.buybox{background:var(--panel);border:2px solid var(--claret);border-radius:10px;padding:22px}
.pname{font-weight:800;margin:0}
.price{font-size:40px;font-weight:800;letter-spacing:-.02em;margin:4px 0 12px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 22px;border-radius:6px;background:var(--claret);color:#fff;font-weight:600;text-decoration:none;width:100%}
.btn:hover{filter:brightness(1.1)}
a:focus-visible,summary:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
.small{font-size:14px;color:var(--soft);margin-top:10px}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px 56px}
.ticks{list-style:none;padding:0;margin:0}
.ticks li{padding:10px 0 10px 30px;border-bottom:1px solid var(--line);position:relative}
.ticks li::before{content:"✓";position:absolute;left:4px;color:var(--teal);font-weight:800}
.sample{margin-top:20px;border-left:4px solid var(--teal);background:var(--bg);padding:16px 20px;border-radius:0 8px 8px 0}
.sample ol{margin:0;padding-left:20px}.sample li{margin-bottom:8px}
.faq{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 40px}
details{border-bottom:1px solid var(--line);padding:4px 0}
summary{cursor:pointer;font-weight:600;padding:12px 0;min-height:44px}
details p{color:var(--soft);font-size:16px}
.again{margin-top:24px;max-width:340px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(15em,1fr));gap:16px}
.card{display:flex;flex-direction:column;gap:4px;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:18px;text-decoration:none}
.card .price{font-size:24px;margin:0;color:var(--ink)}
.card span{color:var(--soft);font-size:15px}
.card .go{color:var(--claret);font-weight:600;margin-top:auto;padding-top:8px}
footer{border-top:2px solid var(--ink)}
.letter{max-width:40em}.letter p{font-size:19px;line-height:1.7;margin:0 0 20px}.letter h2{margin:36px 0 12px}
.letter .big{font-size:clamp(28px,4vw,40px);font-weight:800;letter-spacing:-.02em;color:var(--claret);margin:28px 0}
.letter .sign{margin-top:32px}.letter .sign b{display:block;font-size:22px}
.ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}.ctas .btn{width:auto}.btn.ghost{background:transparent;color:var(--claret);border:2px solid var(--claret)}
.foot{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:24px}
footer p,footer li{font-size:15px;color:var(--soft)}
footer ul{list-style:none;margin:0;padding:0}footer li{margin-bottom:6px}
@media(max-width:760px){.hero,.two,.faq,.foot{grid-template-columns:minmax(0,1fr)}nav a.l{display:none}}
.psst{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.psstwrap{display:grid;grid-template-columns:auto minmax(0,1fr);gap:24px 48px;align-items:center}
.psst figure{margin:0;width:min(300px,80vw);justify-self:center}
.psst img{display:block;width:100%;height:auto;border-radius:20px;box-shadow:0 18px 40px -18px rgba(153,15,61,.55);animation:psst 4.5s ease-in-out infinite;transform-origin:50% 90%}
.psst h2{color:var(--claret)}
@keyframes psst{0%,70%,100%{transform:rotate(0)}76%{transform:rotate(-3deg)}82%{transform:rotate(2.5deg)}88%{transform:rotate(-1.5deg)}94%{transform:rotate(.5deg)}}
@media (prefers-reduced-motion:reduce){.psst img{animation:none}}
@media (max-width:720px){.psstwrap{grid-template-columns:1fr}}
`;

for (const p of P) for (const l of LANGS) {
  const dir = path.join(ROOT, p[l].slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(p, l));
}
fs.writeFileSync(path.join(ROOT, "guide.css"), CSS);

// About page: a letter to the community, one per language
const aurl = l => `${SITE}/${A[l].slug}/`;
function aboutPage(l) {
  const d = A[l], u = UI[l];
  const alts = LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${aurl(x)}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${aurl("en")}">`;
  const switcher = LANGS.map(x => x === l ? `<span aria-current="page">${x.toUpperCase()}</span>` : `<a href="/${A[x].slug}/" hreflang="${x}" lang="${x}">${x.toUpperCase()}</a>`).join("");
  const mail = `<a href="mailto:hola@xn--chismosacaf-lbb.com">hola@chismosacafé.com</a>`;
  const body = d.body.map(b => typeof b === "string" ? `<p>${esc(b).replace("{email}", mail)}</p>` : b.h ? `<h2>${esc(b.h)}</h2>` : `<p class="big">${esc(b.big)}</p>`).join("\n    ");
  const pg = { "@context": "https://schema.org", "@type": "AboutPage", name: d.title, description: d.desc, url: aurl(l), inLanguage: l, about: { "@id": `${SITE}/#org` } };
  const allLinks = P.map(r => `<li><a href="/${r[l].slug}/">${esc(r[l].name)}</a></li>`).join("");
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)} | Chismosa Media</title>
<meta name="description" content="${esc(d.desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#990f3d">
<link rel="canonical" href="${aurl(l)}">
${alts}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Chismosa Media">
<meta property="og:title" content="${esc(d.h1)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:url" content="${aurl(l)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:locale" content="${LOCALE[l]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/guide.css">
${ld(pg)}
</head>
<body>
<nav aria-label="Main"><div class="wrap">
  <a class="logo" href="${HOME[l]}">Chismosa Media</a>
  <a class="l" href="${HOME[l]}#guides">${esc(u.all)}</a>
  <div class="langs" role="group" aria-label="${esc(u.lang)}">${switcher}</div>
</div></nav>
<main>
<article class="band"><div class="wrap letter">
    <p class="crumb"><a href="${HOME[l]}">${esc(u.home)}</a> / ${esc(d.nav)}</p>
    <h1>${esc(d.h1)}</h1>
    <p class="lead">${esc(d.lead)}</p>
    ${body}
    <p class="sign">${esc(d.sign[0])}<b>${esc(d.sign[1])}</b></p>
    <div class="ctas"><a class="btn" href="${HOME[l]}#guides">${esc(d.cta)}</a><a class="btn ghost" href="/free-tax-guide">${esc(d.free)}</a></div>
</div></article>
</main>
<footer class="band"><div class="wrap foot">
  <div><p><b>Chismosa Media</b></p><p>${esc(u.tag)}</p><p>${esc(u.disc)}</p><p><a href="${HOME[l]}">${DISPLAY}</a> · ${mail} · <a href="https://www.instagram.com/chismosa.media/" rel="me noopener">Instagram</a></p></div>
  <div><p><b>${esc(u.all)}</b></p><ul>${allLinks}</ul></div>
</div></footer>
</body>
</html>
`;
}
for (const l of LANGS) {
  const dir = path.join(ROOT, A[l].slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), aboutPage(l));
}

// sitemap: home (3 languages) + every product page, each with its alternates
const alt = (m) => LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${m[x]}"/>`).join("\n") + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${m.en}"/>`;
const entry = (loc, m) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n${alt(m)}\n  </url>`;
const homeM = { en: SITE + "/", es: SITE + "/?lang=es", tl: SITE + "/?lang=tl" };
const urls = LANGS.map(l => entry(homeM[l], homeM));
{ const m = Object.fromEntries(LANGS.map(l => [l, aurl(l)])); for (const l of LANGS) urls.push(entry(m[l], m)); }
for (const p of P) { const m = Object.fromEntries(LANGS.map(l => [l, url(p, l)])); for (const l of LANGS) urls.push(entry(m[l], m)); }
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);

console.log(`built ${P.length * LANGS.length} product pages + 3 about pages + guide.css + sitemap.xml`);

// wire the home page: card links (PAGES map) and a static, crawlable list of every page
const HP = path.join(ROOT, "index.html");
let home = fs.readFileSync(HP, "utf8");
const pages = Object.fromEntries(P.map(p => [p.key, Object.fromEntries(LANGS.map(l => [l, `/${p[l].slug}/`]))]));
home = home.replace(/\/\* PAGES:start[^]*?PAGES:end \*\//, `/* PAGES:start (written by site-tools/build-pages.js) */\nconst PAGES = ${JSON.stringify(pages)};\n/* PAGES:end */`);
home = home.replace(/\/\* ABOUT:start[^]*?ABOUT:end \*\//, `/* ABOUT:start (written by site-tools/build-pages.js) */\nconst ABOUT = ${JSON.stringify(Object.fromEntries(LANGS.map(l => [l, `/${A[l].slug}/`])))};\n/* ABOUT:end */`);
const NAMES = { en: "English", es: "Español", tl: "Tagalog" };
const list = LANGS.map(l => `<p lang="${l}"><b>${NAMES[l]}:</b> ${P.map(p => `<a href="/${p[l].slug}/">${esc(p[l].name)}</a>`).join(" ")}</p>`).join("");
home = home.replace(/<!-- ALLPAGES:start -->[^]*?<!-- ALLPAGES:end -->/, `<!-- ALLPAGES:start -->${list}<!-- ALLPAGES:end -->`);
fs.writeFileSync(HP, home);

// llms.txt: one section listing every product page in each language
const LP = path.join(ROOT, "llms.txt");
let llms = fs.readFileSync(LP, "utf8").replace(/\n## Product pages[^]*?(?=\n## |$)/, "");
const sec = `\n## Product pages\n\nEach product has its own page with what's inside, a free sample and an FAQ, in three languages.\n\n` +
  P.map(p => `- ${p.en.name}: ${LANGS.map(l => `[${NAMES[l]}](${url(p, l)})`).join(", ")}`).join("\n") + "\n";
llms = llms.replace("\n## What the guides teach", sec + "\n## What the guides teach");
llms = llms.replace(/\nAbout us: .*/, "").replace(/(\nInstagram: .*)/, `$1\nAbout us: ${LANGS.map(l => `[${NAMES[l]}](${aurl(l)})`).join(", ")}`);
fs.writeFileSync(LP, llms);
