/* ==========================================================================
   VANTAGE MAKHANA — products-data.js
   Demo catalog mirroring the `products` table (PRD Section 9).
   In production this is served from MySQL via backend/*.php — this static
   array exists purely so the demo front-end has real data to render against.
   ========================================================================== */
window.VANTAGE_PRODUCTS = [
  {
    id: 1,
    slug: 'classic-roasted-makhana-salted',
    name: 'Classic Roasted Makhana — Lightly Salted',
    category: 'Roasted & Flavored Makhana',
    price: 149,
    unit: '100g pouch',
    stock: 240,
    image: 'https://images.pexels.com/photos/7051132/pexels-photo-7051132.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/7051132/pexels-photo-7051132.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'Slow-roasted phool makhana tossed lightly in rock salt and a touch of desi ghee. Air-fried, not deep-fried — a crunchy, guilt-free snack straight from the ponds of Mithila.',
    specs: { 'Roast Style': 'Air-Roasted, Ghee-Tossed', 'Flavour': 'Lightly Salted', 'Shelf Life': '6 months', 'Moisture Content': '≤ 5%', 'Pack Size': '100g stand-up pouch' }
  },
  {
    id: 2,
    slug: 'peri-peri-roasted-makhana',
    name: 'Peri Peri Roasted Makhana',
    category: 'Roasted & Flavored Makhana',
    price: 169,
    unit: '100g pouch',
    stock: 185,
    image: 'https://images.pexels.com/photos/36097108/pexels-photo-36097108.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/36097108/pexels-photo-36097108.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'Roasted fox nuts finished with a tangy peri peri seasoning blend — bold, spicy, and moreish. A favourite with the office-snacking and after-school crowd alike.',
    specs: { 'Roast Style': 'Air-Roasted, Seasoned', 'Flavour': 'Peri Peri', 'Shelf Life': '6 months', 'Moisture Content': '≤ 5%', 'Pack Size': '100g stand-up pouch' }
  },
  {
    id: 3,
    slug: 'cream-onion-roasted-makhana',
    name: 'Cream & Onion Roasted Makhana',
    category: 'Roasted & Flavored Makhana',
    price: 169,
    unit: '100g pouch',
    stock: 156,
    image: 'https://images.pexels.com/photos/11463736/pexels-photo-11463736.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/11463736/pexels-photo-11463736.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'A smooth, savoury cream and onion coating over crisp roasted makhana. No artificial colours — the flavour comes from real onion and milk-solid seasoning.',
    specs: { 'Roast Style': 'Air-Roasted, Seasoned', 'Flavour': 'Cream & Onion', 'Shelf Life': '6 months', 'Moisture Content': '≤ 5%', 'Pack Size': '100g stand-up pouch' }
  },
  {
    id: 4,
    slug: 'pudina-masala-roasted-makhana',
    name: 'Pudina Masala Roasted Makhana',
    category: 'Roasted & Flavored Makhana',
    price: 165,
    unit: '100g pouch',
    stock: 132,
    image: 'https://images.pexels.com/photos/29246691/pexels-photo-29246691.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/29246691/pexels-photo-29246691.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'A minty, masala-forward roast with pudina, black salt, and a hint of chaat spice — the flavour of a Bihar evening chaat stall in every handful.',
    specs: { 'Roast Style': 'Air-Roasted, Seasoned', 'Flavour': 'Pudina Masala', 'Shelf Life': '6 months', 'Moisture Content': '≤ 5%', 'Pack Size': '100g stand-up pouch' }
  },
  {
    id: 5,
    slug: 'raw-phool-makhana-5-suta',
    name: 'Raw Phool Makhana — Jumbo (5 Suta) Grade',
    category: 'Raw Makhana Grades',
    price: 320,
    unit: '200g pack',
    stock: 96,
    image: 'https://images.pexels.com/photos/35794691/pexels-photo-35794691.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/35794691/pexels-photo-35794691.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'Unroasted, uncoated phool makhana hand-sorted to Jumbo (5 Suta) grade — large, uniform pops ideal for roasting at home, kheer, or fasting (vrat) days.',
    specs: { 'Grade': '5 Suta (Jumbo)', 'Processing': 'Raw, Unroasted, Unsalted', 'Diet Suitability': 'Vrat / Fasting Friendly', 'Shelf Life': '9 months', 'Pack Size': '200g pack' }
  },
  {
    id: 6,
    slug: 'raw-phool-makhana-6-suta-mota',
    name: 'Raw Phool Makhana — Mota (6 Suta) Grade',
    category: 'Raw Makhana Grades',
    price: 380,
    unit: '200g pack',
    stock: 58,
    image: 'https://images.pexels.com/photos/34352654/pexels-photo-34352654.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/34352654/pexels-photo-34352654.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'The largest, thickest Mithila-grown pops (6 Suta / Mota grade) — prized for gifting and premium sweets where size and uniformity matter most.',
    specs: { 'Grade': '6 Suta (Mota / Premium)', 'Processing': 'Raw, Unroasted, Unsalted', 'Diet Suitability': 'Vrat / Fasting Friendly', 'Shelf Life': '9 months', 'Pack Size': '200g pack' }
  },
  {
    id: 7,
    slug: 'makhana-flour-fox-nut-atta',
    name: 'Makhana Flour (Fox Nut Atta)',
    category: 'Makhana Flour & Powder',
    price: 220,
    unit: '500g pack',
    stock: 74,
    image: 'https://images.pexels.com/photos/31032831/pexels-photo-31032831.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/31032831/pexels-photo-31032831.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'Stone-ground from whole phool makhana into a fine, gluten-free flour — used for infant food, therapeutic and diabetic-friendly diets, and bakery formulations.',
    specs: { 'Form': 'Fine Powder', 'Gluten Status': 'Gluten-Free', 'Use Case': 'Infant food, bakery, therapeutic diets', 'Shelf Life': '8 months', 'Pack Size': '500g resealable pack' }
  },
  {
    id: 8,
    slug: 'bulk-wholesale-raw-makhana-25kg',
    name: 'Bulk Wholesale Raw Makhana — 25kg',
    category: 'Bulk & Export Supply',
    price: 18500,
    unit: '25kg carton, mixed Suta grades',
    stock: 12,
    image: 'https://images.pexels.com/photos/27532696/pexels-photo-27532696.jpeg?auto=compress&cs=tinysrgb&w=800',
    gallery: [
      'https://images.pexels.com/photos/27532696/pexels-photo-27532696.jpeg?auto=compress&cs=tinysrgb&w=800'
    ],
    desc: 'Wholesale-grade raw phool makhana in mixed Suta sizing, sourced directly from Mithila pond farmers — built for retailers, exporters, and food processors placing bulk orders.',
    specs: { 'Grading': 'Mixed 4/5/6 Suta (custom sort on request)', 'Origin': 'Mithila Region, Bihar', 'Packaging': '25kg export-grade carton', 'MOQ': '1 carton', 'Lead Time': '5–7 business days' }
  }
];
