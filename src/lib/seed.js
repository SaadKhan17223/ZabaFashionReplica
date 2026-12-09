// Demo catalogue. Photos: clothing-dataset-small (free for any purpose), cut out
// onto transparent studio backgrounds. 3D models: Khronos glTF Sample Assets (CC-BY 4.0).

// tryOn tells the AI try-on where a product goes on the body.
export const CATEGORIES = [
  { id: 'heels', group: 'shoes', tryOn: 'feet', order: 1, name: { en: 'Heels', ur: 'ہیلز', ar: 'كعب عالٍ' }, cover: 'shoes-6' },
  { id: 'flats', group: 'shoes', tryOn: 'feet', order: 2, name: { en: 'Flats & Loafers', ur: 'فلیٹس اور لوفرز', ar: 'أحذية مسطحة' }, cover: 'shoes-37' },
  { id: 'sandals', group: 'shoes', tryOn: 'feet', order: 3, name: { en: 'Sandals & Slides', ur: 'سینڈل', ar: 'صنادل' }, cover: 'shoes-3' },
  { id: 'sneakers', group: 'shoes', tryOn: 'feet', order: 4, name: { en: 'Sneakers', ur: 'سنیکرز', ar: 'أحذية رياضية' }, cover: 'shoes-19' },
  { id: 'boots', group: 'shoes', tryOn: 'feet', order: 5, name: { en: 'Boots', ur: 'بوٹ', ar: 'أحذية طويلة' }, cover: 'shoes-43' },
  { id: 'dresses', group: 'clothing', tryOn: 'dress', order: 6, name: { en: 'Dresses', ur: 'ڈریسز', ar: 'فساتين' }, cover: 'dress-33' },
  { id: 'outerwear', group: 'clothing', tryOn: 'coat', order: 7, name: { en: 'Outerwear', ur: 'جیکٹس اور کوٹ', ar: 'معاطف' }, cover: 'outwear-19' },
  { id: 'tops', group: 'clothing', tryOn: 'top', order: 8, name: { en: 'Tops & Shirts', ur: 'ٹاپس اور شرٹس', ar: 'قمصان' }, cover: 'shirt-35' },
  { id: 'skirts', group: 'clothing', tryOn: 'skirt', order: 9, name: { en: 'Skirts', ur: 'اسکرٹس', ar: 'تنانير' }, cover: 'skirt-18' },
  { id: 'hats', group: 'accessories', tryOn: 'head', order: 10, name: { en: 'Hats', ur: 'ٹوپیاں', ar: 'قبعات' }, cover: 'hat-33' },
  { id: 'eyewear', group: 'accessories', tryOn: 'face', order: 11, name: { en: 'Eyewear', ur: 'چشمے', ar: 'نظارات' }, cover: 'r-sunglasses' },
  { id: 'watches', group: 'accessories', tryOn: 'wrist', order: 12, name: { en: 'Watches', ur: 'گھڑیاں', ar: 'ساعات' }, cover: 'r-watch' },
]
export const GROUPS = [
  { id: 'shoes', name: { en: 'Shoes', ur: 'جوتے', ar: 'أحذية' } },
  { id: 'clothing', name: { en: 'Clothing', ur: 'ملبوسات', ar: 'ملابس' } },
  { id: 'accessories', name: { en: 'Accessories', ur: 'لوازمات', ar: 'إكسسوارات' } },
]

const SHOE = ['36', '37', '38', '39', '40', '41']
const CLO = ['XS', 'S', 'M', 'L', 'XL']
const ONE = ['One size']

