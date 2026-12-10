// After build: short <title>s and trimmed meta descriptions; free downloads list in llms.txt. Idempotent.
const fs = require("fs"), path = require("path");
const ST = require("./seo-titles.js"), IN = require("./industries.js");
const ROOT = path.join(__dirname, "..", "landing-page"), SITE = "https://xn--chismosacaf-lbb.com", BRAND = " | Chismosa Media";
const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const unesc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&");
function trim(d) {
  if (d.length <= 160) return d;
  const cut = d.slice(0, 158), dot = cut.lastIndexOf(". ");
  if (dot >= 90) return cut.slice(0, dot + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,:;–-]+$/, "") + "…";
}
function walk(dir, out = []) { for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
  const p = path.join(dir, f.name); if (f.isDirectory()) { if (!["social", "psst", "js", "img", "free"].includes(f.name)) walk(p, out); } else if (f.name === "index.html") out.push(p); } return out; }
let n = 0;
for (const file of walk(ROOT)) {
  const u = "/" + path.relative(ROOT, path.dirname(file)).split(path.sep).join("/") + "/"; const key = u === "//" ? "/" : u;
  let s = fs.readFileSync(file, "utf8"), o = s;
  if (ST[key]) { const t = ST[key], full = t.includes("Chismosa Media") || (t + BRAND).length > 60 ? t : t + BRAND;
    s = s.replace(/<title>[^<]*<\/title>/, `<title>${esc(full)}</title>`); }
  s = s.replace(/<meta name="description" content="([^"]*)">/, (m, d) => `<meta name="description" content="${esc(trim(unesc(d)))}">`);
  if (s !== o) { fs.writeFileSync(file, s); n++; }
}
// llms.txt: free downloads
const LP = path.join(ROOT, "llms.txt"); let llms = fs.readFileSync(LP, "utf8");
const sec = `\n## Free downloads\n\nPrintable forms anyone can download for free, no sign-up. Each one is in English, Spanish and Tagalog.\n\n` +
  Object.values(IN.FREE).map(f => `- ${f.en.h.replace(/^Free:\s*/, "")}: ${f.en.p} [PDF](${SITE}${encodeURI(f.pdf)})`).join("\n") + "\n";
llms = llms.replace(/\n## Free downloads[^]*?(?=\n## |$)/, "");
llms = llms.includes("\n## Shop by industry") ? llms.replace("\n## Shop by industry", sec + "\n## Shop by industry") : llms + sec;
// llms.txt: creator affiliate directory
const PI = require("./pitch.js"), CR = require("./creator.js"), U = sl => `https://xn--chismosacaf-lbb.com/${sl}/`;
const csec = `\n## Free resources for creators\n\n- [${CR.HUB.en.h1}](${U(CR.HUB.en.slug)}): ${CR.HUB.en.desc}\n` +
  CR.NICHES.map(n => `- [${n.en.h1}](${U(n.en.slug)}): ${n.en.desc} Also in [Spanish](${U(n.es.slug)}) and [Tagalog](${U(n.tl.slug)}).`).join("\n") + "\n" +
  `- [${PI.en.h1}](${U(PI.en.slug)}): ${PI.en.desc}\n`;
llms = llms.replace(/\n## Free resources for creators[^]*?(?=\n## |$)/, "");
llms = llms.includes("\n## Shop by industry") ? llms.replace("\n## Shop by industry", csec + "\n## Shop by industry") : llms + csec;
fs.writeFileSync(LP, llms);
console.log(`seo pass: ${n} pages updated, llms.txt free downloads: ${Object.keys(IN.FREE).length}`);
