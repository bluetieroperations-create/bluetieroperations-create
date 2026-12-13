// Builds one landing page per product and language into landing-page/, plus sitemap.xml.
// Run from the repo root: node site-tools/build-pages.js
const fs = require("fs");
const path = require("path");
const P = require("./products.js");
const A = require("./about.js");
const TL = require("./tool.js");
const CR = require("./creator.js");
const RG = require("./creators/regions.js");
const OURS = require("./creators/ours.js")
const PR = require("./print-picks.js");
const printBox = (keys, l) => !keys ? "" : `<aside class="probox printbox" id="print-it"><h3>${esc(PR.UI[l].h)}</h3><p class="paidl">${esc(PR.UI[l].paid)}</p><p>${esc(PR.UI[l].p)}</p><ul>${keys.map(k => { const it = PR.ITEMS[k]; return `<li><a href="${esc(it.url)}" rel="sponsored noopener" target="_blank">${esc(it[l][0])} →</a><br><span class="small">${esc(it[l][1])}</span></li>`; }).join("")}</ul></aside>`;;
const PI = require("./pitch.js");
const MY = require("./my-links.js");
const PV = require("./privacy.js");
const privLink = l => `<a href="/${PV[l].slug}/">${esc(PV[l].nav)}</a>`;
// Creator directory outbound links go through /go/join-<slug> so your own referral links can be swapped in (my-links.js).
const JOIN = new Map();
const joinUrl = (name, url) => { const k = "join-" + name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!JOIN.has(k)) JOIN.set(k, url); return MY[k] || "/go/" + k; }; // your link goes straight in the button: CJ/Rakuten/Amazon dislike redirects that hide tracking links
const IN = require("./industries.js");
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
    image: SITE + (p.image || "/og-image.png"), brand: { "@type": "Brand", name: "Chismosa Media" },
    offers: { "@type": "Offer", price: p.priceNum, priceCurrency: "USD", availability: "https://schema.org/InStock", url: p.gumroad,
      shippingDetails: { "@type": "OfferShippingDetails", doesNotShip: true, shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" } },
      hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "US", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 7, returnMethod: "https://schema.org/ReturnByMail", returnFees: "https://schema.org/FreeReturn", refundType: "https://schema.org/FullRefund" } } };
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
  ${printBox(PR.PRODUCTS[p.key], l)}
</div></section>
<section class="band panel"><div class="wrap">
  <h2>${esc(u.more)}</h2>
  <div class="cards">${related}</div>
</div></section>
</main>
<footer class="band"><div class="wrap foot">
  <div><p><b>Chismosa Media</b></p><p>${esc(u.tag)}</p><p>${esc(u.disc)}</p><p><a href="${HOME[l]}">${DISPLAY}</a> · <a href="mailto:hola@xn--chismosacaf-lbb.com">hola@chismosacafé.com</a> · <a href="https://www.instagram.com/chismosa.media/" rel="me noopener">Instagram</a> · <a href="https://www.tiktok.com/@chismosa.media" rel="me noopener">TikTok</a> · <a href="/${A[l].slug}/">${esc(A[l].nav)}</a> · ${privLink(l)}</p></div>
  <div><p><b>${esc(u.all)}</b></p><ul>${allLinks}</ul></div>