// [img, category, en name, ur name, price, compareAt, colour hex, tags]
const RAW = [
  ['r-shoe', 'sneakers', 'Kinetic Knit Runner', 'کائنیٹک نِٹ رنر', 9990, 12490, '#1f9ad6', 'new,trending,3d'],
  ['r-watch', 'watches', 'Mudmaster Chronograph', 'مڈ ماسٹر کرونوگراف', 24990, 0, '#2b2b2b', 'new,trending,3d'],
  ['r-sunglasses', 'eyewear', 'Horizon Shades', 'ہورائزن شیڈز', 3990, 4990, '#1a1a1a', 'trending,3d'],
  ['shoes-2', 'heels', 'Velvet Noir Pumps', 'ویلویٹ نوائر پمپس', 5490, 6990, '#1b1b1d', 'trending'],
  ['shoes-3', 'sandals', 'Silver Cross-Strap Sandals', 'سلور کراس اسٹریپ سینڈل', 3490, 0, '#c9c9cc', 'new'],
  ['shoes-4', 'sandals', 'Cobalt Wedge Sandals', 'کوبالٹ ویج سینڈل', 4290, 5290, '#1f3a8a', ''],
  ['shoes-6', 'heels', 'Midnight Strappy Heels', 'مڈنائٹ اسٹریپی ہیلز', 5990, 0, '#111111', 'trending,new'],
  ['shoes-11', 'heels', 'Patent Stiletto Pumps', 'پیٹنٹ اسٹیلیٹو', 6490, 7990, '#0d0d0d', ''],
  ['shoes-15', 'sandals', 'Mint Jelly Sandals', 'منٹ جیلی سینڈل', 2490, 2990, '#7fc8a9', 'new'],
  ['shoes-19', 'sneakers', 'Cloud White Sneakers', 'کلاؤڈ وائٹ سنیکرز', 6990, 0, '#f2f2f2', 'trending'],
  ['shoes-20', 'boots', 'Ash Knee-High Boots', 'ایش لانگ بوٹ', 11990, 14990, '#8a8580', ''],
  ['shoes-21', 'heels', 'Bow Block Heels', 'بو بلاک ہیلز', 5290, 0, '#151515', 'new'],
  ['shoes-23', 'sneakers', 'Sand Chunky Trainers', 'سینڈ چنکی ٹرینرز', 7490, 8990, '#cdb8a4', 'trending'],
  ['shoes-28', 'flats', 'Cognac Bit Loafers', 'کونیاک لوفرز', 6290, 0, '#7a4a2b', ''],
  ['shoes-35', 'flats', 'Leather Point Mules', 'لیدر میولز', 4790, 5490, '#1a1a1a', 'new'],
  ['shoes-37', 'flats', 'Leopard Ballet Flats', 'لیپرڈ بیلے فلیٹس', 3990, 0, '#a07a4a', 'trending'],
  ['shoes-43', 'boots', 'Noir Heeled Ankle Boots', 'نوائر اینکل بوٹ', 9490, 11490, '#121212', ''],
  ['shoes-46', 'boots', 'Smoke Suede Booties', 'اسموک سوئیڈ بوٹیز', 8990, 0, '#5d6066', 'new'],
  ['shoes-47', 'sandals', 'Rose Bow Slides', 'روز بو سلائیڈز', 2290, 2790, '#d8a7a0', ''],
  ['dress-15', 'dresses', 'Cobalt Sculpt Midi Dress', 'کوبالٹ مڈی ڈریس', 7490, 8990, '#2541b2', 'trending'],
  ['dress-22', 'dresses', 'Navy Collar Shift Dress', 'نیوی کالر ڈریس', 6290, 0, '#1d2340', 'new'],
  ['dress-25', 'dresses', 'Crimson Shift Dress', 'کرمسن ڈریس', 5990, 6990, '#b3122e', 'trending'],
  ['dress-26', 'dresses', 'Noir Skater Dress', 'نوائر اسکیٹر ڈریس', 5490, 0, '#121212', ''],
  ['dress-27', 'dresses', 'Olive Puff-Sleeve Dress', 'زیتونی پف سلیو ڈریس', 6490, 0, '#5d6b2f', 'new'],
  ['dress-33', 'dresses', 'Palm Print Sundress', 'پام پرنٹ سن ڈریس', 4990, 5990, '#2f6f8f', 'trending,new'],
  ['dress-45', 'dresses', 'Coral Flare Dress', 'کورل فلیئر ڈریس', 5790, 0, '#e2475f', ''],
  ['dress-46', 'dresses', 'Midnight Floral Dress', 'مڈنائٹ فلورل ڈریس', 6990, 8490, '#1a1a1f', 'new'],
  ['outwear-10', 'outerwear', 'Double-Breasted Trench', 'ڈبل بریسٹڈ ٹرینچ', 15990, 18990, '#1c1c1c', 'trending'],
  ['outwear-14', 'outerwear', 'Hooded Leather Jacket', 'ہڈڈ لیدر جیکٹ', 18990, 0, '#16161a', 'new'],
  ['outwear-19', 'outerwear', 'Scarlet Peacoat', 'اسکارلیٹ پی کوٹ', 13990, 16490, '#c0182b', 'trending'],
  ['outwear-21', 'outerwear', 'Blush Wool Coat', 'بلش اونی کوٹ', 12990, 0, '#c77ea7', ''],
  ['outwear-27', 'outerwear', 'Azure Puffer Jacket', 'ایزور پفر جیکٹ', 9990, 11990, '#2a6fd6', 'new'],
  ['outwear-32', 'outerwear', 'Brick Bomber Jacket', 'برک بمبر جیکٹ', 8990, 0, '#8e1f22', ''],
  ['outwear-34', 'outerwear', 'Fur-Trim Parka', 'فر ٹرم پارکا', 16990, 19990, '#121214', 'trending'],
  ['outwear-42', 'outerwear', 'Classic Moto Jacket', 'کلاسک موٹو جیکٹ', 14490, 0, '#151517', 'new'],
  ['shirt-2', 'tops', 'Fuchsia Short-Sleeve Blouse', 'فیوشیا بلاؤز', 2990, 3490, '#c2187a', 'new'],
  ['shirt-3', 'tops', 'Pinstripe Oxford Shirt', 'پن اسٹرائپ شرٹ', 3490, 0, '#d9c9b6', ''],
  ['shirt-11', 'tops', 'Indigo Denim Shirt', 'انڈیگو ڈینم شرٹ', 3990, 4490, '#2f5d9a', 'trending'],
  ['shirt-18', 'tops', 'Heritage Check Shirt', 'ہیریٹیج چیک شرٹ', 3290, 0, '#8a2f3b', ''],
  ['shirt-25', 'tops', 'Emerald Poplin Shirt', 'زمردی پاپلن شرٹ', 3490, 0, '#1f7a4c', 'new'],
  ['shirt-35', 'tops', 'Blossom Print Blouse', 'بلاسم پرنٹ بلاؤز', 3790, 4290, '#e7a2b6', 'trending,new'],
  ['skirt-2', 'skirts', 'Burgundy A-Line Skirt', 'برگنڈی اسکرٹ', 3990, 0, '#6e1a2b', ''],
  ['skirt-11', 'skirts', 'Leopard Pencil Skirt', 'لیپرڈ پنسل اسکرٹ', 4490, 5290, '#8c6a3f', 'trending'],
  ['skirt-17', 'skirts', 'Nude Circle Skirt', 'نیوڈ سرکل اسکرٹ', 3790, 0, '#d6b8a0', 'new'],
  ['skirt-18', 'skirts', 'Blush Tulle Midi Skirt', 'بلش ٹیول اسکرٹ', 5490, 6490, '#d9b3b0', 'trending,new'],
  ['skirt-38', 'skirts', 'Colour-Block Skater Skirt', 'کلر بلاک اسکرٹ', 3490, 0, '#1a1a1a', ''],
  ['skirt-42', 'skirts', 'Washed Denim Mini', 'ڈینم منی اسکرٹ', 3990, 0, '#8fa6c4', 'new'],
  ['skirt-45', 'skirts', 'Floral Chiffon Skirt', 'فلورل شیفون اسکرٹ', 4290, 4990, '#8f9fd0', 'trending'],
  ['hat-10', 'hats', 'Sand Baseball Cap', 'سینڈ کیپ', 1490, 0, '#cbb59b', ''],
  ['hat-16', 'hats', 'Navy Rib Beanie', 'نیوی بینی', 1690, 1990, '#1e2747', 'new'],
  ['hat-19', 'hats', 'Fair Isle Beanie', 'فیئر آئل بینی', 1990, 0, '#8aa1b8', ''],
  ['hat-33', 'hats', 'Ivory Wide-Brim Hat', 'آئیوری چوڑی ٹوپی', 2990, 3490, '#efe9df', 'trending'],
  ['hat-41', 'hats', 'Olive Leather Flat Cap', 'زیتونی لیدر کیپ', 2490, 0, '#55553a', ''],
]

