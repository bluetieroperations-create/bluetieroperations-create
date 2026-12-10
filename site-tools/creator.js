// Creator affiliate programs: a hub page plus one directory page per creator niche, in EN/ES/TL.
// Niche data lives in creators/<niche>.js (programs by category + page text). Shared strings are here.
// Add a niche: write creators/<key>.js like beauty.js, then add it to NICHES below.
const { checked, NET } = require("./creator-net.js");
const NICHES = ["beauty", "fitness", "gaming"]
  .filter(k => { try { require.resolve(`./creators/${k}.js`); return true; } catch { return false; } })
  .map(k => require(`./creators/${k}.js`));

const UI = {
en: { pay: "Reported pay", via: "Apply through", cookie: "Cookie", days: n => n === 1 ? "1 day" : `${n} days`, varies: "varies", apply: "Apply",
  note: "Rates are what brand pages and affiliate directories reported in December 2026. They change often and sources disagree, so check the current terms in the network dashboard before you count on a number. \"Cookie\" is how long after the click a purchase still counts as yours. Some Apply links are our own referral or affiliate links, which may earn us a fee. That never costs you anything or changes your terms.",
  netH: "The networks, in one place",
  netP: "Most brands don't take creators directly. You join a network once, then apply to each brand inside it.",
  badges: { aff: "💸 Affiliate", gift: "🎁 PR gifting", amb: "⭐ Ambassador", pro: "🎓 Pro discount", press: "📰 Press only" },
  legend: "What the badges mean", reachBtn: "How to reach them",
  reachP: "No affiliate program? Many brands still work with creators through PR gifting, ambassador programs or sponsorships. These are the official pages they publish.",
  pitchH: "Ready to pitch?", pitchP: "Write a PR, ambassador or pro program email in a minute with our free pitch builder.", pitchCta: "Free pitch email builder",
  others: "Affiliate programs for other creators", see: "See the list",
},
es: { pay: "Pago reportado", via: "Se aplica en", cookie: "Cookie", days: n => n === 1 ? "1 día" : `${n} días`, varies: "varía", apply: "Aplicar",
  note: "Las tasas son las que reportaron las páginas de las marcas y los directorios de afiliados en diciembre de 2026. Cambian seguido y las fuentes no siempre coinciden, así que revisa las condiciones actuales en el panel de la red antes de contar con un número. La \"cookie\" es cuánto tiempo después del clic una compra todavía cuenta como tuya. Algunos links de Aplicar son nuestros links de referido o de afiliado y nos pueden dar una comisión. Eso nunca te cuesta nada ni cambia tus condiciones.",
  netH: "Las redes, en un solo lugar",
  netP: "La mayoría de las marcas no aceptan creadores directamente. Te unes una vez a la red y luego aplicas a cada marca dentro de ella.",
  badges: { aff: "💸 Afiliados", gift: "🎁 Regalos de PR", amb: "⭐ Embajadores", pro: "🎓 Descuento pro", press: "📰 Solo prensa" },
  legend: "Qué significan las etiquetas", reachBtn: "Cómo contactarlos",
  reachP: "¿No tienen programa de afiliados? Muchas marcas igual trabajan con creadores con regalos de PR, programas de embajadores o patrocinios. Estas son las páginas oficiales que publican.",
  pitchH: "¿Ya sabes qué escribirles?", pitchP: "Escribe un correo de PR, embajadores o programa pro en un minuto con nuestro generador gratis.", pitchCta: "Generador gratis de correos",
  others: "Programas de afiliados para otros creadores", see: "Ver la lista",
},
tl: { pay: "Reported na bayad", via: "Mag-apply sa", cookie: "Cookie", days: n => `${n} araw`, varies: "iba-iba", apply: "Mag-apply",
  note: "Ang mga rate ay galing sa page ng mga brand at sa mga affiliate directory noong Disyembre 2026. Madalas magbago at hindi laging pareho ang sinasabi ng mga source, kaya tingnan ang kasalukuyang terms sa dashboard ng network bago umasa sa isang numero. Ang \"cookie\" ay kung gaano katagal pagkatapos ng click na sa iyo pa rin bibilang ang bili. Ang ilang Apply link ay sarili naming referral o affiliate link, na puwedeng magbigay sa amin ng fee. Hindi ka kailanman magbabayad nang dagdag at hindi nito binabago ang terms mo.",
  netH: "Ang mga network, nasa isang lugar",
  netP: "Karamihan ng brand ay hindi direktang tumatanggap ng creator. Sasali ka minsan sa network, tapos mag-a-apply ka sa bawat brand sa loob nito.",
  badges: { aff: "💸 Affiliate", gift: "🎁 PR gifting", amb: "⭐ Ambassador", pro: "🎓 Pro discount", press: "📰 Press lang" },
  legend: "Ano ang ibig sabihin ng mga badge", reachBtn: "Paano sila kontakin",
  reachP: "Walang affiliate program? Maraming brand ang nakikipagtulungan pa rin sa creator sa pamamagitan ng PR gifting, ambassador program o sponsorship. Ito ang mga official page na nilalathala nila.",
  pitchH: "Handa ka nang mag-pitch?", pitchP: "Gumawa ng PR, ambassador o pro program email sa loob ng isang minuto gamit ang libreng pitch builder namin.", pitchCta: "Libreng pitch email builder",
  others: "Affiliate program para sa ibang creator", see: "Tingnan ang listahan",
},
};

