// Tells Bing and other IndexNow search engines about every URL in the sitemap.
// Run by .github/workflows/indexnow.yml after each push that changes the site
// (it replaced the old Netlify deploy-succeeded function when the site moved to Cloudflare Pages).
const HOST = "xn--chismosacaf-lbb.com";
const KEY = "49e2381228c6dd27ff768bb24f877902"; // public by design; also served at /<KEY>.txt

(async () => {
  const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, "&"));
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  });
  console.log("IndexNow", r.status, urlList.length, "URLs", (await r.text()).slice(0, 300));
  if (r.status >= 400) process.exit(1);
})();
