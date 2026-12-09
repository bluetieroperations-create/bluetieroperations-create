// Tells Bing and other IndexNow search engines about every URL in the sitemap.
// deploy-succeeded.js runs automatically after each successful Netlify deploy.
// indexnow.js does the same on demand: /.netlify/functions/indexnow?key=<KEY>
const HOST = "xn--chismosacaf-lbb.com";
const KEY = "49e2381228c6dd27ff768bb24f877902"; // public by design; also served at /<KEY>.txt

async function ping() {
  const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, "&"));
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  });
  const out = { indexnow_status: r.status, urls: urlList.length, response: (await r.text()).slice(0, 300) };
  console.log("IndexNow", JSON.stringify(out));
  return out;
}

exports.handler = async (event) => {
  if (event && event.queryStringParameters !== undefined && event.httpMethod) {
    if ((event.queryStringParameters || {}).key !== KEY) return { statusCode: 404, body: "Not found" };
  }
  try {
    const out = await ping();
    return { statusCode: 200, headers: { "content-type": "application/json" }, body: JSON.stringify(out) };
  } catch (e) {
    console.log("IndexNow failed", e.message);
    return { statusCode: 500, body: "IndexNow ping failed: " + e.message };
  }
};