// Hub page text (the old beauty URL is now the hub).
const HUB = {
en: { slug: "creator-affiliate-programs", nav: "Creator affiliate programs",
  title: "Affiliate Programs for Creators by Niche: Beauty, Fitness, Gaming",
  desc: "Free lists of affiliate programs for content creators, sorted by niche: beauty, fitness and gaming. What each program pays, where to apply, and how to organize your links.",
  h1: "Affiliate programs for creators, by niche",
  lead: "Your followers already buy what you use. Pick your niche to see the programs worth applying to, what they pay, and where to sign up. Every list is free and in English, Spanish and Tagalog.",
  pick: "Pick your niche",
  basicsH: "Works for every niche",
  basics: [
    "Start with one storefront (Amazon, ShopMy, LTK or TikTok Shop). One approval, hundreds of brands.",
    "Join the big networks once, then request each brand inside them.",
    "Sort your link page the way your followers shop, one section per category.",
    "Disclose every time: #ad or \"I earn from links.\" It's the law (FTC) and it builds trust.",
    "Commissions are self-employment income. Track them and set some aside for taxes.",
  ],
},
es: { slug: "es/programas-de-afiliados-para-creadores", nav: "Programas de afiliados",
  title: "Programas de afiliados para creadores por nicho: belleza, fitness, gaming",
  desc: "Listas gratis de programas de afiliados para creadores de contenido, por nicho: belleza, fitness y gaming. Cuánto paga cada uno, dónde aplicar y cómo organizar tus links.",
  h1: "Programas de afiliados para creadores, por nicho",
  lead: "Tu público ya compra lo que tú usas. Elige tu nicho para ver los programas que valen la pena, cuánto pagan y dónde registrarte. Cada lista es gratis y está en español, inglés y tagalo.",
  pick: "Elige tu nicho",
  basicsH: "Sirve para cualquier nicho",
  basics: [
    "Empieza con una tienda (Amazon, ShopMy, LTK o TikTok Shop). Una aprobación, cientos de marcas.",
    "Únete una vez a las redes grandes y luego solicita cada marca dentro de ellas.",
    "Ordena tu página de links como compra tu público, una sección por categoría.",
    "Avisa siempre: #ad o \"gano comisión con estos links\". Lo pide la ley (FTC) y genera confianza.",
    "Las comisiones son ingreso por cuenta propia. Llévalas y aparta una parte para impuestos.",
  ],
},
tl: { slug: "tl/affiliate-program-para-sa-creator", nav: "Affiliate program para sa creator",
  title: "Affiliate Program para sa Creator ayon sa Niche: Beauty, Fitness, Gaming",
  desc: "Libreng listahan ng affiliate program para sa content creator, ayon sa niche: beauty, fitness at gaming. Magkano ang bayad, saan mag-apply, at paano ayusin ang mga link mo.",
  h1: "Affiliate program para sa creator, ayon sa niche",
  lead: "Binibili na ng followers mo ang ginagamit mo. Piliin ang niche mo para makita ang mga program na sulit applyan, magkano ang bayad, at saan mag-sign up. Libre ang bawat listahan at nasa Tagalog, English at Spanish.",
  pick: "Piliin ang niche mo",
  basicsH: "Para sa kahit anong niche",
  basics: [
    "Magsimula sa isang storefront (Amazon, ShopMy, LTK o TikTok Shop). Isang approval, daan-daang brand.",
    "Sumali minsan sa malalaking network, tapos i-request ang bawat brand sa loob nila.",
    "Ayusin ang link page mo kung paano mamili ang followers mo, isang section bawat category.",
    "Mag-disclose palagi: #ad o \"kumikita ako sa mga link na ito.\" Batas ito (FTC) at nakakadagdag ng tiwala.",
    "Self-employment income ang commission. I-track at magtabi para sa tax.",
  ],
},
};

module.exports = { checked, NET, NICHES, UI, HUB };
