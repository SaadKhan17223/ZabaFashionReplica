// Demo catalogue for the client mockup.
// Model photography: Sylius demo fixtures (MIT). Footwear: studio cut-outs from clothing-dataset-small
// (free for any use). Sneaker, watch and sunglasses: studio renders of Khronos sample models (CC-BY 4.0).
// Image keys: "m:<file>" = photo in img/m, "<file>" = cut-out in img/p. "#detail" = close-up crop.

export const GROUPS = [
  { id: 'women', name: { en: 'Women', ur: 'خواتین', ar: 'نساء' }, cover: 'm:d09-1' },
  { id: 'men', name: { en: 'Men', ur: 'مرد', ar: 'رجال' }, cover: 'm:mt06-1' },
  { id: 'shoes', name: { en: 'Shoes', ur: 'جوتے', ar: 'أحذية' }, cover: 'shoes-6' },
  { id: 'accessories', name: { en: 'Accessories', ur: 'لوازمات', ar: 'إكسسوارات' }, cover: 'm:c07-1' },
]

export const CATEGORIES = [
  { id: 'dresses', group: 'women', tryOn: 'dress', order: 1, name: { en: 'Dresses', ur: 'ڈریسز', ar: 'فساتين' }, cover: 'm:d04-1' },
  { id: 'tops', group: 'women', tryOn: 'top', order: 2, name: { en: 'Tops & Tees', ur: 'ٹاپس', ar: 'قمصان' }, cover: 'm:wt04-1' },
  { id: 'denim-w', group: 'women', tryOn: 'skirt', order: 3, name: { en: 'Denim', ur: 'ڈینم', ar: 'دنيم' }, cover: 'm:wj07-1' },
  { id: 'tees-m', group: 'men', tryOn: 'top', order: 4, name: { en: 'T-Shirts', ur: 'ٹی شرٹس', ar: 'تيشيرت' }, cover: 'm:mt08-1' },
  { id: 'denim-m', group: 'men', tryOn: 'skirt', order: 5, name: { en: 'Jeans & Shorts', ur: 'جینز', ar: 'جينز' }, cover: 'm:mj06-1' },
  { id: 'heels', group: 'shoes', tryOn: 'feet', order: 6, name: { en: 'Heels', ur: 'ہیلز', ar: 'كعب عالٍ' }, cover: 'shoes-6' },
  { id: 'flats', group: 'shoes', tryOn: 'feet', order: 7, name: { en: 'Flats & Loafers', ur: 'فلیٹس', ar: 'مسطحة' }, cover: 'shoes-37' },
  { id: 'sandals', group: 'shoes', tryOn: 'feet', order: 8, name: { en: 'Sandals', ur: 'سینڈل', ar: 'صنادل' }, cover: 'shoes-3' },
  { id: 'sneakers', group: 'shoes', tryOn: 'feet', order: 9, name: { en: 'Sneakers', ur: 'سنیکرز', ar: 'رياضية' }, cover: 'm:g-shoe-1' },
  { id: 'boots', group: 'shoes', tryOn: 'feet', order: 10, name: { en: 'Boots', ur: 'بوٹ', ar: 'أحذية طويلة' }, cover: 'shoes-43' },
  { id: 'beanies', group: 'accessories', tryOn: 'head', order: 11, name: { en: 'Beanies', ur: 'بینی', ar: 'قبعات' }, cover: 'm:c05-1' },
  { id: 'eyewear', group: 'accessories', tryOn: 'face', order: 12, name: { en: 'Sunglasses', ur: 'چشمے', ar: 'نظارات' }, cover: 'm:g-sun-1' },
  { id: 'watches', group: 'accessories', tryOn: 'wrist', order: 13, name: { en: 'Watches', ur: 'گھڑیاں', ar: 'ساعات' }, cover: 'm:g-watch-1' },
]