const MODELS = {
  'r-shoe': { src: 'models/MaterialsVariantsShoe.glb', scale: 1, variants: ['Beach', 'Midnight', 'Street'] },
  'r-watch': { src: 'models/ChronographWatch.glb', scale: 1 },
  'r-sunglasses': { src: 'models/SunglassesKhronos.glb', scale: 1 },
}

const DESC = {
  heels: 'Cushioned insole, non-slip sole and a heel height made for a full day out.',
  flats: 'Soft-lined, flexible and built for city miles.',
  sandals: 'Lightweight straps with a contoured footbed for warm days.',
  sneakers: 'Breathable upper, responsive midsole and a sole that grips.',
  boots: 'Structured shaft, padded collar and a sole made for the season.',
  dresses: 'Breathable fabric with a fluid drape. Model is 5′7″ and wears size S.',
  outerwear: 'Lined for warmth with a tailored shoulder and deep pockets.',
  tops: 'Easy-care fabric with a relaxed, polished fit.',
  skirts: 'Comfortable waistband and a silhouette that moves with you.',
  hats: 'Adjustable fit with a soft inner band.',
  eyewear: 'UV400 lenses in a light, durable frame.',
  watches: 'Chronograph movement, luminous hands and a carbon-weave strap. Water resistant to 100 m.',
}

