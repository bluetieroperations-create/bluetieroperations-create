// Creator hub section: affiliate programs for creators in Latin America and the Philippines.
// Only official sign-up pages. Facts limited to what each program states publicly (checked 2026-12).
// Items with u: null are tips (no Apply button).
module.exports = {
  text: {
    en: { h: "For creators in Latin America & the Philippines",
      p: "Many US programs only pay for US shoppers. These programs are built for audiences in Latin America and the Philippines. Some take creators from anywhere; others need an account in that country.",
      cats: { world: "Open to creators in many countries", latam: "Latin America (needs a local account)", ph: "Philippines (needs a local account)" },
      apply: "Official page", tip: "Tip" },
    es: { h: "Para creadores en Latinoamérica y Filipinas",
      p: "Muchos programas de EE. UU. solo pagan por compradores en EE. UU. Estos programas están hechos para públicos en Latinoamérica y Filipinas. Algunos aceptan creadores de cualquier país; otros piden una cuenta en ese país.",
      cats: { world: "Abiertos a creadores de muchos países", latam: "Latinoamérica (pide cuenta local)", ph: "Filipinas (pide cuenta local)" },
      apply: "Página oficial", tip: "Consejo" },
    tl: { h: "Para sa creator sa Latin America at Pilipinas",
      p: "Maraming US program ang nagbabayad lang para sa mga mamimili sa US. Ang mga program na ito ay ginawa para sa audience sa Latin America at Pilipinas. May tumatanggap ng creator kahit saan; ang iba ay kailangan ng account sa bansang iyon.",
      cats: { world: "Bukas sa creator sa maraming bansa", latam: "Latin America (kailangan ng local account)", ph: "Pilipinas (kailangan ng local account)" },
      apply: "Official page", tip: "Tip" },
  },
  cats: [
    { key: "world", items: [
      { n: "Canva", u: "https://www.canva.com/affiliates/", note: {
        en: "The design app most small businesses and creators already use. Canva runs its affiliate program in many countries; pay depends on the plan your referral buys.",
        es: "La app de diseño que ya usan casi todos los negocios pequeños y creadores. Canva tiene su programa de afiliados en muchos países; el pago depende del plan que compre tu referido.",
        tl: "Ang design app na gamit na ng karamihan sa maliliit na negosyo at creator. Bukas ang affiliate program ng Canva sa maraming bansa; depende ang bayad sa plan na bibilhin ng referral mo." } },
      { n: "Involve Asia", u: "https://app.involve.asia/v2/create-account", note: {
        en: "A large affiliate network based in Asia. It lists a CapCut offer for Southeast Asia (paid per install and per sale) and many regional brands. Free to join.",
        es: "Una red de afiliados grande con base en Asia. Tiene una oferta de CapCut para el Sudeste Asiático (paga por instalación y por venta) y muchas marcas de la región. Registro gratis.",
        tl: "Malaking affiliate network na nakabase sa Asia. May CapCut offer ito para sa Southeast Asia (bayad kada install at kada benta) at maraming brand sa rehiyon. Libre ang pagsali." } },
      { n: "Hotmart", u: "https://hotmart.com/es/afiliados", note: {
        en: "Latin America's biggest platform for digital products. Earn by recommending courses and ebooks; each seller sets the commission. Hotmart says you don't need to live in a specific country.",
        es: "La plataforma de productos digitales más grande de Latinoamérica. Ganas recomendando cursos y ebooks; cada productor fija la comisión. Hotmart dice que no necesitas vivir en un país específico.",
        tl: "Pinakamalaking platform ng digital products sa Latin America. Kumikita ka sa pag-recommend ng course at ebook; ang seller ang nagtatakda ng commission. Sabi ng Hotmart, hindi mo kailangang tumira sa isang partikular na bansa." } },
    ] },
    { key: "latam", items: [
      { n: "Mercado Libre Afiliados", u: "https://www.mercadolibre.com.mx/l/afiliados", note: {
        en: "Mercado Libre's affiliates and creators program (Mexico, Argentina and more). Commissions vary by category, up to 15% in Argentina, and you can earn even if the shopper buys a different product. Free with a Mercado Libre account.",
        es: "El programa de Afiliados y Creadores de Mercado Libre (México, Argentina y más). La comisión cambia por categoría, hasta 15% en Argentina, y puedes ganar aunque la persona compre otro producto. Gratis con tu cuenta de Mercado Libre.",
        tl: "Ang affiliates and creators program ng Mercado Libre (Mexico, Argentina at iba pa). Iba-iba ang commission ayon sa category, hanggang 15% sa Argentina, at puwede kang kumita kahit ibang produkto ang bilhin ng shopper. Libre gamit ang Mercado Libre account." } },
      { n: "Amazon México Afiliados", u: "https://afiliados.amazon.com.mx/", note: {
        en: "Amazon's affiliate program for amazon.com.mx. Your links earn on purchases from shoppers in Mexico. Rates vary by category.",
        es: "El programa de afiliados de Amazon para amazon.com.mx. Tus links generan comisión por compras de clientes en México. La comisión cambia por categoría.",
        tl: "Ang affiliate program ng Amazon para sa amazon.com.mx. Kumikita ang mga link mo sa mga bili ng shopper sa Mexico. Iba-iba ang rate ayon sa category." } },
    ] },
    { key: "ph", items: [
      { n: "Shopee Affiliate Program", u: "https://affiliate.shopee.ph/", note: {
        en: "Earn on Shopee orders from your links. Paid to ShopeePay or a bank. Since July 2026, Shopee takes a 0.5% fee on each payout, capped at ₱30 per cycle.",
        es: "Gana con pedidos de Shopee hechos desde tus links. Paga a ShopeePay o a un banco. Desde julio de 2026, Shopee cobra 0.5% por cada pago, con un tope de ₱30 por ciclo.",
        tl: "Kumita sa mga Shopee order mula sa link mo. Bayad sa ShopeePay o bangko. Mula Hulyo 2026, may 0.5% fee ang Shopee sa bawat payout, hanggang ₱30 kada cycle." } },
      { n: "LazAffiliates (Lazada)", u: "https://www.lazada.com.ph/lazaffiliate/", note: {
        en: "Lazada's affiliate program, open to anyone in the Philippines. Earn a commission on every order that comes from your link.",
        es: "El programa de afiliados de Lazada, abierto a cualquier persona en Filipinas. Ganas comisión por cada pedido que llega desde tu link.",
        tl: "Ang affiliate program ng Lazada, bukas sa kahit sino sa Pilipinas. Kumita ng commission sa bawat order na galing sa link mo." } },
      { n: "Instagram + Shopee/Lazada", u: null, note: {
        en: "Instagram now lets eligible creators in the Philippines tag Shopee and Lazada products in Reels and posts and earn a commission. Turn on Professional Mode and connect your affiliate account.",
        es: "Instagram ahora deja que creadores elegibles en Filipinas etiqueten productos de Shopee y Lazada en Reels y publicaciones y ganen comisión. Activa el modo profesional y conecta tu cuenta de afiliado.",
        tl: "Puwede na sa Instagram na mag-tag ang mga eligible na creator sa Pilipinas ng Shopee at Lazada products sa Reels at posts at kumita ng commission. I-on ang Professional Mode at ikonekta ang affiliate account mo." } },
    ] },
  ],
};