const SHOE = ['36', '37', '38', '39', '40', '41']
const CLO = ['XS', 'S', 'M', 'L', 'XL']
const DEN = ['24', '26', '28', '30', '32']
const MDEN = ['28', '30', '32', '34', '36']
const ONE = ['One size']
const SIZES = { dresses: CLO, tops: CLO, 'denim-w': DEN, 'tees-m': ['S', 'M', 'L', 'XL', 'XXL'], 'denim-m': MDEN, beanies: ONE, eyewear: ONE, watches: ONE }

const ang = (k, n) => Array.from({ length: n }, (_, i) => `m:${k}-${i + 1}`)
const one = (k) => [`m:${k}-1`, `m:${k}-1#detail`]
const pack = (k) => [k, `${k}#detail`]

// [images, category, en, ur, price, compareAt, colour name, hex, tags, fabric]
const RAW = [
  [one('d09'), 'dresses', 'Rosé Ruffle Midi Dress', 'روزے رفل ڈریس', 7490, 8990, 'Rosé', '#e88f8f', 'trending,new', 'Viscose crepe'],
  [one('d04'), 'dresses', 'Ivory Cami Maxi Dress', 'آئیوری میکسی ڈریس', 8290, 0, 'Ivory', '#f3ead9', 'trending', 'Cotton voile, lined'],
  [one('d01'), 'dresses', 'Sunset Ombré Slip Dress', 'سن سیٹ اومبرے ڈریس', 6990, 7990, 'Sunset', '#f2a46b', 'new', 'Satin-finish viscose'],
  [one('d06'), 'dresses', 'Ditsy Floral Maxi', 'فلورل میکسی', 7990, 0, 'Blush floral', '#efc9c0', 'new', 'Printed chiffon'],
  [one('d10'), 'dresses', 'Cold-Shoulder Linen Dress', 'لینن ڈریس', 8990, 10490, 'Cream', '#efe6d4', 'trending', 'Linen blend'],
  [one('d02'), 'dresses', 'Noir Mini Slip Dress', 'نوائر منی ڈریس', 5490, 0, 'Black', '#151515', '', 'Satin'],
  [one('d05'), 'dresses', 'Pastel Stripe Midi', 'پیسٹل اسٹرائپ ڈریس', 6490, 7490, 'Pastel stripe', '#d9d3b4', '', 'Cotton jersey'],
  [one('d07'), 'dresses', 'Coral Ruffle Mini', 'کورل رفل منی', 5990, 0, 'Coral', '#ea6a5a', 'new', 'Georgette'],
  [one('d11'), 'dresses', 'Daisy Print Midi', 'ڈیزی پرنٹ ڈریس', 6790, 0, 'Daisy', '#e9e3cc', '', 'Cotton lawn'],
  [one('d14'), 'dresses', 'Tangerine Slip Midi', 'ٹینجرین ڈریس', 6290, 7290, 'Tangerine', '#f18a4a', 'trending', 'Satin'],
  [one('d16'), 'dresses', 'Blush Wrap Midi', 'بلش ریپ ڈریس', 6990, 0, 'Blush', '#f1a9a2', '', 'Crepe'],
  [one('d17'), 'dresses', 'Garden Bloom Sundress', 'گارڈن بلوم ڈریس', 5790, 6990, 'Multi', '#f0a55e', 'new', 'Printed cotton'],
  [one('d13'), 'dresses', 'Midnight Polka Midi', 'مڈنائٹ پولکا ڈریس', 6490, 0, 'Midnight', '#1f2230', '', 'Chiffon'],
  [one('d15'), 'dresses', 'Seafoam Tie-Dye Maxi', 'سی فوم میکسی', 7290, 0, 'Seafoam', '#9fd3c2', '', 'Viscose'],
  [ang('wt04', 4), 'tops', 'Blossom Graphic Tee', 'بلاسم گرافک ٹی', 2490, 2990, 'Ecru', '#f1ece0', 'trending,new', '100% combed cotton'],
  [ang('wt01', 4), 'tops', 'Essential Oversized Tee', 'اوورسائزڈ ٹی', 2290, 0, 'Black', '#141414', 'trending', '240 GSM cotton'],
  [ang('wt06', 4), 'tops', 'Swan Graphic Tee', 'سوان گرافک ٹی', 2590, 0, 'Teal', '#4fa59a', 'new', 'Organic cotton'],
  [ang('wt09', 4), 'tops', 'Soft Tee – Butter', 'بٹر ٹی', 1990, 2490, 'Butter', '#f5e48f', '', 'Cotton modal'],
  [ang('wt03', 4), 'tops', 'Organic Crew Tee – White', 'آرگینک ٹی', 1990, 0, 'White', '#f4f4f0', '', 'Organic cotton'],
  [ang('wt10', 3), 'tops', 'Palm Print Tee', 'پام پرنٹ ٹی', 2390, 0, 'White', '#f1f1ee', 'new', 'Cotton'],
  [ang('wt12', 3), 'tops', 'Vivid Tee – Tangerine', 'ٹینجرین ٹی', 2190, 0, 'Tangerine', '#f07a2a', 'trending', 'Cotton'],
  [ang('wt05', 3), 'tops', 'Relaxed Tee – Sage', 'سیج ٹی', 2190, 0, 'Sage', '#9fb3a6', '', 'Cotton'],
  [ang('wt08', 3), 'tops', 'Cropped Tee – Navy', 'کراپڈ ٹی', 1890, 2290, 'Navy', '#22263a', '', 'Stretch cotton'],
  [ang('wj07', 3), 'denim-w', 'Relaxed Boyfriend Jeans', 'بوائے فرینڈ جینز', 5990, 6990, 'Light wash', '#9db5cf', 'trending', '100% cotton denim'],
  [ang('wj03', 3), 'denim-w', 'Wide-Leg Jeans – Black', 'وائیڈ لیگ جینز', 6490, 0, 'Washed black', '#2a2a2c', 'new,trending', 'Rigid denim'],
  [ang('wj10', 3), 'denim-w', 'Barrel-Leg Jeans', 'بیرل لیگ جینز', 6290, 0, 'Dark wash', '#3b4a63', 'new', 'Cotton denim'],
  [ang('wj11', 3), 'denim-w', 'Skinny Ripped Jeans', 'اسکنی رپڈ جینز', 5490, 6490, 'Mid wash', '#5c7aa0', '', 'Stretch denim'],
  [ang('wj01', 3), 'denim-w', 'High-Rise Denim Shorts', 'ہائی رائز شارٹس', 3290, 0, 'Light wash', '#a9c2dc', 'trending', 'Cotton denim'],
  [ang('wj04', 3), 'denim-w', 'Distressed Denim Shorts', 'ڈسٹرسڈ شارٹس', 3490, 3990, 'Washed black', '#2e2e31', '', 'Cotton denim'],
  [ang('wj12', 3), 'denim-w', 'Slim Ankle Jeans – Ink', 'سلم اینکل جینز', 5790, 0, 'Ink', '#2b3448', '', 'Stretch denim'],
  [ang('wj14', 3), 'denim-w', 'Cropped Straight Jeans', 'کراپڈ اسٹریٹ جینز', 5690, 0, 'Indigo', '#30405e', 'new', 'Cotton denim'],
  [ang('mt06', 3), 'tees-m', 'Oversized Tee – Onyx', 'اونکس ٹی', 2490, 0, 'Onyx', '#141414', 'trending,new', '260 GSM cotton'],
  [ang('mt08', 3), 'tees-m', 'Relaxed Tee – Jade', 'جیڈ ٹی', 2290, 2790, 'Jade', '#5fae8f', 'new', 'Cotton'],
  [ang('mt01', 3), 'tees-m', 'Heavyweight Tee – Sunflower', 'سن فلاور ٹی', 2390, 0, 'Sunflower', '#f2c230', 'trending', '240 GSM cotton'],
  [ang('mt05', 3), 'tees-m', 'Crew Tee – Navy', 'نیوی ٹی', 1990, 0, 'Navy', '#1f2a52', '', 'Cotton'],
  [ang('mt09', 3), 'tees-m', 'Boxy Tee – White', 'وائٹ ٹی', 1990, 0, 'White', '#f3f3f0', '', 'Cotton'],
  [ang('mt07', 3), 'tees-m', 'Pocket Tee – Charcoal', 'پاکٹ ٹی', 2190, 2590, 'Charcoal', '#33343a', '', 'Cotton'],
  [ang('mj06', 3), 'denim-m', 'Tapered Jeans – Black', 'ٹیپرڈ جینز', 5990, 6990, 'Black', '#1b1b1d', 'trending,new', 'Stretch denim'],
  [ang('mj04', 3), 'denim-m', 'Straight Jeans – Light', 'اسٹریٹ جینز', 5790, 0, 'Light wash', '#9fb7cf', '', 'Cotton denim'],
  [ang('mj01', 3), 'denim-m', 'Denim Shorts – Mid Wash', 'ڈینم شارٹس', 3290, 0, 'Mid wash', '#6f8db0', 'new', 'Cotton denim'],
  [ang('mj03', 3), 'denim-m', 'Relaxed Jorts', 'ریلیکسڈ جورٹس', 3490, 3990, 'Light wash', '#a3bbd3', 'trending', 'Cotton denim'],
  [ang('mj07', 3), 'denim-m', 'Slim Jeans – Raw Black', 'سلم جینز', 5490, 0, 'Raw black', '#202022', '', 'Stretch denim'],
  [ang('g-shoe', 4), 'sneakers', 'Kinetic Knit Runner', 'کائنیٹک رنر', 9990, 12490, 'Ocean', '#1f7fc4', 'trending,new', 'Engineered knit, EVA sole'],
  [pack('shoes-6'), 'heels', 'Midnight Strappy Heels', 'مڈنائٹ ہیلز', 5990, 0, 'Black', '#111', 'trending,new', 'Faux leather, 3.5″ heel'],
  [pack('shoes-11'), 'heels', 'Patent Stiletto Pumps', 'پیٹنٹ پمپس', 6490, 7990, 'Black patent', '#0d0d0d', 'trending', 'Patent finish, 4″ heel'],
  [pack('shoes-21'), 'heels', 'Bow Block Heels', 'بو بلاک ہیلز', 5290, 0, 'Black', '#151515', 'new', 'Suede-feel, 2.5″ block'],
  [pack('shoes-2'), 'heels', 'Velvet Noir Pumps', 'ویلویٹ پمپس', 5490, 6990, 'Black velvet', '#1b1b1d', '', 'Velvet, 3″ heel'],
  [pack('shoes-37'), 'flats', 'Leopard Ballet Flats', 'لیپرڈ فلیٹس', 3990, 0, 'Leopard', '#a07a4a', 'trending', 'Printed suede'],
  [pack('shoes-28'), 'flats', 'Cognac Bit Loafers', 'کونیاک لوفرز', 6290, 0, 'Cognac', '#7a4a2b', 'new', 'Leather'],
  [pack('shoes-35'), 'flats', 'Leather Point Mules', 'لیدر میولز', 4790, 5490, 'Black', '#1a1a1a', '', 'Leather'],
  [pack('shoes-3'), 'sandals', 'Silver Cross-Strap Sandals', 'سلور سینڈل', 3490, 0, 'Silver', '#c9c9cc', 'new', 'Metallic straps'],
  [pack('shoes-15'), 'sandals', 'Mint Jelly Sandals', 'منٹ سینڈل', 2490, 2990, 'Mint', '#7fc8a9', '', 'PVC'],
  [pack('shoes-47'), 'sandals', 'Rose Bow Slides', 'روز سلائیڈز', 2290, 2790, 'Rose', '#d8a7a0', 'trending', 'Cushioned footbed'],
  [pack('shoes-19'), 'sneakers', 'Cloud White Sneakers', 'وائٹ سنیکرز', 6990, 0, 'White', '#f2f2f2', 'trending', 'Leather upper'],
  [pack('shoes-23'), 'sneakers', 'Sand Chunky Trainers', 'چنکی ٹرینرز', 7490, 8990, 'Sand', '#cdb8a4', '', 'Mesh & suede'],
  [pack('shoes-43'), 'boots', 'Noir Heeled Ankle Boots', 'اینکل بوٹ', 9490, 11490, 'Black', '#121212', 'new', 'Faux leather'],
  [pack('shoes-20'), 'boots', 'Ash Knee-High Boots', 'لانگ بوٹ', 11990, 14990, 'Ash', '#8a8580', '', 'Suede-feel'],
  [pack('shoes-46'), 'boots', 'Smoke Suede Booties', 'سوئیڈ بوٹیز', 8990, 0, 'Smoke', '#5d6066', '', 'Suede-feel'],
  [ang('c05', 3), 'beanies', 'Cream Chunky Beanie', 'کریم بینی', 1690, 1990, 'Cream', '#efe2cf', 'trending,new', 'Wool blend'],
  [ang('c07', 3), 'beanies', 'Oat Pom Beanie', 'اوٹ پوم بینی', 1890, 0, 'Oat', '#e8dccb', 'trending', 'Acrylic wool'],
  [ang('c06', 3), 'beanies', 'Black Rib Beanie', 'بلیک بینی', 1490, 0, 'Black', '#151515', '', 'Rib knit'],
  [ang('c08', 3), 'beanies', 'Ecru Slouch Beanie', 'سلاؤچ بینی', 1590, 0, 'Ecru', '#efe8da', 'new', 'Cotton knit'],
  [ang('c09', 3), 'beanies', 'Fisherman Beanie', 'فشرمین بینی', 1490, 1790, 'Black', '#18181a', '', 'Rib knit'],
  [ang('c13', 3), 'beanies', 'Stone Slouchy Beanie', 'اسٹون بینی', 1590, 0, 'Stone', '#c9c2b4', '', 'Wool blend'],
  [one('c02'), 'beanies', 'Forest Cable Beanie', 'فارسٹ بینی', 1790, 0, 'Forest', '#2e4a37', '', 'Cable knit'],
  [one('c10'), 'beanies', 'Stripe Pom Beanie', 'اسٹرائپ بینی', 1890, 2190, 'Blush stripe', '#efc9b8', 'new', 'Wool blend'],
  [ang('g-watch', 3), 'watches', 'Mudmaster Chronograph', 'مڈ ماسٹر کرونوگراف', 24990, 0, 'Carbon', '#2b2b2b', 'trending,new', 'Steel case, carbon strap, 100 m WR'],
  [ang('g-sun', 3), 'eyewear', 'Horizon Aviators', 'ہورائزن ایویئیٹرز', 3990, 4990, 'Gunmetal', '#2a2a2a', 'trending', 'Metal frame, UV400'],
]

