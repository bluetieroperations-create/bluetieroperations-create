// Free brand pitch email builder. Runs in the browser only; nothing is sent or stored.
// Templates in English, Spanish and Tagalog; the output language is picked separately from the page language.
(function () {
  const $ = id => document.getElementById(id);
  const F = ["pName", "pHandle", "pPlatform", "pNiche", "pFollowers", "pEng", "pAudience", "pBrand", "pProduct", "pWin", "pCity", "pLink"];
  const PH = {
    en: { pName: "Your name", pHandle: "@yourhandle", pPlatform: "Instagram", pNiche: "makeup", pFollowers: "[followers]", pEng: "", pAudience: "", pBrand: "Brand", pProduct: "your products", pWin: "", pCity: "[your city]", pLink: "[link to your media kit or portfolio]" },
    es: { pName: "Tu nombre", pHandle: "@tuusuario", pPlatform: "Instagram", pNiche: "maquillaje", pFollowers: "[seguidores]", pEng: "", pAudience: "", pBrand: "Marca", pProduct: "sus productos", pWin: "", pCity: "[tu ciudad]", pLink: "[link a tu media kit o portafolio]" },
    tl: { pName: "Pangalan mo", pHandle: "@handlemo", pPlatform: "Instagram", pNiche: "makeup", pFollowers: "[followers]", pEng: "", pAudience: "", pBrand: "Brand", pProduct: "mga produkto ninyo", pWin: "", pCity: "[lungsod mo]", pLink: "[link sa media kit o portfolio mo]" },
  };
  const T = {
    en: {
      nums: v => `Quick numbers: ${v.pFollowers} followers on ${v.pPlatform}${v.pEng ? `, ${v.pEng}` : ""}.${v.pAudience ? ` My audience is mostly ${v.pAudience}.` : ""}`,
      win: v => v.pWin ? ` Recently, ${v.pWin}.` : "",
      sign: v => `\n\nThank you,\n${v.pName}\n${v.pHandle} · ${v.pLink}`,
      pr: v => [`${v.pHandle} × ${v.pBrand}: PR list request`,
        `Hi ${v.pBrand} team,\n\nI'm ${v.pName}, a ${v.pNiche} creator on ${v.pPlatform} (${v.pHandle}). I already use ${v.pProduct}, and my followers ask me about ${v.pBrand} all the time.${T.en.win(v)}\n\n${T.en.nums(v)}\n\nI'd love to be considered for your PR and gifting list. If you send something, I'll share an honest first look within two weeks and tag ${v.pBrand}. Happy to send my shipping address.\n\nMy media kit: ${v.pLink}` + T.en.sign(v)],
      amb: v => [`Ambassador application: ${v.pHandle} (${v.pNiche})`,
        `Hi ${v.pBrand} team,\n\nI'm ${v.pName} (${v.pHandle}), a ${v.pNiche} creator on ${v.pPlatform}, and I'd love to join your ambassador program. I already use ${v.pProduct} in my routine, so talking about ${v.pBrand} honestly comes naturally.${T.en.win(v)}\n\n${T.en.nums(v)}\n\nWhat I'd bring: regular posts and stories featuring ${v.pBrand}, a link on my link page, and real reviews my followers trust. Could you share how your program works and the next steps to apply?\n\nMy media kit: ${v.pLink}` + T.en.sign(v)],
      pro: v => [`Pro artist program application: ${v.pName}, ${v.pNiche}`,
        `Hi ${v.pBrand} pro team,\n\nI'm ${v.pName}, a working ${v.pNiche} artist based in ${v.pCity}. I use ${v.pProduct} on clients and would like to apply for your pro artist program.\n\nI can provide proof of my work: [license or certificate], recent invoices with client details hidden, and my portfolio: ${v.pLink}\n\nPlease let me know what else you need from me.` + T.en.sign(v)],
      collab: v => [`Paid collaboration idea: ${v.pHandle} × ${v.pBrand}`,
        `Hi ${v.pBrand} team,\n\nI'm ${v.pName} (${v.pHandle}), a ${v.pNiche} creator on ${v.pPlatform}. I have an idea for ${v.pBrand}: a short video showing ${v.pProduct} in a real look from start to finish, plus stories with a link for my followers.${T.en.win(v)}\n\n${T.en.nums(v)}\n\nMy rates and past work are in my media kit: ${v.pLink}\nIf this fits your plans, I'd be glad to talk about timing, usage and deliverables.` + T.en.sign(v)],
      follow: v => [`Following up: ${v.pHandle} × ${v.pBrand}`,
        `Hi ${v.pBrand} team,\n\nJust following up on my email from last week about working together. I know inboxes are busy, so here's the short version: I'm ${v.pName} (${v.pHandle}), a ${v.pNiche} creator with ${v.pFollowers} followers, and I'd love to feature ${v.pProduct}.\n\nMy media kit: ${v.pLink}\nIs there a better person or address I should reach out to?` + T.en.sign(v)],
    },
    es: {
      nums: v => `En números: ${v.pFollowers} seguidores en ${v.pPlatform}${v.pEng ? `, ${v.pEng}` : ""}.${v.pAudience ? ` Mi público es principalmente ${v.pAudience}.` : ""}`,
      win: v => v.pWin ? ` Hace poco, ${v.pWin}.` : "",
      sign: v => `\n\nMuchas gracias,\n${v.pName}\n${v.pHandle} · ${v.pLink}`,
      pr: v => [`${v.pHandle} × ${v.pBrand}: solicitud para lista de PR`,
        `Hola, equipo de ${v.pBrand}:\n\nSoy ${v.pName} y creo contenido de ${v.pNiche} en ${v.pPlatform} (${v.pHandle}). Ya uso ${v.pProduct} y mis seguidores me preguntan por la marca todo el tiempo.${T.es.win(v)}\n\n${T.es.nums(v)}\n\nMe encantaría que me consideraran para su lista de PR y regalos. Si me envían algo, compartiré una primera opinión honesta en un plazo de dos semanas y etiquetaré a ${v.pBrand}. Con gusto les mando mi dirección de envío.\n\nMi media kit: ${v.pLink}` + T.es.sign(v)],
      amb: v => [`Programa de embajadores: ${v.pHandle} (${v.pNiche})`,
        `Hola, equipo de ${v.pBrand}:\n\nSoy ${v.pName} (${v.pHandle}), creo contenido de ${v.pNiche} en ${v.pPlatform} y me encantaría unirme a su programa de embajadores. Ya uso ${v.pProduct} en mi rutina, así que hablar de ${v.pBrand} con honestidad me sale natural.${T.es.win(v)}\n\n${T.es.nums(v)}\n\nLo que aportaría: publicaciones e historias frecuentes con ${v.pBrand}, un link en mi página de links y reseñas reales en las que mi público confía. ¿Me podrían compartir cómo funciona su programa y los siguientes pasos para aplicar?\n\nMi media kit: ${v.pLink}` + T.es.sign(v)],
      pro: v => [`Solicitud para programa pro: ${v.pName}, ${v.pNiche}`,
        `Hola, equipo pro de ${v.pBrand}:\n\nSoy ${v.pName}, profesional de ${v.pNiche} en ${v.pCity}. Uso ${v.pProduct} con mis clientes y me gustaría aplicar a su programa para profesionales.\n\nPuedo enviar prueba de mi trabajo: [licencia o certificado], facturas recientes sin datos de clientes y mi portafolio: ${v.pLink}\n\nPor favor, díganme si necesitan algo más.` + T.es.sign(v)],
      collab: v => [`Idea de colaboración pagada: ${v.pHandle} × ${v.pBrand}`,
        `Hola, equipo de ${v.pBrand}:\n\nSoy ${v.pName} (${v.pHandle}) y creo contenido de ${v.pNiche} en ${v.pPlatform}. Tengo una idea para ${v.pBrand}: un video corto que muestre ${v.pProduct} en un look real de principio a fin, más historias con un link para mis seguidores.${T.es.win(v)}\n\n${T.es.nums(v)}\n\nMis tarifas y trabajos anteriores están en mi media kit: ${v.pLink}\nSi encaja con sus planes, con gusto hablamos de fechas, uso del contenido y entregables.` + T.es.sign(v)],
      follow: v => [`Seguimiento: ${v.pHandle} × ${v.pBrand}`,
        `Hola, equipo de ${v.pBrand}:\n\nLes escribo para dar seguimiento a mi correo de la semana pasada sobre trabajar juntos. Sé que el correo se llena rápido, así que va la versión corta: soy ${v.pName} (${v.pHandle}), creo contenido de ${v.pNiche}, tengo ${v.pFollowers} seguidores, y me encantaría presentar ${v.pProduct}.\n\nMi media kit: ${v.pLink}\n¿Hay otra persona o dirección a la que deba escribir?` + T.es.sign(v)],
    },
    tl: {
      nums: v => `Sa numbers: ${v.pFollowers} followers sa ${v.pPlatform}${v.pEng ? `, ${v.pEng}` : ""}.${v.pAudience ? ` Karamihan sa audience ko ay ${v.pAudience}.` : ""}`,
      win: v => v.pWin ? ` Kamakailan lang, ${v.pWin}.` : "",
      sign: v => `\n\nMaraming salamat,\n${v.pName}\n${v.pHandle} · ${v.pLink}`,
      pr: v => [`${v.pHandle} × ${v.pBrand}: request para sa PR list`,
        `Hi ${v.pBrand} team,\n\nAko si ${v.pName}, ${v.pNiche} creator sa ${v.pPlatform} (${v.pHandle}). Gamit ko na ang ${v.pProduct}, at lagi itong tinatanong ng followers ko.${T.tl.win(v)}\n\n${T.tl.nums(v)}\n\nGusto ko sanang maisama sa PR at gifting list ninyo. Kung magpapadala kayo, magbabahagi ako ng tapat na first look sa loob ng dalawang linggo at ita-tag ko ang ${v.pBrand}. Ipapadala ko ang shipping address ko kung kailangan.\n\nMedia kit ko: ${v.pLink}` + T.tl.sign(v)],
      amb: v => [`Ambassador application: ${v.pHandle} (${v.pNiche})`,
        `Hi ${v.pBrand} team,\n\nAko si ${v.pName} (${v.pHandle}), ${v.pNiche} creator sa ${v.pPlatform}, at gusto kong sumali sa ambassador program ninyo. Parte na ng routine ko ang ${v.pProduct}, kaya natural lang para sa akin na pag-usapan ito nang tapat.${T.tl.win(v)}\n\n${T.tl.nums(v)}\n\nAng maibibigay ko: regular na post at stories na may ${v.pBrand}, link sa link page ko, at totoong review na pinagkakatiwalaan ng followers ko. Puwede ko bang malaman kung paano gumagana ang program ninyo at ang susunod na hakbang para mag-apply?\n\nMedia kit ko: ${v.pLink}` + T.tl.sign(v)],
      pro: v => [`Pro artist program application: ${v.pName}, ${v.pNiche}`,
        `Hi ${v.pBrand} pro team,\n\nAko si ${v.pName}, nagtatrabahong ${v.pNiche} artist dito sa ${v.pCity}. Ginagamit ko ang ${v.pProduct} sa mga client ko at gusto kong mag-apply sa pro artist program ninyo.\n\nMaipapakita ko ang patunay ng trabaho ko: [lisensya o certificate], mga bagong invoice na nakatago ang detalye ng client, at ang portfolio ko: ${v.pLink}\n\nPakisabi lang kung may iba pa kayong kailangan.` + T.tl.sign(v)],
      collab: v => [`Paid collaboration idea: ${v.pHandle} × ${v.pBrand}`,
        `Hi ${v.pBrand} team,\n\nAko si ${v.pName} (${v.pHandle}), ${v.pNiche} creator sa ${v.pPlatform}. May idea ako para sa ${v.pBrand}: isang maikling video na ipinapakita ang ${v.pProduct} sa totoong look mula simula hanggang dulo, pati stories na may link para sa followers ko.${T.tl.win(v)}\n\n${T.tl.nums(v)}\n\nNasa media kit ko ang rates at mga nagawa ko na: ${v.pLink}\nKung pasok ito sa plano ninyo, puwede nating pag-usapan ang timing, usage at deliverables.` + T.tl.sign(v)],
      follow: v => [`Follow-up: ${v.pHandle} × ${v.pBrand}`,
        `Hi ${v.pBrand} team,\n\nNagfo-follow up lang ako sa email ko noong isang linggo tungkol sa pagtutulungan. Alam kong busy ang inbox, kaya heto ang maikling bersyon: ako si ${v.pName} (${v.pHandle}), ${v.pNiche} creator na may ${v.pFollowers} followers, at gusto kong i-feature ang ${v.pProduct}.\n\nMedia kit ko: ${v.pLink}\nMay iba bang tao o address na dapat kong sulatan?` + T.tl.sign(v)],
    },
  };
  const msg = document.querySelector(".pb").dataset;
  function vals(l) {
    const v = {};
    for (const id of F) { const x = $(id).value.trim(); v[id] = x || PH[l][id]; }
    if (!$("pName").value.trim()) v.pName = "[" + PH[l].pName + "]";
    if (!$("pBrand").value.trim()) v.pBrand = "[" + PH[l].pBrand + "]";
    if (!$("pHandle").value.trim()) v.pHandle = "[" + PH[l].pHandle + "]";
    return v;
  }
  function render() {
    const l = $("pLang").value, type = document.querySelector("input[name=ptype]:checked").value;
    const [subj, body] = T[l][type](vals(l));
    $("pSubj").value = subj; $("pBody").value = body;
    const words = body.split(/\s+/).filter(Boolean).length;
    $("pCount").textContent = msg.words.replace("{n}", words);
    $("pCity").closest("label").hidden = type !== "pro";
  }
  async function copy(text, ok) {
    try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); }
    $("pMsg").textContent = ok;
  }
  document.querySelector(".pb").addEventListener("input", render);
  document.querySelector(".pb").addEventListener("change", render);
  $("pCopy").onclick = () => copy($("pSubj").value + "\n\n" + $("pBody").value, msg.copied);
  $("pCopyBody").onclick = () => copy($("pBody").value, msg.copied);
  $("pMail").onclick = () => { location.href = "mailto:?subject=" + encodeURIComponent($("pSubj").value) + "&body=" + encodeURIComponent($("pBody").value); };
  render();
})();