</div></footer>
</body>
</html>
`;
}

const CSS = `.affcat{margin:34px 0 0}.affcat h2{margin-bottom:6px}.affgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-top:14px}
/* creator accents: pink only on the beauty niche */
body{--acc:#0d7680;--acc2:#0a5c63;--accbg:light-dark(#E6F4F5,#132729)}
body.n-beauty{--acc:#E0218A;--acc2:#C2187A;--accbg:light-dark(#FFF2F8,#2a1520)}
body.n-fitness{--acc:#E8590C;--acc2:#B8440A;--accbg:light-dark(#FFF0E6,#2a1a10)}
body.n-gaming{--acc:#2F5BEA;--acc2:#1E3FB0;--accbg:light-dark(#EAF0FF,#141c33)}
.aff{display:flex;flex-direction:column;background:var(--bg);border:1px solid var(--line);border-top:4px solid var(--acc);border-radius:10px;padding:16px 18px}
.aff b{font-size:18px}.aff .rate{font-size:26px;font-weight:800;color:var(--acc2);margin:6px 0 0}.aff .rl{font-size:13px;color:var(--soft);text-transform:uppercase;letter-spacing:.05em}
.aff dl{margin:10px 0 12px;font-size:15px;display:grid;grid-template-columns:auto 1fr;gap:2px 10px}.aff dt{color:var(--soft)}.aff dd{margin:0}
.aff a.btn{margin-top:auto;text-align:center;background:var(--acc)}.affshops .aff{border-top-color:var(--claret)}.affshops .aff a.btn{background:var(--claret)}
.tier{margin-top:46px;padding-top:6px}.tier:first-child{margin-top:0}.tierhead{border-radius:14px;padding:18px 22px;margin:0 0 4px;background:var(--ink);color:var(--bg)}.tierhead p{margin:4px 0 0;color:var(--bg);max-width:60em}.tierhead .ftag{display:inline-block;background:var(--acc);color:#fff;font-size:14px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;border-radius:999px;padding:4px 14px;margin:0}
.tier-luxury .tierhead{background:#1a1817;border:2px solid #C9962B}.tier-luxury .tierhead .ftag{background:#C9962B;color:#1a1817}.tier-luxury .aff{border-top-color:#C9962B}.tier-luxury .aff a.btn{background:#1a1817}.tier-luxury .aff .rate{color:#8a6a1d}
.tier-indie .tierhead{background:#3b1f5c}.tier-indie .tierhead .ftag{background:#B8F25C;color:#1a1817}.tier-indie .aff{border-top-color:#7A3FC0}.tier-indie .aff a.btn{background:#5B2A99}.tier-indie .aff .rate{color:#5B2A99}
.badges{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 0}.bdg{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:2px 8px;background:#fff;border:1px solid var(--line);white-space:nowrap}
.bdg-aff{background:#E8F6EF;border-color:#9BD3B5}.bdg-gift{background:#FFF0F7;border-color:#F7B5D6}.bdg-amb{background:#FFF7DD;border-color:#E8C866}.bdg-pro{background:#EEF0FF;border-color:#AEB6F2}.bdg-press{background:#F1F1F1}
.aff.reach{background:#F4E6D2;border:1px solid #D9BF9C;border-top:6px dashed #B98B5E;border-radius:6px}.aff.aff .rnote{font-size:15px;margin:10px 0 12px;color:#3a2f27}
.reach .rnote{font-size:15px;margin:10px 0 12px;color:#3a2f27}.aff.reach a.btn{background:#1F2A44}
.tier-reach .tierhead{background:linear-gradient(115deg,#E7D8FF 0%,#CDEBFF 30%,#D4FBE8 55%,#FFE3D1 80%,#F9D2F0 100%);color:#1a1817;border:1px solid #d9cde8}.tier-reach .tierhead p{color:#1a1817}
.tier-reach .tierhead .ftag{background:#1a1817;color:#fff;border-radius:4px;outline:2px dashed #fff;outline-offset:-5px;padding:6px 14px}
.legend{margin-top:14px}.legend summary{cursor:pointer;font-weight:700}.legend p{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.pb-types{display:grid;gap:8px;margin-bottom:14px}.pb-types label{display:flex!important;align-items:center;gap:10px;min-height:48px;border:2px solid var(--ink);border-radius:8px;padding:0 14px;margin:0;cursor:pointer}.pb-types label:has(input:checked){background:var(--ink);color:var(--bg)}
.pb textarea{font:inherit;font-size:16px;line-height:1.5;padding:10px 12px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink);width:100%;resize:vertical}.pb-out{position:sticky;top:12px}@media(max-width:900px){.pb-out{position:static}}
.affnote{background:var(--accbg);border-left:5px solid var(--acc);border-radius:0 10px 10px 0;padding:12px 16px;font-size:15px}
.netlist{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0}.netlist a{display:inline-block;border:2px solid var(--ink);border-radius:999px;padding:6px 16px;font-weight:700;text-decoration:none}
.ind-picks{display:grid;gap:14px}
.pick{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 20px;align-items:center;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:16px 20px;text-decoration:none}
.pick b{font-size:19px}.pick .price{font-size:22px;margin:0;grid-row:span 2}.pick span{color:var(--soft);font-size:16px}
.freegrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px}.freegrid .freebox{margin:0}.freegrid .freebox h2{font-size:1.35rem}
.bundlebox{display:grid;grid-template-columns:280px minmax(0,1fr);gap:22px;align-items:center;margin-top:22px;background:var(--ink);color:var(--bg);border-radius:10px;padding:22px}
.bundlebox img{width:100%;height:auto;border-radius:6px;display:block}.bundlebox h3{margin:6px 0 8px;color:var(--bg);font-size:1.4rem}.bundlebox p{margin:0 0 12px}
.bundlebox .tag{display:inline-block;background:var(--claret);color:#fff;border-radius:999px;padding:2px 12px;font-weight:700;font-size:14px}.bundlebox s{opacity:.7}
@media(max-width:600px){.bundlebox{grid-template-columns:1fr}.bundlebox img{max-width:320px}}
.probox{margin-top:22px;border:2px solid var(--acc);border-radius:12px;padding:20px 22px;background:var(--accbg)}.probox h3{margin:0 0 10px;color:var(--acc2)}.procols{display:grid;grid-template-columns:1fr 1fr;gap:6px 26px}.probox ul{list-style:none;padding:0;margin:6px 0 10px}.probox li{padding:4px 0}.probox a{color:var(--acc2);font-weight:700}.probox a.btn{color:#fff}.printbox .paidl{font-size:13px;font-weight:700;color:#990f3d;margin:-4px 0 8px}@media(max-width:600px){.procols{grid-template-columns:1fr}}
.thanks{margin:18px 0 0;padding:14px 18px;border-left:5px solid #C9962B;background:#F3F8F5;border-radius:0 12px 12px 0;color:#24473D;font-size:1.05rem;line-height:1.5}.thanks b{display:block;font-size:1.2rem;margin-bottom:4px}
.freebox{background:#990f3d;color:#fff;border-radius:14px;padding:22px;box-shadow:0 12px 30px rgba(153,15,61,.3)}.freebox p{color:#fff}
.freebox .ftag{display:inline-block;background:#fff;color:#990f3d;font-weight:800;letter-spacing:.08em;border-radius:999px;padding:3px 12px;font-size:13px;margin:0 0 10px}
.freebox .fimg{display:block;width:100%;height:190px;object-fit:cover;object-position:top;border-radius:8px;background:#fff;margin:4px 0 12px;box-shadow:0 4px 12px rgba(0,0,0,.25)}
.freebox h2{color:#fff;margin-top:0}.freebox .btn{margin-top:8px;background:#fff;color:#990f3d}.freebox a.btn.ghost{background:transparent;color:#fff;border:2px solid #fff;box-shadow:inset 0 0 0 2px #fff}
.tiplist{counter-reset:t;list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(15em,1fr));gap:16px}
.tiplist li{counter-increment:t;border-top:4px solid var(--teal);padding-top:12px}.tiplist li::before{content:counter(t);display:block;font-weight:800;font-size:28px;color:var(--claret)}
.indnav{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin:0}.indnav a{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border:2px solid var(--ink);border-radius:999px;text-decoration:none;font-weight:600}
.indnav a[aria-current]{background:var(--ink);color:var(--bg)}
.indcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(14em,1fr));gap:16px}
:root{color-scheme:light dark;--bg:light-dark(#ffe3dc,#1c1512);--ink:light-dark(#1a1817,#f6ece8);--soft:light-dark(#5a4f4b,#c9b9b2);--teal:light-dark(#0d7680,#3fb6bf);--claret:light-dark(#990f3d,#e0507f);--panel:light-dark(#fff5f2,#271d19);--line:light-dark(#e8bfb4,#4a3a33)}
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
[hidden]{display:none!important}
.qm{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px 48px;align-items:start}
.qm-form fieldset{border:0;padding:0;margin:0 0 20px}
.qm-form legend{font-weight:800;font-size:22px;letter-spacing:-.01em;margin-bottom:10px;padding:0}
.qm-form label{display:grid;gap:6px;font-size:15px;font-weight:600;margin-bottom:14px}
.qm-form input:not([type=radio]):not([type=checkbox]):not([type=range]):not([type=color]),.qm-form select{font:inherit;font-size:16px;min-height:48px;padding:8px 12px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);width:100%}
.qm-form input[type=range]{width:100%;accent-color:var(--claret);min-height:32px}
.qm-form input[type=color]{width:64px;height:44px;border:1px solid var(--line);border-radius:6px;padding:2px;background:var(--bg)}
.qm-row{display:flex!important;align-items:center;gap:14px}
.qm-check{display:flex!important;align-items:center;gap:10px;font-weight:600}.qm-check input{width:22px;height:22px;accent-color:var(--claret)}
.qm-tabs{display:flex;gap:8px;margin-bottom:14px}.qm-tabs label{flex:1;display:flex!important;align-items:center;justify-content:center;gap:8px;min-height:48px;border:2px solid var(--ink);border-radius:8px;margin:0;cursor:pointer}
.qm-tabs label:has(input:checked){background:var(--ink);color:var(--bg)}.qm-tabs input{accent-color:var(--claret)}
.linkbtn{background:none;border:0;color:var(--claret);font:inherit;font-weight:600;text-decoration:underline;cursor:pointer;padding:0 0 14px;min-height:32px}
.qm-preview{position:relative;background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px;max-width:440px}
.qm-preview canvas,.qm-sign canvas{display:block;width:100%;height:auto}
.qm-empty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:32px;margin:0;color:#5a4f4b;background:#fff;border-radius:12px;max-width:none}
.qm-msg{min-height:1.5em;font-size:15px;font-weight:600;margin-top:12px}.qm-msg.ok{color:var(--teal)}.qm-msg.bad{color:var(--claret)}
.qm-h{font-size:22px;margin:20px 0 10px}
.qm-btns{display:flex;flex-wrap:wrap;gap:10px}.qm-btns .btn{width:auto;flex:1 1 200px;border:0;font:inherit;font-weight:600;cursor:pointer}
.btn.ghost{background:transparent;color:var(--claret);border:2px solid var(--claret)!important}
.qm-sign{background:#fff;border:1px solid var(--line);border-radius:8px;padding:12px;max-width:420px;box-shadow:0 18px 40px -24px rgba(26,24,23,.45)}
.qm-how{padding-left:22px}.qm-how li{margin-bottom:10px}
.qm button:disabled{opacity:.45;cursor:not-allowed}
@media(max-width:760px){.qm{grid-template-columns:minmax(0,1fr)}}
@media print{body *{visibility:hidden}.qm-print,.qm-print *{visibility:visible}.qm-print{position:fixed;inset:0;width:100%}}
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
  <div><p><b>Chismosa Media</b></p><p>${esc(u.tag)}</p><p>${esc(u.disc)}</p><p><a href="${HOME[l]}">${DISPLAY}</a> · ${mail} · <a href="https://www.instagram.com/chismosa.media/" rel="me noopener">Instagram</a> · <a href="https://www.tiktok.com/@chismosa.media" rel="me noopener">TikTok</a> · <a href="/${A[l].slug}/">${esc(A[l].nav)}</a> · ${privLink(l)}</p></div>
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

// Free QR maker: one page per language; the maker script is landing-page/js/qr-maker.js
const turl = l => `${SITE}/${TL[l].slug}/`;
function toolPage(l) {
  const d = TL[l], u = UI[l], t = d.ui, kit = byKey.qr;
  const alts = LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${turl(x)}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${turl("en")}">`;
  const switcher = LANGS.map(x => x === l ? `<span aria-current="page">${x.toUpperCase()}</span>` : `<a href="/${TL[x].slug}/" hreflang="${x}" lang="${x}">${x.toUpperCase()}</a>`).join("");
  const app = { "@context": "https://schema.org", "@type": "WebApplication", name: d.h1, description: d.desc, url: turl(l), inLanguage: l, applicationCategory: "UtilitiesApplication", operatingSystem: "Any (web browser)", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@id": `${SITE}/#org` } };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: l, mainEntity: d.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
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
<link rel="canonical" href="${turl(l)}">
${alts}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Chismosa Media">
<meta property="og:title" content="${esc(d.h1)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:url" content="${turl(l)}">
<meta property="og:image" content="${SITE}/img/scan-me-qr-kit.png">
<meta property="og:locale" content="${LOCALE[l]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/guide.css">
${ld(app)}
${ld(faq)}
</head>
<body>
<nav aria-label="Main"><div class="wrap">
  <a class="logo" href="${HOME[l]}">Chismosa Media</a>
  <a class="l" href="${HOME[l]}#guides">${esc(u.all)}</a>
  <div class="langs" role="group" aria-label="${esc(u.lang)}">${switcher}</div>
</div></nav>
<main>
<header class="band"><div class="wrap">
  <p class="crumb"><a href="${HOME[l]}">${esc(u.home)}</a> / ${esc(d.nav)}</p>
  <h1>${esc(d.h1)}</h1>
  <p class="lead">${esc(d.lead)}</p>
</div></header>
<section class="band panel" id="maker"><div class="wrap qm">
  <form class="qm-form" onsubmit="return false">
    <fieldset><legend>${esc(t.step1)}</legend>
      <div class="qm-tabs" role="radiogroup"><label><input type="radio" name="mode" value="link" checked> ${esc(t.tabLink)}</label><label><input type="radio" name="mode" value="wifi"> ${esc(t.tabWifi)}</label></div>
      <div data-show="link"><label>${esc(t.url)}<input id="qUrl" type="url" inputmode="url" placeholder="${esc(t.urlPh)}" autocomplete="url"></label></div>
      <div data-show="wifi" hidden>
        <label>${esc(t.ssid)}<input id="qSsid" autocomplete="off" spellcheck="false"></label>
        <label>${esc(t.pass)}<input id="qPass" autocomplete="off" spellcheck="false"></label>
        <label>${esc(t.sec)}<select id="qSec"><option value="WPA">${esc(t.secWpa)}</option><option value="WEP">${esc(t.secWep)}</option><option value="nopass">${esc(t.secNone)}</option></select></label>
        <label class="qm-check"><input id="qHidden" type="checkbox"> ${esc(t.hidden)}</label>
      </div>
    </fieldset>
    <fieldset><legend>${esc(t.step2)}</legend>
      <label>${esc(t.logo)}<input id="qLogo" type="file" accept="image/*"></label>
      <button type="button" class="linkbtn" id="qLogoX" hidden>${esc(t.removeLogo)}</button>
      <label>${esc(t.logoSize)}: <output id="qSizeOut">20%</output><input id="qSize" type="range" min="10" max="25" value="20"></label>
      <label class="qm-row">${esc(t.color)} <input id="qColor" type="color" value="#1a1817"></label>
    </fieldset>
    <p class="small">🔒 ${esc(t.private)}<br>${esc(t.static)}</p>
  </form>
  <div class="qm-out">
    <div class="qm-preview"><canvas id="qCanvas" width="600" height="600" role="img" aria-label="${esc(t.previewAlt)}"></canvas><p class="qm-empty" id="qEmpty">${esc(t.empty)}</p></div>
    <p class="qm-msg" id="qMsg" role="status"></p>
    <h2 class="qm-h">${esc(t.step3)}</h2>
    <div class="qm-btns"><button type="button" class="btn" id="qPng">${esc(t.png)}</button><button type="button" class="btn ghost" id="qSvg">${esc(t.svg)}</button></div>
  </div>
</div></section>
<section class="band" id="sign"><div class="wrap qm">
  <form class="qm-form" onsubmit="return false"><fieldset><legend>${esc(t.step4)}</legend>
    <label>${esc(t.heading)}<input id="sTitle"></label>
    <label>${esc(t.business)}<input id="sBiz"></label>
    <label data-show="link">${esc(t.line)}<input id="sLine" placeholder="${esc(t.linePh)}"></label>
    <label class="qm-check" data-show="wifi" hidden><input id="sShow" type="checkbox" checked> ${esc(t.showPass)}</label>
    <label data-show="wifi" hidden>${esc(t.link2)}<input id="sLink2" type="url" inputmode="url" placeholder="${esc(t.link2Ph)}"></label>
    <label data-show="wifi" hidden>${esc(t.kind)}<select id="sKind"><option value="book">${esc(t.kBook)}</option><option value="site">${esc(t.kSite)}</option><option value="review">${esc(t.kReview)}</option><option value="menu">${esc(t.kMenu)}</option></select></label>
    <label class="qm-check"><input id="sCredit" type="checkbox" checked> ${esc(t.credit)}</label>
  </fieldset>
  <div class="qm-btns"><button type="button" class="btn" id="sPng">${esc(t.signPng)}</button><button type="button" class="btn ghost" id="sPrint">${esc(t.print)}</button></div></form>
  <div class="qm-sign"><canvas id="sCanvas" width="1275" height="1650" role="img" aria-label="${esc(t.signAlt)}"></canvas></div>
</div></section>
<section class="band" id="booking"><div class="wrap two">
  <div><h2>${esc(d.bookH)}</h2><p class="lead">${esc(d.bookP)}</p></div>
  <div><ol class="qm-how">${d.bookList.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
  <p>${esc(d.bookTexts)} <a href="/${byKey.texts[l].slug}/"><b>${esc(d.textsCta)}</b></a>, ${esc(d.textsWhy)}</p></div>
</div></section>
<section class="band panel"><div class="wrap two">
  <div><h2>${esc(d.howH)}</h2><ol class="qm-how">${d.how.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>
  <div class="sample"><h3>${esc(d.kitH)}</h3><p>${esc(d.kitP)}</p><a class="btn" href="/${kit[l].slug}/">${esc(d.kitCta)} · ${esc(kit.price)}</a></div>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(d.faqH)}</h2>
  <div class="faq">${d.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</div></section>
</main>
<footer class="band"><div class="wrap foot">
  <div><p><b>Chismosa Media</b></p><p>${esc(u.tag)}</p><p><a href="${HOME[l]}">${DISPLAY}</a> · <a href="mailto:hola@xn--chismosacaf-lbb.com">hola@chismosacafé.com</a> · <a href="https://www.instagram.com/chismosa.media/" rel="me noopener">Instagram</a> · <a href="https://www.tiktok.com/@chismosa.media" rel="me noopener">TikTok</a> · <a href="/${A[l].slug}/">${esc(A[l].nav)}</a> · ${privLink(l)}</p></div>
  <div><p><b>${esc(u.all)}</b></p><ul>${allLinks}</ul></div>
</div></footer>
<script>window.QM_TEXT = ${JSON.stringify(t).replace(/</g, "\\u003c")};</script>
<script src="/js/qrcode.js"></script>
<script src="/js/qr-maker.js"></script>
</body>
</html>
`;
}
for (const l of LANGS) {
  const dir = path.join(ROOT, TL[l].slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), toolPage(l));
}

// Industry pages ("Shop by industry"): a hub plus one page per industry and language
const iurl = (d) => `${SITE}/${d.slug}/`;
function head(l, d, alts, extra) {
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)} | Chismosa Media</title>
<meta name="description" content="${esc(d.desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#990f3d">
<link rel="canonical" href="${iurl(d)}">
${alts}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Chismosa Media">
<meta property="og:title" content="${esc(d.h1)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:url" content="${iurl(d)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:locale" content="${LOCALE[l]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/guide.css">
${extra}
</head>
<body>`;
}
const navFoot = (l, switcher) => [`<nav aria-label="Main"><div class="wrap">
  <a class="logo" href="${HOME[l]}">Chismosa Media</a>
  <a class="l" href="/${IN.HUB[l].slug}/">${esc(IN.HUB[l].nav)}</a>
  <a class="l" href="${HOME[l]}#guides">${esc(UI[l].all)}</a>
  <div class="langs" role="group" aria-label="${esc(UI[l].lang)}">${switcher}</div>
</div></nav>`, `<footer class="band"><div class="wrap foot">
  <div><p><b>Chismosa Media</b></p><p>${esc(UI[l].tag)}</p><p>${esc(UI[l].disc)}</p><p><a href="${HOME[l]}">${DISPLAY}</a> · <a href="mailto:hola@xn--chismosacaf-lbb.com">hola@chismosacafé.com</a> · <a href="https://www.instagram.com/chismosa.media/" rel="me noopener">Instagram</a> · <a href="https://www.tiktok.com/@chismosa.media" rel="me noopener">TikTok</a> · <a href="/${A[l].slug}/">${esc(A[l].nav)}</a> · <a href="/${CR.HUB[l].slug}/">${esc(CR.HUB[l].nav)}</a> · ${privLink(l)}</p></div>
  <div><p><b>${esc(IN.HUB[l].nav)}</b></p><ul>${IN.IND.map(i => `<li><a href="/${i[l].slug}/">${esc(i[l].nav)}</a></li>`).join("")}</ul></div>
</div></footer>
</body>
</html>
`];
const altsFor = (m) => LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${iurl(m[x])}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${iurl(m.en)}">`;
const switchFor = (m, l) => LANGS.map(x => x === l ? `<span aria-current="page">${x.toUpperCase()}</span>` : `<a href="/${m[x].slug}/" hreflang="${x}" lang="${x}">${x.toUpperCase()}</a>`).join("");
const freeBox = (key, l) => { const f = IN.FREE[key], t = f[l];
  const tag = { en: "100% FREE", es: "100% GRATIS", tl: "100% LIBRE" }[l];
  return `<aside class="freebox"><span class="ftag">${tag}</span><h2>${esc(t.h)}</h2>${f.img ? `<a href="${f.pdf}" download tabindex="-1" aria-hidden="true"><img class="fimg" src="${f.img}" alt="${esc(t.h)}" width="420" height="420"></a>` : ""}<p>${esc(t.p)}</p><a class="btn" href="${f.pdf}" download>${esc(t.pdf)}</a> ${f.pptx ? `<a class="btn ghost" href="${f.pptx}" download>${esc(t.pptx)}</a>` : ""}</aside>`; };

const proBox = l => { const P = IN.PRO, t = P[l], li = a => a.map(([n, u]) => `<li><a href="${u}" rel="sponsored noopener">${esc(n)} →</a></li>`).join("");
  return `<aside class="probox"><h3>${esc(t.h)}</h3><div class="procols"><div><b>${esc(t.stores)}</b><ul>${li(P.stores)}</ul></div><div><b>${esc(t.programs)}</b><ul>${li(P.programs)}</ul></div></div><p><a href="/${CR.NICHES[0][l].slug}/">${esc(CR.NICHES[0][l].h1)} →</a></p><p class="small">${esc(t.note)}</p></aside>`; };
const bundleBox = (key, l) => { const b = IN.BUNDLE[key], t = b[l];
  return `<aside class="bundlebox"><img src="${b.img}" alt="${esc(t.h)}" width="1280" height="720" loading="lazy"><div><span class="tag">${esc(t.tag)}</span><h3>${esc(t.h)}</h3><p>${esc(t.p)} <s>${b.was}</s> <b>${b.price}</b></p><a class="btn" href="${b.url}" rel="noopener">${esc(t.cta)} →</a></div></aside>`; };

function industryPage(ind, l) {
  const d = ind[l], u = IN.UI[l], h = IN.HUB[l];
  const [nav, foot] = navFoot(l, switchFor(ind, l));
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: l, mainEntity: d.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: UI[l].home, item: SITE + HOME[l] },
    { "@type": "ListItem", position: 2, name: h.nav, item: iurl(h) },
    { "@type": "ListItem", position: 3, name: d.nav, item: iurl(d) }] };
  const items = { "@context": "https://schema.org", "@type": "ItemList", name: d.h1, itemListElement: ind.picks.map(([k], i) => ({ "@type": "ListItem", position: i + 1, url: url(byKey[k], l), name: byKey[k][l].name })) };
  const picks = ind.picks.map(([k, why]) => { const p = byKey[k];
    return `<a class="pick" href="/${p[l].slug}/"><b>${esc(p[l].name)}</b><span class="price">${esc(p.price)}</span><span>${esc(why[l])}</span></a>`; }).join("");
  const others = IN.IND.map(i => `<li><a href="/${i[l].slug}/"${i === ind ? ' aria-current="page"' : ""}>${esc(i[l].nav)}</a></li>`).join("");
  return `${head(l, d, altsFor(ind), ld(faq) + "\n" + ld(crumbs) + "\n" + ld(items))}
${nav}
<main>
<header class="band"><div class="wrap hero">
  <div>
    <p class="crumb"><a href="${HOME[l]}">${esc(UI[l].home)}</a> / <a href="/${h.slug}/">${esc(h.nav)}</a> / ${esc(d.nav)}</p>
    <h1>${esc(d.h1)}</h1>
    <p class="lead">${esc(d.lead)}</p>${d.thanks ? `<blockquote class="thanks"><b>${esc(d.thanks[0])}</b>${esc(d.thanks[1])}</blockquote>` : ""}
  </div>
  ${freeBox(ind.free, l)}
</div></header>
<section class="band panel"><div class="wrap">
  <h2>${esc(u.picks)}</h2>
  <div class="ind-picks">${picks}</div>
  ${ind.bundle ? bundleBox(ind.bundle, l) : ""}
  ${ind.pro ? proBox(l) : ""}
  ${printBox(PR.INDUSTRIES[ind.key], l)}
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(u.tips)}</h2>
  <ol class="tiplist">${d.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
</div></section>
<section class="band panel"><div class="wrap">
  <h2>${esc(u.faq)}</h2>
  <div class="faq">${d.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(u.others)}</h2>
  <ul class="indnav">${others}</ul>
  <p class="small">${esc(h.soon)}</p>
</div></section>
</main>
${foot}`;
}

function hubPage(l) {
  const h = IN.HUB[l], u = IN.UI[l];
  const [nav, foot] = navFoot(l, switchFor(IN.HUB, l));
  const coll = { "@context": "https://schema.org", "@type": "CollectionPage", name: h.h1, description: h.desc, url: iurl(h), inLanguage: l,
    hasPart: IN.IND.map(i => ({ "@type": "WebPage", name: i[l].h1, url: iurl(i[l]) })) };
  const cards = IN.IND.map(i => `<a class="card" href="/${i[l].slug}/"><b>${esc(i[l].nav)}</b><span>${esc(i[l].lead.split(". ")[0].replace(/\.$/, ""))}.</span><span class="go">${esc(u.picks)} →</span></a>`).join("")
    + `<a class="card" href="${HOME[l]}#guides"><b>${esc(h.allH)}</b><span>${esc(h.allP)}</span><span class="go">${esc(h.allCta)} →</span></a>`;
  return `${head(l, h, altsFor(IN.HUB), ld(coll))}
${nav}
<main>
<header class="band"><div class="wrap">
  <p class="crumb"><a href="${HOME[l]}">${esc(UI[l].home)}</a> / ${esc(h.nav)}</p>
  <h1>${esc(h.h1)}</h1>
  <p class="lead">${esc(h.lead)}</p>
</div></header>
<section class="band panel"><div class="wrap">
  <div class="indcards">${cards}</div>
  <p class="small">${esc(h.soon)}</p>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc({ en: "Free downloads", es: "Descargas gratis", tl: "Libreng download" }[l])}</h2>
  <div class="freegrid">${Object.keys(IN.FREE).map(k => freeBox(k, l)).join("\n")}</div>
</div></section>
</main>
${foot}`;
}
for (const l of LANGS) {
  for (const [d, html] of [[IN.HUB[l], hubPage(l)], ...IN.IND.map(i => [i[l], industryPage(i, l)])]) {
    const dir = path.join(ROOT, d.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }
}

// Creator affiliate programs: hub + one page per niche (data: creator.js, creators/*.js)
const crumbsLd = (l, trail) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ name: UI[l].home, item: SITE + HOME[l] }, ...trail].map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })) });
const faqLd = (l, faq) => ({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: l, mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const nicheCards = (l, skip) => `<div class="ind-picks">${CR.NICHES.filter(n => n !== skip).map(n => `<a class="pick" href="/${n[l].slug}/"><b>${esc(n[l].h1)}</b><span class="price">→</span><span>${esc(n[l].card)}</span></a>`).join("")}</div>`;
const netList = () => `<ul class="netlist">${Object.entries(CR.NET).map(([n, u]) => `<li><a href="${joinUrl(n, u)}" rel="sponsored noopener" target="_blank">${esc(n)} →</a></li>`).join("")}</ul>`;
function creatorPage(n, l) {
  const d = n[l], t = CR.UI[l], H = CR.HUB[l];
  const m = Object.fromEntries(LANGS.map(x => [x, n[x]]));
  const [nav, foot] = navFoot(l, switchFor(m, l));
  const list = { "@context": "https://schema.org", "@type": "ItemList", name: d.h1, itemListElement: n.CATS.flatMap(c => c.items).map((it, i) => ({ "@type": "ListItem", position: i + 1, name: Array.isArray(it) ? it[0] : it.n, url: (x => x.startsWith("/") ? SITE + x : x)(Array.isArray(it) ? it[4] : it.u) })) };
  const badges = b => `<p class="badges">${b.map(k => `<span class="bdg bdg-${k}">${esc(t.badges[k])}</span>`).join("")}</p>`;
  const card = it => Array.isArray(it) ? (([nm, via, rate, ck, u, extra]) => `<div class="aff"><b>${esc(nm)}</b>${badges(["aff", ...(extra || [])])}<span class="rate">${rate ? esc(rate) : esc(t.varies)}</span><span class="rl">${esc(t.pay)}</span>
      <dl><dt>${esc(t.via)}</dt><dd>${esc(via)}</dd><dt>${esc(t.cookie)}</dt><dd>${ck ? esc(t.days(ck)) : esc(t.varies)}</dd></dl>
      <a class="btn" href="${joinUrl(nm, u)}" rel="sponsored noopener" target="_blank" aria-label="${esc(t.apply)}: ${esc(nm)}">${esc(t.apply)} →</a></div>`)(it)
    : `<div class="aff reach"><b>${esc(it.n)}</b>${badges(it.b)}<p class="rnote">${esc(it.note[l])}</p>
      <a class="btn" href="${it.u}" rel="noopener" target="_blank" aria-label="${esc(t.reachBtn)}: ${esc(it.n)}">${esc(t.reachBtn)} →</a></div>`;
  const catHtml = c => `<section class="affcat${c.key === "shops" ? " affshops" : ""}" id="${c.key}">
    <h2>${esc(d.cats[c.key])}</h2>${c.key === "shops" ? `<p>${esc(d.shopsNote)}</p>` : ""}${c.key === "reach" && !n.tiers ? `<p>${esc(t.reachP)}</p>` : ""}
    <div class="affgrid">${c.items.map(card).join("")}</div></section>`;
  const byCat = k => n.CATS.find(c => c.key === k);
  // Optional tiers (e.g. luxury / everyday / emerging): each tier is a group of categories with its own heading.
  const cats = n.tiers
    ? n.tiers.map(T => `<div class="tier tier-${T.key}" id="${T.key}">${d.tiers[T.key] ? `<div class="tierhead"><span class="ftag">${esc(d.tiers[T.key][0])}</span><p>${esc(d.tiers[T.key][1])}</p></div>` : ""}
    ${T.cats.map(byCat).map(catHtml).join("\n")}</div>`).join("\n")
    : n.order.map(byCat).map(catHtml).join("\n");
  const jump = n.tiers
    ? n.tiers.map(T => `<li><a href="#${T.key}">${esc(d.tiers[T.key] ? d.tiers[T.key][0] : d.cats[T.cats[0]].replace(/ \(.*\)$/, ""))}</a></li>`).join("")
    : n.order.map(k => `<li><a href="#${k}">${esc(d.cats[k].replace(/ \(.*\)$/, ""))}</a></li>`).join("");
  const boxes = [`<div class="probox"><h3>${esc(t.pitchH)}</h3><p>${esc(t.pitchP)}</p><a class="btn" href="/${PI[l].slug}/">${esc(t.pitchCta)}</a></div>`];
  if (d.proH) boxes.push(`<div class="probox"><h3>${esc(d.proH)}</h3><p>${esc(d.proP)}</p><a class="btn" href="/${IN.IND.find(i => i.key === "mua")[l].slug}/">${esc(d.proCta)}</a></div>`);
  if (d.kitH && n.kit) { const k = byKey[n.kit]; boxes.push(`<div class="probox"><h3>${esc(d.kitH)}</h3><p>${esc(d.kitP)}</p><a class="btn" href="/${k[l].slug}/">${esc(d.kitCta)} · ${esc(k.price)}</a></div>`); }
  return `${head(l, d, altsFor(m), ld(faqLd(l, d.faq)) + "\n" + ld(crumbsLd(l, [{ name: H.nav, item: iurl(H) }, { name: d.nav, item: iurl(d) }])) + "\n" + ld(list)).replace("<body>", `<body class="n-${n.key}">`)}
${nav}
<main>
<header class="band"><div class="wrap">
  <p class="crumb"><a href="${HOME[l]}">${esc(UI[l].home)}</a> / <a href="/${H.slug}/">${esc(H.nav)}</a> / ${esc(d.nav)}</p>
  <h1>${esc(d.h1)}</h1>
  <p class="lead">${esc(d.lead)}</p>
  <ul class="netlist">${jump}</ul>
  <details class="legend"><summary>${esc(t.legend)}</summary><p>${Object.keys(t.badges).map(k => `<span class="bdg bdg-${k}">${esc(t.badges[k])}</span>`).join(" ")}</p></details>
</div></header>
<section class="band panel"><div class="wrap">
  ${cats}
  <p class="affnote">${esc(t.note)}</p>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(d.stepsH)}</h2>
  <ol class="tiplist">${d.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
  <h2 style="margin-top:36px">${esc(t.netH)}</h2>
  <p>${esc(t.netP)}</p>
  ${netList()}
</div></section>
${boxes.length ? `<section class="band panel"><div class="wrap two">${boxes.join("\n  ")}</div></section>` : ""}
<section class="band${boxes.length ? "" : " panel"}"><div class="wrap">
  <h2>${esc(IN.UI[l].faq)}</h2>
  <div class="faq">${d.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(t.others)}</h2>
  ${nicheCards(l, n)}
</div></section>
</main>
${foot}`;
}
function creatorHub(l) {
  const H = CR.HUB[l], t = CR.UI[l];
  const m = CR.HUB;
  const [nav, foot] = navFoot(l, switchFor(m, l));
  const list = { "@context": "https://schema.org", "@type": "ItemList", name: H.h1, itemListElement: CR.NICHES.map((n, i) => ({ "@type": "ListItem", position: i + 1, name: n[l].h1, url: iurl(n[l]) })) };
  return `${head(l, H, altsFor(m), ld(crumbsLd(l, [{ name: H.nav, item: iurl(H) }])) + "\n" + ld(list))}
${nav}
<main>
<header class="band"><div class="wrap">
  <p class="crumb"><a href="${HOME[l]}">${esc(UI[l].home)}</a> / ${esc(H.nav)}</p>
  <h1>${esc(H.h1)}</h1>
  <p class="lead">${esc(H.lead)}</p>
</div></header>
<section class="band panel"><div class="wrap">
  <h2>${esc(H.pick)}</h2>
  ${nicheCards(l)}
</div></section>
${OURS.live ? `<section class="band" id="earn-with-us"><div class="wrap"><div class="probox">
  <h2>${esc(OURS[l].h)}</h2>
  <p>${esc(OURS[l].p)}</p>
  <p><a class="btn" href="${OURS.url}" target="_blank" rel="noopener">${esc(OURS[l].btn)} →</a></p>
</div></div></section>` : ""}
<section class="band" id="latam-philippines"><div class="wrap">
  <h2>${esc(RG.text[l].h)}</h2>
  <p>${esc(RG.text[l].p)}</p>
  ${RG.cats.map(c => `<h3 class="affcat">${esc(RG.text[l].cats[c.key])}</h3><div class="affgrid">${c.items.map(it => `<div class="aff"><b>${esc(it.n)}</b><p class="rnote">${esc(it.note[l])}</p>${it.u ? `<a class="btn" href="${joinUrl(it.n, it.u)}" rel="sponsored noopener" target="_blank" aria-label="${esc(RG.text[l].apply)}: ${esc(it.n)}">${esc(RG.text[l].apply)} →</a>` : ""}</div>`).join("")}</div>`).join("")}
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(H.readyH)}</h2>
  <p>${esc(H.readyP)}</p>
  <ol class="tiplist">${H.ready.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(H.basicsH)}</h2>
  <ol class="tiplist">${H.basics.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
  <h2 style="margin-top:36px">${esc(t.netH)}</h2>
  <p>${esc(t.netP)}</p>
  ${netList()}
  <p class="affnote">${esc(t.note)}</p>
  <div class="probox"><h3>${esc(t.pitchH)}</h3><p>${esc(t.pitchP)}</p><a class="btn" href="/${PI[l].slug}/">${esc(t.pitchCta)}</a></div>
</div></section>
</main>
${foot}`;
}
for (const l of LANGS) {
  for (const [d, html] of [[CR.HUB[l], creatorHub(l)], ...CR.NICHES.map(n => [n[l], creatorPage(n, l)])]) {
    const dir = path.join(ROOT, d.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }
}

// Free brand pitch email builder (text: pitch.js, script: landing-page/js/pitch-builder.js)
function pitchPage(l) {
  const d = PI[l], t = d.ui, m = PI;
  const [nav, foot] = navFoot(l, switchFor(m, l));
  const app = { "@context": "https://schema.org", "@type": "WebApplication", name: d.h1, description: d.desc, url: iurl(d), inLanguage: l, applicationCategory: "BusinessApplication", operatingSystem: "Any (web browser)", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@id": `${SITE}/#org` } };
  const inp = (id, label, ph = "", type = "text") => `<label>${esc(label)}<input id="${id}" type="${type}" placeholder="${esc(ph)}" autocomplete="off"></label>`;
  const types = Object.entries(t.types).map(([k, v], i) => `<label><input type="radio" name="ptype" value="${k}"${i ? "" : " checked"}> ${esc(v)}</label>`).join("");
  const kit = byKey.mua;
  return `${head(l, d, altsFor(m), ld(app) + "\n" + ld(faqLd(l, d.faq)) + "\n" + ld(crumbsLd(l, [{ name: CR.HUB[l].nav, item: iurl(CR.HUB[l]) }, { name: d.nav, item: iurl(d) }])))}
${nav}
<main>
<header class="band"><div class="wrap">
  <p class="crumb"><a href="${HOME[l]}">${esc(UI[l].home)}</a> / <a href="/${CR.HUB[l].slug}/">${esc(CR.HUB[l].nav)}</a> / ${esc(d.nav)}</p>
  <h1>${esc(d.h1)}</h1>
  <p class="lead">${esc(d.lead)}</p>
</div></header>
<section class="band panel" id="builder"><div class="wrap qm pb" data-words="${esc(t.words)}" data-copied="${esc(t.copied)}">
  <form class="qm-form" onsubmit="return false">
    <fieldset><legend>${esc(t.type)}</legend><div class="pb-types">${types}</div>
      <label>${esc(t.lang)}<select id="pLang">${[["en", "English"], ["es", "Español"], ["tl", "Tagalog"]].map(([k, v]) => `<option value="${k}"${k === l ? " selected" : ""}>${v}</option>`).join("")}</select></label></fieldset>
    <fieldset><legend>${esc(t.you)}</legend>
      ${inp("pName", t.name)}${inp("pHandle", t.handle, "@")}
      <label>${esc(t.platform)}<select id="pPlatform">${["Instagram", "TikTok", "YouTube", "Twitch", "Instagram & TikTok"].map(x => `<option>${x}</option>`).join("")}</select></label>
      ${inp("pNiche", t.niche)}${inp("pFollowers", t.followers, "12K")}${inp("pEng", t.eng, t.engPh)}${inp("pAudience", t.audience, t.audiencePh)}${inp("pCity", t.city)}</fieldset>
    <fieldset><legend>${esc(t.brand)}</legend>
      ${inp("pBrand", t.brandName)}${inp("pProduct", t.product, t.productPh)}${inp("pWin", t.win, t.winPh)}${inp("pLink", t.link, "https://", "url")}</fieldset>
  </form>
  <div class="pb-out">
    <h2 class="qm-h">${esc(t.out)}</h2>
    <div class="qm-form"><label>${esc(t.subj)}<input id="pSubj"></label>
    <label>${esc(t.body)}<textarea id="pBody" rows="18"></textarea></label></div>
    <p class="small" id="pCount"></p>
    <div class="qm-btns"><button type="button" class="btn" id="pCopy">${esc(t.copy)}</button><button type="button" class="btn ghost" id="pCopyBody">${esc(t.copyBody)}</button><button type="button" class="btn ghost" id="pMail">${esc(t.mail)}</button></div>
    <p class="qm-msg ok" id="pMsg" role="status"></p>
    <p class="small">🔒 ${esc(t.private)}</p>
  </div>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(d.tipsH)}</h2>
  <ol class="tiplist">${d.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
</div></section>
<section class="band panel"><div class="wrap two">
  <div class="probox"><h3>${esc(d.dirH)}</h3><p>${esc(d.dirP)}</p><a class="btn" href="/${CR.HUB[l].slug}/">${esc(d.dirCta)}</a></div>
  <div class="probox"><h3>${esc(d.kitH)}</h3><p>${esc(d.kitP)}</p><a class="btn" href="/${kit[l].slug}/">${esc(d.kitCta)} · ${esc(kit.price)}</a></div>
</div></section>
<section class="band"><div class="wrap">
  <h2>${esc(IN.UI[l].faq)}</h2>
  <div class="faq">${d.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</div></section>
</main>
<script src="/js/pitch-builder.js"></script>
${foot}`;
}
for (const l of LANGS) {
  const dir = path.join(ROOT, PI[l].slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), pitchPage(l));
}

// Privacy policy (data: privacy.js), one page per language
function privacyPage(l) {
  const d = PV[l], m = PV;
  const [nav, foot] = navFoot(l, switchFor(m, l));
  const mail = `<a href="mailto:hola@xn--chismosacaf-lbb.com">hola@chismosacafé.com</a>`;
  const tx = s => esc(s).split("{email}").join(mail);
  const body = d.body.map(b => typeof b === "string" ? `<p>${tx(b)}</p>` : b.h ? `<h2>${esc(b.h)}</h2>` : `<ul>${b.ul.map(i => `<li>${tx(i)}</li>`).join("")}</ul>`).join("\n    ");
  const pg = { "@context": "https://schema.org", "@type": "WebPage", name: d.title, description: d.desc, url: iurl(d), inLanguage: l, dateModified: PV.updated, publisher: { "@id": `${SITE}/#org` } };
  return `${head(l, d, altsFor(m), ld(pg))}
${nav}
<main>
<article class="band"><div class="wrap letter">
    <p class="crumb"><a href="${HOME[l]}">${esc(UI[l].home)}</a> / ${esc(d.nav)}</p>
    <h1>${esc(d.h1)}</h1>
    <p class="small">${esc(d.updatedLabel)}: <time datetime="${PV.updated}">${esc(d.updatedDate)}</time></p>
    <p class="lead">${esc(d.lead)}</p>
    ${body}
</div></article>
</main>
${foot}`;
}
for (const l of LANGS) {
  const dir = path.join(ROOT, PV[l].slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), privacyPage(l));
}

// Write the creator join links into _redirects (managed block). Your link wins over the official page.
{ const RP = path.join(ROOT, "_redirects"), A = "# --- creator join links (generated by build-pages.js; edit site-tools/my-links.js) ---", Z = "# --- end creator join links ---";
  for (const k of Object.keys(MY)) if (!JOIN.has(k)) console.warn("my-links.js: unknown key " + k);
  const block = [A, ...[...JOIN].map(([k, u]) => `/go/${k.padEnd(30)} ${MY[k] || u}   302`), Z].join("\n");
  let r = fs.readFileSync(RP, "utf8"); const i = r.indexOf(A);
  r = i >= 0 ? r.slice(0, i) + block + r.slice(r.indexOf(Z) + Z.length) : r.trimEnd() + "\n\n" + block + "\n";
  fs.writeFileSync(RP, r); console.log(`join links: ${JOIN.size} (${Object.keys(MY).length} yours)`); }

// sitemap: home (3 languages) + every product page, each with its alternates
const alt = (m) => LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${m[x]}"/>`).join("\n") + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${m.en}"/>`;
const entry = (loc, m) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n${alt(m)}\n  </url>`;
const homeM = { en: SITE + "/", es: SITE + "/?lang=es", tl: SITE + "/?lang=tl" };
const urls = LANGS.map(l => entry(homeM[l], homeM));
{ const m = Object.fromEntries(LANGS.map(l => [l, aurl(l)])); for (const l of LANGS) urls.push(entry(m[l], m)); }
{ const m = Object.fromEntries(LANGS.map(l => [l, turl(l)])); for (const l of LANGS) urls.push(entry(m[l], m)); }
for (const x of [CR.HUB, ...CR.NICHES, PI, PV]) { const m = Object.fromEntries(LANGS.map(l => [l, iurl(x[l])])); for (const l of LANGS) urls.push(entry(m[l], m)); }
for (const p of P) { const m = Object.fromEntries(LANGS.map(l => [l, url(p, l)])); for (const l of LANGS) urls.push(entry(m[l], m)); }
for (const x of [IN.HUB, ...IN.IND]) { const m = Object.fromEntries(LANGS.map(l => [l, iurl(x[l])])); for (const l of LANGS) urls.push(entry(m[l], m)); }
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);

console.log(`built ${(IN.IND.length + 1) * LANGS.length} industry pages + ${P.length * LANGS.length} product pages + 3 about pages + 3 QR maker pages + ${(CR.NICHES.length + 1) * 3} creator affiliate pages + 3 pitch builder pages + 3 privacy pages + guide.css + sitemap.xml`);

// wire the home page: card links (PAGES map) and a static, crawlable list of every page
const HP = path.join(ROOT, "index.html");
let home = fs.readFileSync(HP, "utf8");
const pages = Object.fromEntries(P.map(p => [p.key, Object.fromEntries(LANGS.map(l => [l, `/${p[l].slug}/`]))]));
home = home.replace(/\/\* PAGES:start[^]*?PAGES:end \*\//, `/* PAGES:start (written by site-tools/build-pages.js) */\nconst PAGES = ${JSON.stringify(pages)};\n/* PAGES:end */`);
home = home.replace(/\/\* ABOUT:start[^]*?ABOUT:end \*\//, `/* ABOUT:start (written by site-tools/build-pages.js) */\nconst ABOUT = ${JSON.stringify(Object.fromEntries(LANGS.map(l => [l, `/${A[l].slug}/`])))};\n/* ABOUT:end */`);
{ const lat = Object.fromEntries(LANGS.map(l => [l, { "": `/${CR.HUB[l].slug}/`, latam: `/${CR.HUB[l].slug}/#latam-philippines`, pitch: `/${PI[l].slug}/`, ...Object.fromEntries(CR.NICHES.map(n => [n.key, `/${n[l].slug}/`])) }]));
  home = home.replace(/\/\* CRL:start[^]*?CRL:end \*\//, `/* CRL:start (written by site-tools/build-pages.js) */\nconst CRL = ${JSON.stringify(lat)};\n/* CRL:end */`); }
home = home.replace(/\/\* PRIV:start[^]*?PRIV:end \*\//, `/* PRIV:start (written by site-tools/build-pages.js) */\nconst PRIV = ${JSON.stringify(Object.fromEntries(LANGS.map(l => [l, `/${PV[l].slug}/`])))};\n/* PRIV:end */`);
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
llms = llms.replace(/\nFree QR code maker: .*/, "").replace(/(\nInstagram: .*)/, `$1\nFree QR code maker: ${LANGS.map(l => `[${NAMES[l]}](${turl(l)})`).join(", ")}`);
llms = llms.replace(/\nAbout us: .*/, "").replace(/(\nInstagram: .*)/, `$1\nAbout us: ${LANGS.map(l => `[${NAMES[l]}](${aurl(l)})`).join(", ")}`);
{ const isec = `\n## Shop by industry\n\nPages that pick the right guides for one kind of business, with a free download made for that trade.\n\n` +
  [IN.HUB, ...IN.IND].map(x => `- ${x.en.nav}: ${LANGS.map(l => `[${NAMES[l]}](${iurl(x[l])})`).join(", ")}`).join("\n") + "\n";
  llms = llms.replace(/\n## Shop by industry[^]*?(?=\n## |$)/, "").replace("\n## What the guides teach", isec + "\n## What the guides teach"); }
fs.writeFileSync(LP, llms);
require("./seo-pass.js");