const DESC = {
  dresses: 'Fluid, breathable and cut to move — made for long summer days and evenings out.',
  tops: 'Soft hand-feel, relaxed shoulder and a shape that holds after every wash.',
  'denim-w': 'Premium denim with just enough give. Five-pocket styling, YKK zip.',
  'tees-m': 'Heavyweight cotton, dropped shoulder and a clean ribbed neckline.',
  'denim-m': 'Mid-weight denim with a lived-in wash and an easy fit.',
  heels: 'Cushioned insole, non-slip sole and a heel you can wear all evening.',
  flats: 'Soft lining and a flexible sole made for city miles.',
  sandals: 'Contoured footbed and light straps for warm days.',
  sneakers: 'Breathable upper, responsive midsole, all-day grip.',
  boots: 'Structured shaft, padded collar and a sole built for the season.',
  beanies: 'Warm, soft knit with a fold-up cuff.',
  eyewear: 'UV400 lenses in a light, durable frame. Comes with a case.',
  watches: 'Chronograph movement, luminous hands, carbon-weave strap.',
}

const names = ['Ayesha K.', 'Hira S.', 'Mahnoor A.', 'Sana R.', 'Zainab M.', 'Fatima N.', 'Areeba T.', 'Iqra H.', 'Maryam J.', 'Nida F.']
const menNames = ['Hamza A.', 'Usman R.', 'Bilal K.', 'Ali H.', 'Saad M.', 'Fahad S.']
const texts = [
  ['Exactly like the pictures', 'Quality is much better than I expected for the price. Delivery to Lahore took two days.'],
  ['Very comfortable', 'Wore it all day and it felt great. Will buy another colour.'],
  ['Perfect fit', 'Ordered my usual size and it fits perfectly. Packaging was lovely too.'],
  ['Runs slightly small', 'Lovely finish and material. I would suggest going one size up.'],
  ['Gorgeous colour', 'The colour is rich and looks premium in person. Got so many compliments.'],
  ['Fast delivery', 'Arrived next day in Karachi and cash on delivery was smooth.'],
  ['Worth every rupee', 'Stitching is neat and it feels durable. Already ordered a second one.'],
]
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }

export function buildSeed() {
  const now = Date.now()
  const products = RAW.map(([images, cat, en, ur, price, compareAt, colour, hex, tags, fabric], i) => {
    const sizes = SIZES[cat] || SHOE
    const r = rnd(i + 11)
    return {
      id: `zb-${String(i + 1).padStart(3, '0')}`,
      sku: `ZB${1000 + i}`,
      name: { en, ur }, desc: { en: DESC[cat] }, fabric,
      category: cat, price, compareAt: compareAt || null, sizes,
      colors: [{ name: colour, hex }],
      stock: Object.fromEntries(sizes.map((s, k) => [s, sizes.length === 1 ? 8 + Math.floor(r() * 8) : k === 0 && r() > 0.6 ? 0 : 2 + Math.floor(r() * 9)])),
      images, model: null,
      tags: tags ? tags.split(',') : [],
      createdAt: now - i * 86400000 * 0.9,
      active: true,
    }
  })
  const reviews = []
  products.forEach((p, i) => {
    const r = rnd(i * 31 + 5)
    const n = 2 + Math.floor(r() * 6)
    for (let k = 0; k < n; k++) {
      const [title, body] = texts[Math.floor(r() * texts.length)]
      const stars = r() > 0.8 ? 4 : 5
      reviews.push({
        id: `rv-${i}-${k}`, productId: p.id, author: (['tees-m', 'denim-m', 'watches'].includes(p.category) ? menNames : names)[Math.floor(r() * 6)], rating: stars,
        sub: { comfort: stars, quality: stars, fit: Math.max(3, stars - (r() > 0.6 ? 1 : 0)), value: stars },
        title, body, verified: r() > 0.2, helpful: Math.floor(r() * 30), createdAt: now - Math.floor(r() * 90) * 86400000, demo: true,
      })
    }
  })
  return {
    categories: CATEGORIES, groups: GROUPS, products, reviews, orders: [], users: [], mail: [],
    settings: {
      currencyRates: { PKR: 1, USD: 0.00356, AED: 0.01308, GBP: 0.00281, SAR: 0.01336 },
      freeShippingOver: 5000, shippingFee: 250,
      coupons: [{ code: 'ZABA20', pct: 20 }, { code: 'WELCOME15', pct: 15 }],
      announcement: { en: 'Summer Edit — up to 30% off', ur: 'سمر ایڈٹ — 30٪ تک رعایت', ar: 'تشكيلة الصيف — خصم حتى 30٪' },
    },
  }
}
