// "Print it" picks: Zazzle products that match our guides (Zazzle Ambassador program, 15% on others' products).
// Links carry our Ambassador ID (?rf=). Official links only, no /go/ masking. Every box shows a paid-link disclosure.
// Edit here, then run: node site-tools/build-pages.js
const RF = "238655995949009636";
const z = (path) => `https://www.zazzle.com/${path}?rf=${RF}`;

const ITEMS = {
  review: { url: z("google_review_qr_display_pedestal_sign-256958572479772304"),
    en: ["Google review QR counter sign", "Customers scan it and land on your review page."],
    es: ["Letrero de mostrador con QR para reseñas de Google", "Tu clientela lo escanea y llega directo a tus reseñas."],
    tl: ["Google review QR sign para sa counter", "I-scan lang ng customer, diretso na sa review page mo."] },
  pay: { url: z("scan_to_pay_2_qr_codes_business_logo_pedestal_sign-256622739063326711"),
    en: ["“Scan to pay” sign with 2 QR codes", "Put Venmo and Zelle (or Cash App) side by side."],
    es: ["Letrero “Escanea para pagar” con 2 códigos QR", "Pon Venmo y Zelle (o Cash App) lado a lado."],
    tl: ["“Scan to pay” sign na may 2 QR code", "Ilagay ang Venmo at Zelle (o Cash App) nang magkatabi."] },
  social: { url: z("connect_with_us_social_media_qr_code_business_pedestal_sign-256964203009255961"),
    en: ["“Connect with us” social media QR sign", "Turn walk-ins into followers."],
    es: ["Letrero QR “Síguenos” para redes sociales", "Convierte a quien entra en seguidores."],
    tl: ["“Connect with us” social media QR sign", "Gawing followers ang mga walk-in."] },
  stickers: { url: z("scan_me_qr_code_scannable_classic_round_sticker-256275636509503174"),
    en: ["“Scan me” QR stickers", "For bags, boxes, cups and windows."],
    es: ["Calcomanías QR “Escanéame”", "Para bolsas, cajas, vasos y ventanas."],
    tl: ["“Scan me” QR stickers", "Para sa bag, box, cup at bintana."] },
  cards: { url: z("professional_modern_minimalist_qr_code_logo_cream_business_card-256550458936173317"),
    en: ["Minimalist QR code business cards", "Your logo on the front, your QR code on the card."],
    es: ["Tarjetas de presentación minimalistas con QR", "Tu logo y tu código QR en la tarjeta."],
    tl: ["Minimalist na business card na may QR code", "Logo mo at QR code mo sa iisang card."] },
  menu: { url: z("rustic_logo_restaurant_menu_qr_code_business_pedestal_sign-256515349878207801"),
    en: ["QR menu table sign", "For cafés, food trucks and pop-ups."],
    es: ["Letrero de mesa con menú QR", "Para cafés, food trucks y pop-ups."],
    tl: ["QR menu sign para sa mesa", "Para sa café, food truck at pop-up."] },
  appt: { url: z("modern_elegant_appointment_card_with_qrcode-256423071766570177"),
    en: ["QR appointment cards", "Clients scan to rebook before they leave."],
    es: ["Tarjetas de cita con QR", "Tu clientela escanea y reserva su próxima cita."],
    tl: ["Appointment card na may QR", "I-scan ng client para mag-rebook bago umalis."] },
  policy: { url: z("customizable_cancellation_notice_policy_door_sign-256918011322864974"),
    en: ["Custom cancellation policy door sign", "Your no-show and late policy, printed and on the wall."],
    es: ["Letrero personalizable de política de cancelación", "Tu política de ausencias y retrasos, impresa y a la vista."],
    tl: ["Custom na cancellation policy sign", "Ang no-show at late policy mo, naka-print at nakadikit."] },
};

const PRODUCTS = { reviews: ["review", "cards", "stickers"], qr: ["pay", "social", "stickers", "cards", "menu"], noshow: ["appt", "policy"] };
const INDUSTRIES = { salons: ["appt", "policy", "review"], nails: ["appt", "policy", "review"], hair: ["appt", "policy", "review"],
  food: ["menu", "pay", "review"], cleaning: ["cards", "review"], home: ["cards", "review"] };

const UI = {
  en: { h: "Print it", p: "Made your QR code or policy with our guide? These customizable designs print it for you. Add your own code and logo, and Zazzle ships it.", paid: "Paid link: we earn a commission if you buy." },
  es: { h: "Imprímelo", p: "¿Ya hiciste tu código QR o tu política con nuestra guía? Estos diseños personalizables lo imprimen por ti. Agrega tu código y tu logo, y Zazzle te lo envía.", paid: "Enlace pagado: ganamos una comisión si compras." },
  tl: { h: "I-print na", p: "Nagawa mo na ang QR code o policy mo gamit ang guide namin? I-print ito sa mga customizable na design na ito. Ilagay ang sarili mong code at logo, at ipapadala ito ng Zazzle.", paid: "Paid link: kumikita kami ng komisyon kapag bumili ka." },
};

module.exports = { ITEMS, PRODUCTS, INDUSTRIES, UI };
