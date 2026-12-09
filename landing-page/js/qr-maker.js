// Free QR code maker for chismosacafé.com. Runs entirely in the browser: nothing is uploaded.
// Uses qrcode-generator (MIT, Kazuhiko Arase) from /js/qrcode.js. Page text comes from window.QM_TEXT.
(() => {
  const T = window.QM_TEXT, $ = id => document.getElementById(id);
  qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
  const INK = "#1a1817", CLARET = "#990f3d", TEAL = "#0d7680", SOFT = "#5a4f4b";
  // second code on the Wi-Fi sign: trilingual label for what it opens
  const KIND = { book: ["Book your next visit", "Agenda tu próxima cita · I-book ang susunod mong appointment"],
    site: ["Visit our website", "Visita nuestra página · Bisitahin ang website namin"],
    review: ["Leave us a review", "Déjanos una reseña · Mag-iwan ng review"],
    menu: ["See our menu", "Mira nuestro menú · Tingnan ang menu namin"] };
  const WIFI2 = ["Join our Wi-Fi", "Conéctate al Wi-Fi · Kumonekta sa Wi-Fi"];
  const SUB = { wifi: "Scan to connect · Escanea para conectarte · I-scan para kumonekta", link: "Scan me · Escanéame · I-scan mo ako", two: "Point your camera · Apunta la cámara · Itapat ang camera" };
  let logo = null, logoURL = "", qr = null, lastData = "", checkTimer;

  const mode = () => document.querySelector("input[name=mode]:checked").value;
  const wifiEsc = s => s.replace(/([\\;,:"])/g, "\\$1");
  function data() {
    if (mode() === "link") {
      let u = $("qUrl").value.trim();
      if (!u) return "";
      if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;   // "mysite.com" -> "https://mysite.com"
      return u;
    }
    const ssid = $("qSsid").value, sec = $("qSec").value, pass = $("qPass").value;
    if (!ssid) return "";
    return `WIFI:T:${sec};S:${wifiEsc(ssid)};${sec === "nopass" ? "" : `P:${wifiEsc(pass)};`}${$("qHidden").checked ? "H:true;" : ""};`;
  }
  function make(d) {
    try { const q = qrcode(0, "H"); q.addData(d, "Byte"); q.make(); return q; } catch (e) { return null; }
  }
  // perceived brightness 0..1: phones need a dark code on a light background
  const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };

  // draw the code (with a 4-module quiet zone) into ctx at x,y, size px; logo centered on a white rounded square
  function drawCode(ctx, q, x, y, size, color) {
    const n = q.getModuleCount(), m = size / (n + 8);
    ctx.fillStyle = "#fff"; ctx.fillRect(x, y, size, size);
    ctx.fillStyle = color;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c))
      ctx.fillRect(Math.floor(x + (c + 4) * m), Math.floor(y + (r + 4) * m), Math.ceil(m), Math.ceil(m));
    if (logo) {
      const box = n * m * (+$("qSize").value / 100), pad = box * 0.1, bx = x + size / 2 - box / 2, by = y + size / 2 - box / 2;
      ctx.fillStyle = "#fff"; roundRect(ctx, bx, by, box, box, box * 0.18); ctx.fill();
      const s = Math.min((box - 2 * pad) / logo.width, (box - 2 * pad) / logo.height), w = logo.width * s, h = logo.height * s;
      ctx.drawImage(logo, x + size / 2 - w / 2, y + size / 2 - h / 2, w, h);
    }
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function msg(text, cls) { const e = $("qMsg"); e.textContent = text; e.className = "qm-msg" + (cls ? " " + cls : ""); }

  function render() {
    const d = data(), color = $("qColor").value, c = $("qCanvas"), ctx = c.getContext("2d");
    $("qSizeOut").textContent = $("qSize").value + "%";
    qr = d ? make(d) : null;
    const has = !!qr;
    $("qEmpty").hidden = has;
    ["qPng", "qSvg", "sPng", "sPrint"].forEach(id => $(id).disabled = !has);
    if (!d) { ctx.clearRect(0, 0, c.width, c.height); msg(""); renderSign(); return; }
    if (!qr) { ctx.clearRect(0, 0, c.width, c.height); $("qEmpty").hidden = false; msg(T.long, "bad"); renderSign(); return; }
    drawCode(ctx, qr, 0, 0, c.width, color);
    lastData = d;
    if (lum(color) > 0.55) msg(T.light, "bad"); else check(c, d);
    renderSign();
  }

  // scan check with the browser's own QR reader where there is one (Chrome on Android and Mac)
  function check(canvas, d) {
    clearTimeout(checkTimer);
    if (!("BarcodeDetector" in window)) { msg(T.test); return; }
    checkTimer = setTimeout(async () => {
      try {
        const det = new BarcodeDetector({ formats: ["qr_code"] }), r = await det.detect(canvas);
        if (d !== lastData) return;
        msg(r.some(x => x.rawValue === d) ? T.ok : T.bad, r.some(x => x.rawValue === d) ? "ok" : "bad");
      } catch (e) { msg(T.test); }
    }, 250);
  }

  // the printable sign: letter size at 150 dpi, trilingual subtitle
  function renderSign() {
    const c = $("sCanvas"), ctx = c.getContext("2d"), W = c.width, H = c.height, wifi = mode() === "wifi";
    const font = (w, s) => `${w} ${s}px "Libre Franklin", system-ui, sans-serif`;
    const fit = (text, w, s, max) => { ctx.font = font(w, s); while (ctx.measureText(text).width > max && s > 14) { s -= 2; ctx.font = font(w, s); } return s; };
    const centre = (text, y, w, s, color, max = W - 220) => { if (!text) return; fit(text, w, s, max); ctx.fillStyle = color; ctx.fillText(text, W / 2, y); };
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = CLARET; ctx.lineWidth = 14; roundRect(ctx, 50, 50, W - 100, H - 100, 40); ctx.stroke();
    ctx.fillStyle = TEAL; ctx.fillRect(50 + 40, 50, W - 180, 14);
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    const biz = $("sBiz").value.trim(), title = $("sTitle").value.trim() || (wifi ? T.wifiTitle : T.scanTitle);
    let y = 170;
    if (biz) { centre(biz.toUpperCase(), y, 800, 44, SOFT); y += 150; } else y += 60;
    centre(title, y, 800, 128, CLARET); y += 70;
    let link2 = wifi ? $("sLink2").value.trim() : "";
    if (link2 && !/^[a-z][a-z0-9+.-]*:/i.test(link2)) link2 = "https://" + link2;
    const q2 = link2 ? make(link2) : null;
    centre(q2 ? SUB.two : SUB[wifi ? "wifi" : "link"], y, 600, 36, INK);
    if (q2) { twoCodes(ctx, W, H, y, q2, font, fit); if ($("sCredit").checked) centre("Free sign maker: chismosacafé.com", H - 92, 400, 24, "#8a7d78"); return; }
    const size = 840, qx = (W - size) / 2, qy = y + 40;
    if (qr) drawCode(ctx, qr, qx, qy, size, $("qColor").value);
    else { ctx.fillStyle = "#eee"; ctx.fillRect(qx, qy, size, size); }
    y = qy + size + 70;
    if (wifi && $("sShow").checked && $("qSsid").value) {
      centre(`${T.ssidLabel}: ${$("qSsid").value}`, y, 800, 46, INK); y += 64;
      if ($("qSec").value !== "nopass" && $("qPass").value) centre(`${T.passLabel}: ${$("qPass").value}`, y, 600, 42, INK);
    } else if (!wifi) centre($("sLine").value.trim(), y + 10, 800, 52, INK);
    if ($("sCredit").checked) centre("Free sign maker: chismosacafé.com", H - 92, 400, 24, "#8a7d78");
  }

  // Wi-Fi code on the left, booking (or website, review, menu) code on the right
  function twoCodes(ctx, W, H, y, q2, font, fit) {
    const at = (text, x, yy, w, s, color, max) => { if (!text) return; fit(text, w, s, max); ctx.fillStyle = color; ctx.fillText(text, x, yy); };
    const size = 520, gap = 60, lx = (W - 2 * size - gap) / 2, rx = lx + size + gap, cx = [lx + size / 2, rx + size / 2];
    const qy = y + 290, k = KIND[$("sKind").value] || KIND.book, color = $("qColor").value;
    [[WIFI2, TEAL], [k, CLARET]].forEach(([lab, col], i) => {
      at(lab[0], cx[i], qy - 92, 800, 44, col, size + 20);
      at(lab[1], cx[i], qy - 40, 600, 24, INK, size + 30);
    });
    if (qr) drawCode(ctx, qr, lx, qy, size, color); else { ctx.fillStyle = "#eee"; ctx.fillRect(lx, qy, size, size); }
    drawCode(ctx, q2, rx, qy, size, color);
    let ty = qy + size + 64;
    if ($("sShow").checked && $("qSsid").value) {
      at(`${T.ssidLabel}: ${$("qSsid").value}`, cx[0], ty, 800, 34, INK, size + 40);
      if ($("qSec").value !== "nopass" && $("qPass").value) at(`${T.passLabel}: ${$("qPass").value}`, cx[0], ty + 50, 600, 32, INK, size + 40);
    }
    ctx.strokeStyle = "#e8bfb4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2, qy - 120); ctx.lineTo(W / 2, qy + size + 120); ctx.stroke();
  }

  function download(href, name) { const a = document.createElement("a"); a.href = href; a.download = name; document.body.append(a); a.click(); a.remove(); }
  function pngOf(q, px) { const c = document.createElement("canvas"); c.width = c.height = px; drawCode(c.getContext("2d"), q, 0, 0, px, $("qColor").value); return c.toDataURL("image/png"); }
  function svgOf(q) {
    const n = q.getModuleCount(), S = n + 8, color = $("qColor").value; let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`;
    let lg = "";
    if (logo) {
      const box = n * (+$("qSize").value / 100), p = box * 0.1, o = S / 2 - box / 2;
      lg = `<rect x="${o}" y="${o}" width="${box}" height="${box}" rx="${box * 0.18}" fill="#fff"/><image href="${logoURL}" x="${o + p}" y="${o + p}" width="${box - 2 * p}" height="${box - 2 * p}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" shape-rendering="crispEdges"><rect width="${S}" height="${S}" fill="#fff"/><path d="${d}" fill="${color}"/>${lg}</svg>`;
  }
  const fname = ext => (mode() === "wifi" ? "wifi-qr-code" : "qr-code") + "." + ext;

  // events
  document.querySelectorAll("input[name=mode]").forEach(r => r.addEventListener("change", () => {
    document.querySelectorAll("[data-show]").forEach(e => e.hidden = e.dataset.show !== mode());
    render();
  }));
  ["qUrl", "qSsid", "qPass", "qSec", "qHidden", "qSize", "qColor"].forEach(id => $(id).addEventListener("input", render));
  ["sTitle", "sBiz", "sLine", "sShow", "sCredit", "sLink2", "sKind"].forEach(id => $(id).addEventListener("input", renderSign));
  $("qLogo").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { const im = new Image(); im.onload = () => { logo = im; logoURL = rd.result; $("qLogoX").hidden = false; render(); }; im.src = rd.result; };
    rd.readAsDataURL(f);
  });
  $("qLogoX").addEventListener("click", () => { logo = null; logoURL = ""; $("qLogo").value = ""; $("qLogoX").hidden = true; render(); });
  $("qPng").addEventListener("click", () => qr && download(pngOf(qr, 1200), fname("png")));
  $("qSvg").addEventListener("click", () => qr && download(URL.createObjectURL(new Blob([svgOf(qr)], { type: "image/svg+xml" })), fname("svg")));
  $("sPng").addEventListener("click", () => qr && download($("sCanvas").toDataURL("image/png"), (mode() === "wifi" ? "wifi-sign" : "qr-sign") + ".png"));
  $("sPrint").addEventListener("click", () => {
    if (!qr) return;
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<!doctype html><title>Sign</title><style>@page{size:letter;margin:0}html,body{margin:0}img{width:100vw;height:100vh;object-fit:contain;display:block}</style><img onload="setTimeout(()=>print(),150)" src="${$("sCanvas").toDataURL("image/png")}">`);
    w.document.close();
  });
  // the sign uses the page font: redraw once it has loaded
  if (document.fonts) document.fonts.load('800 40px "Libre Franklin"').then(renderSign, () => {});
  render();
})();
