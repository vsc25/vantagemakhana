/* ==========================================================================
   VANTAGE MAKHANA — chatflow.js
   Rule-based decision tree for the AI widget (PRD Section 8).
   Zero LLM API cost — pure keyword matching against a static FAQ table +
   the product catalog. This mirrors the `faqs` table (Section 8.2); in
   production the same rows are read from MySQL via backend/chat_proxy.php.

   Bilingual: every canned response has an English and a Hinglish (Romanized
   Hindi/English mix) variant, toggled from the widget's language switch.

   Flows implemented (per PRD 8.1):
     1. Smart FAQ            — shipping / returns / certifications / general
     2. Product Q&A          — answers from product data, suggests Add to Cart
     3. Order-status query   — inline wa.me handoff, NOT a lead-capture form
   ========================================================================== */
window.VantageChatflow = (function () {
  'use strict';

  var FAQS = [
    { category: 'shipping', keywords: ['ship', 'shipping', 'delivery', 'deliver', 'dispatch', 'courier'],
      en: 'We dispatch within 2–3 business days of a confirmed, paid order. Delivery timelines depend on your pincode — typically 3–7 business days pan-India via our logistics partners.',
      hi: 'Payment confirm hone ke 2–3 business din ke andar hum dispatch kar dete hain. Delivery aapke pincode ke hisaab se, typically 3–7 business din mein pan-India ho jaati hai.' },
    { category: 'shipping', keywords: ['cod', 'cash on delivery'],
      en: 'Cash on Delivery availability depends on your pincode and order value. Where offered, it will appear as a payment option at checkout alongside Razorpay (UPI/card/netbanking).',
      hi: 'Cash on Delivery aapke pincode aur order value par depend karta hai. Agar available hoga, toh checkout par Razorpay (UPI/card/netbanking) ke saath option dikhega.' },
    { category: 'returns', keywords: ['return', 'refund', 'exchange', 'replace', 'damaged', 'wrong item'],
      en: 'Damaged or incorrect items can be reported within 48 hours of delivery for a replacement or refund. Please keep the product and packaging until the claim is resolved.',
      hi: 'Agar product damaged ya galat mila hai, toh delivery ke 48 ghante ke andar report kariye — replacement ya refund mil jayega. Claim solve hone tak product aur packaging sambhal kar rakhiye.' },
    { category: 'certifications', keywords: ['iso', 'certificate', 'certification', 'quality mark', 'fssai', 'agmark', 'standard', 'compliance'],
      en: 'Our products carry FSSAI, AGMARK, and ISO-applicable quality certifications where relevant to the product category. You can see the full list on our Certifications page.',
      hi: 'Hamare products FSSAI, AGMARK, aur ISO ke applicable quality certification ke saath aate hain. Poori list Certifications page par dekh sakte hain.' },
    { category: 'general', keywords: ['gst', 'invoice', 'bill'],
      en: 'A GST-compliant invoice is generated automatically and emailed to you the moment your payment is confirmed — no separate request needed.',
      hi: 'Payment confirm hote hi GST invoice automatically ban kar aapke email par chala jaata hai — alag se maangne ki zaroorat nahi.' },
    { category: 'general', keywords: ['bulk', 'wholesale', 'tier pricing', 'quantity discount'],
      en: 'Bulk/tiered pricing for large-quantity orders is available through our dealer network — reach out via the Contact page and our team will follow up with a quote.',
      hi: 'Bade quantity ke orders ke liye bulk pricing dealer network ke through available hai — Contact page se sampark kariye, team quote ke saath follow-up karegi.' },
    { category: 'general', keywords: ['payment', 'pay', 'razorpay', 'upi', 'card', 'netbanking'],
      en: 'We accept UPI, credit/debit cards, and netbanking via Razorpay\u2019s secure checkout. We never see or store your card or UPI details.',
      hi: 'Hum Razorpay ke secure checkout se UPI, credit/debit card, aur netbanking accept karte hain. Aapki card ya UPI details hum kabhi nahi dekhte ya store nahi karte.' },
    { category: 'general', keywords: ['hour', 'timing', 'open', 'contact number', 'phone', 'address', 'location'],
      en: 'You\u2019ll find our full address, phone number, and business hours on the Contact page — the map there also pinpoints our facility.',
      hi: 'Poora address, phone number, aur business hours Contact page par mil jayenge — wahan map bhi hai jo hamari facility dikhata hai.' }
  ];

  var ORDER_STATUS_KEYWORDS = ['order status', 'track', 'tracking', 'where is my order', 'my order', 'order id', 'order number'];

  var STRINGS = {
    en: {
      greeting: 'Hi! I can help with product questions, shipping, returns, and certifications. What can I help with?',
      orderStatus: 'For order-status queries, the quickest path is WhatsApp — tap below and share your order ID, and our team will pull up the status right away.',
      whatsappBtn: 'Continue on WhatsApp',
      viewProduct: 'View ',
      fallback: 'I can help with shipping, returns, certifications, or questions about a specific product — try asking about one of those, or tap a quick option below.',
      stockLow: function (n) { return 'Only ' + n + ' left in stock right now.'; },
      stockIn: 'In stock and ready to ship.',
      stockOut: 'This one is currently out of stock — check back soon or ask about a similar product.',
      productLine: function (name, price, unit, stockLine) { return name + ' is priced at \u20B9' + price + ' (' + unit + '). ' + stockLine; },
      chips: ['Shipping & delivery', 'Returns policy', 'Certifications', 'Track my order']
    },
    hi: {
      greeting: 'Namaste! Main product ke sawaal, shipping, returns, aur certification mein madad kar sakta hoon. Bataiye kya chahiye?',
      orderStatus: 'Order-status ke liye sabse fast tareeka WhatsApp hai — neeche tap kariye aur apna order ID share kariye, hamari team turant status bata degi.',
      whatsappBtn: 'WhatsApp par jaari rakhein',
      viewProduct: 'Dekhiye ',
      fallback: 'Main shipping, returns, certification, ya kisi specific product ke baare mein madad kar sakta hoon — inme se kuch poochiye, ya neeche quick option tap kariye.',
      stockLow: function (n) { return 'Abhi sirf ' + n + ' stock mein bache hain.'; },
      stockIn: 'Stock mein hai aur ship karne ke liye ready hai.',
      stockOut: 'Yeh abhi out of stock hai — thodi der baad check kariye ya similar product ke baare mein poochiye.',
      productLine: function (name, price, unit, stockLine) { return name + ' ki price \u20B9' + price + ' hai (' + unit + '). ' + stockLine; },
      chips: ['Shipping aur delivery', 'Return policy', 'Certifications', 'Order track kariye']
    }
  };

  function normalize(text) {
    return (text || '').toLowerCase().trim();
  }

  function matchFaq(input) {
    var q = normalize(input);
    for (var i = 0; i < FAQS.length; i++) {
      var f = FAQS[i];
      for (var k = 0; k < f.keywords.length; k++) {
        if (q.indexOf(f.keywords[k]) !== -1) return f;
      }
    }
    return null;
  }

  function isOrderStatusQuery(input) {
    var q = normalize(input);
    return ORDER_STATUS_KEYWORDS.some(function (kw) { return q.indexOf(kw) !== -1; });
  }

  function matchProduct(input) {
    var q = normalize(input);
    var list = window.VANTAGE_PRODUCTS || [];
    var best = null;
    list.forEach(function (p) {
      var name = p.name.toLowerCase();
      var cat = p.category.toLowerCase();
      if (q.indexOf(name) !== -1 || name.split(' ').some(function (w) { return w.length > 3 && q.indexOf(w) !== -1; })) {
        best = p;
      } else if (!best && q.indexOf(cat.split(' ')[0]) !== -1) {
        best = p;
      }
    });
    return best;
  }

  /**
   * Resolve a user message into a widget reply.
   * @param {string} input
   * @param {'en'|'hi'} lang — defaults to 'en'
   * Returns { type: 'faq'|'product'|'order_status'|'fallback', text, product? }
   */
  function resolve(input, lang) {
    lang = (lang === 'hi') ? 'hi' : 'en';
    var t = STRINGS[lang];

    if (isOrderStatusQuery(input)) {
      return { type: 'order_status', text: t.orderStatus };
    }

    var product = matchProduct(input);
    if (product) {
      var stockLine = product.stock > 0
        ? (product.stock <= 10 ? t.stockLow(product.stock) : t.stockIn)
        : t.stockOut;
      return {
        type: 'product',
        text: t.productLine(product.name, product.price, product.unit, stockLine),
        product: product
      };
    }

    var faq = matchFaq(input);
    if (faq) {
      return { type: 'faq', text: faq[lang] };
    }

    return { type: 'fallback', text: t.fallback };
  }

  function strings(lang) {
    return STRINGS[(lang === 'hi') ? 'hi' : 'en'];
  }

  return { resolve: resolve, matchFaq: matchFaq, matchProduct: matchProduct, strings: strings };
})();