const names = ['Ayesha K.', 'Hira S.', 'Mahnoor A.', 'Sana R.', 'Zainab M.', 'Fatima N.', 'Areeba T.', 'Iqra H.', 'Maryam J.', 'Nida F.', 'Alishba Q.', 'Rabia Z.']
const texts = [
  ['Exactly like the pictures', 'Quality is much better than I expected for the price. Delivery to Lahore took two days.'],
  ['Very comfortable', 'Wore them all evening at a mehndi and my feet were fine. Will buy another colour.'],
  ['Perfect fit', 'Ordered my usual size and it fits perfectly. Packaging was lovely too.'],
  ['Good but runs small', 'Nice finish and material. I would suggest going one size up.'],
  ['Gorgeous colour', 'The colour is rich and looks premium in person. Got many compliments.'],
  ['Fast delivery', 'Arrived quickly in Karachi, cash on delivery was smooth. Happy with it.'],
  ['Worth it', 'Stitching is neat and it feels durable. The 3D view helped me decide.'],
]
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }

export function buildSeed() {
  const now = Date.now()
  const products = RAW.map(([img, cat, en, ur, price, compareAt, hex, tags], i) => {
    const c = CATEGORIES.find((x) => x.id === cat)
    const sizes = c.group === 'shoes' ? SHOE : c.group === 'clothing' ? CLO : ONE
    const r = rnd(i + 7)
    return {
      id: `zb-${String(i + 1).padStart(3, '0')}`,
      sku: `ZB${1000 + i}`,
      name: { en, ur },
      desc: { en: DESC[cat] },
      category: cat,
      price, compareAt: compareAt || null,
      sizes,
      colors: [{ name: 'Default', hex }],
      stock: Object.fromEntries(sizes.map((s, k) => [s, sizes.length === 1 ? 6 + Math.floor(r() * 6) : k === 2 ? 3 + Math.floor(r() * 6) : Math.floor(r() * 9)])),
      images: [img],
      model: MODELS[img] || null, // null → 3D is generated from the photo
      tags: tags ? tags.split(',') : [],
      createdAt: now - i * 86400000 * 1.7,
      active: true,
    }
  })
  const reviews = []
  products.forEach((p, i) => {
    const r = rnd(i * 31 + 3)
    const n = 2 + Math.floor(r() * 5)
    for (let k = 0; k < n; k++) {
      const [title, body] = texts[Math.floor(r() * texts.length)]
      const stars = r() > 0.82 ? 4 : 5
      reviews.push({
        id: `rv-${i}-${k}`, productId: p.id, author: names[Math.floor(r() * names.length)], rating: stars,
        sub: { comfort: Math.max(3, stars - (r() > 0.7 ? 1 : 0)), quality: stars, fit: Math.max(3, stars - (r() > 0.6 ? 1 : 0)), value: stars },
        title, body, verified: r() > 0.25, helpful: Math.floor(r() * 24), createdAt: now - Math.floor(r() * 90) * 86400000, demo: true,
      })
    }
  })
  return {
    categories: CATEGORIES, groups: GROUPS, products, reviews, orders: [], users: [], mail: [],
    settings: {
      currencyRates: { PKR: 1, USD: 0.00356, AED: 0.01308, GBP: 0.00281, SAR: 0.01336 },
      freeShippingOver: 5000, shippingFee: 250,
      coupons: [{ code: 'ZABA20', pct: 20 }, { code: 'WELCOME15', pct: 15 }],
      announcement: { en: 'Up to 45% off · Free delivery over Rs 5,000 · Cash on delivery nationwide', ur: '45٪ تک رعایت · 5,000 روپے سے زائد پر مفت ڈیلیوری', ar: 'خصم حتى 45٪ · توصيل مجاني' },
    },
  }
}
