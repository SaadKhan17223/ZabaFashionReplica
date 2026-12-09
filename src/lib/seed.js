// Demo catalogue for the client mockup.
// Model photography: Sylius demo fixtures (MIT). Footwear: studio cut-outs from clothing-dataset-small
// (free for any use). Sneaker, watch and sunglasses: studio renders of Khronos sample models (CC-BY 4.0),
// rendered in each model's real colourways.
// Image keys: "m:<file>" = photo in img/m, "<file>" = cut-out in img/p. "#detail" = close-up crop.
// Every product is a parent with colour variants; each variant has its own photos and stock per size.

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
  { id: 'sneakers', group: 'shoes', tryOn: 'feet', order: 9, name: { en: 'Sneakers', ur: 'سنیکرز', ar: 'رياضية' }, cover: 'm:g-shoe-midnight-1' },
  { id: 'boots', group: 'shoes', tryOn: 'feet', order: 10, name: { en: 'Boots', ur: 'بوٹ', ar: 'أحذية طويلة' }, cover: 'shoes-43' },
  { id: 'beanies', group: 'accessories', tryOn: 'head', order: 11, name: { en: 'Beanies', ur: 'بینی', ar: 'قبعات' }, cover: 'm:c05-1' },
  { id: 'eyewear', group: 'accessories', tryOn: 'face', order: 12, name: { en: 'Sunglasses', ur: 'چشمے', ar: 'نظارات' }, cover: 'm:g-sun-1' },
  { id: 'watches', group: 'accessories', tryOn: 'wrist', order: 13, name: { en: 'Watches', ur: 'گھڑیاں', ar: 'ساعات' }, cover: 'm:g-watch-gold-1' },
]

const SHOE = ['36', '37', '38', '39', '40', '41']
const CLO = ['XS', 'S', 'M', 'L', 'XL']
const ONE = ['One size']
const SIZES = { dresses: CLO, tops: CLO, 'denim-w': ['24', '26', '28', '30', '32'], 'tees-m': ['S', 'M', 'L', 'XL', 'XXL'], 'denim-m': ['28', '30', '32', '34', '36'], beanies: ONE, eyewear: ONE, watches: ONE }

const ang = (k, n) => Array.from({ length: n }, (_, i) => `m:${k}-${i + 1}`)
const one = (k) => [`m:${k}-1`, `m:${k}-1#detail`]
const pack = (k) => [k, `${k}#detail`]

// [category, en name, ur name, price, compareAt, tags, fabric, [[colour, hex, images], ...]]
const RAW = [
  ['dresses', 'Rosé Ruffle Midi Dress', 'روزے رفل ڈریس', 7490, 8990, 'trending,new', 'Viscose crepe', [['Rosé', '#e88f8f', one('d09')]]],
  ['dresses', 'Satin Slip Midi Dress', 'ساٹن سلپ ڈریس', 6990, 7990, 'trending,new', 'Satin-finish viscose', [['Sunset', '#f2a46b', one('d01')], ['Tangerine', '#f18a4a', one('d14')], ['Noir', '#151515', one('d02')], ['Peach floral', '#f4a58a', one('d12')]]],
  ['dresses', 'Ivory Cami Maxi Dress', 'آئیوری میکسی ڈریس', 8290, 0, 'trending', 'Cotton voile, lined', [['Ivory', '#f3ead9', one('d04')], ['Cream smock', '#efe3cf', one('d08')]]],
  ['dresses', 'Floral Maxi Dress', 'فلورل میکسی', 7990, 0, 'new', 'Printed chiffon', [['Blush floral', '#efc9c0', one('d06')], ['Daisy', '#e9e3cc', one('d11')], ['Garden bloom', '#f0a55e', one('d17')]]],
  ['dresses', 'Cold-Shoulder Linen Dress', 'لینن ڈریس', 8990, 10490, 'trending', 'Linen blend', [['Cream', '#efe6d4', one('d10')]]],
  ['dresses', 'Striped Sundress', 'اسٹرائپ سن ڈریس', 6490, 7490, '', 'Cotton jersey', [['Pastel stripe', '#d9d3b4', one('d05')], ['Rainbow', '#e6a585', one('d03')]]],
  ['dresses', 'Coral Ruffle Mini', 'کورل رفل منی', 5990, 0, 'new', 'Georgette', [['Coral', '#ea6a5a', one('d07')]]],
  ['dresses', 'Blush Wrap Midi', 'بلش ریپ ڈریس', 6990, 0, '', 'Crepe', [['Blush', '#f1a9a2', one('d16')]]],
  ['dresses', 'Polka Tie-Back Midi', 'پولکا ڈریس', 6490, 0, '', 'Chiffon', [['Midnight', '#1f2230', one('d13')], ['Seafoam', '#9fd3c2', one('d15')]]],
  ['tops', 'Essential Crew Tee', 'ایسینشل ٹی', 1990, 2490, 'trending,new', '220 GSM combed cotton', [['Black', '#141414', ang('wt01', 4)], ['White', '#f4f4f0', ang('wt03', 4)], ['Butter', '#f5e48f', ang('wt09', 4)], ['Sage', '#9fb3a6', ang('wt05', 3)], ['Stone', '#a7a49a', ang('wt07', 3)], ['Tangerine', '#f07a2a', ang('wt12', 3)], ['Cloud', '#eeeeea', ang('wt11', 2)]]],
  ['tops', 'Blossom Graphic Tee', 'بلاسم گرافک ٹی', 2490, 2990, 'trending,new', '100% combed cotton', [['Ecru', '#f1ece0', ang('wt04', 4)]]],
  ['tops', 'Swan Graphic Tee', 'سوان گرافک ٹی', 2590, 0, 'new', 'Organic cotton', [['Teal', '#4fa59a', ang('wt06', 4)]]],
  ['tops', 'Palm Print Tee', 'پام پرنٹ ٹی', 2390, 0, 'new', 'Cotton', [['White', '#f1f1ee', ang('wt10', 3)]]],
  ['tops', 'Cropped Boxy Tee', 'کراپڈ ٹی', 1890, 2290, '', 'Stretch cotton', [['Navy', '#22263a', ang('wt08', 3)], ['Jet black', '#101010', ang('wt02', 2)]]],
  ['denim-w', 'High-Rise Denim Shorts', 'ہائی رائز شارٹس', 3290, 0, 'trending', 'Cotton denim', [['Light wash', '#a9c2dc', ang('wj01', 3)], ['Mid wash', '#6f8db0', ang('wj13', 3)], ['Washed black', '#2e2e31', ang('wj04', 3)], ['Charcoal', '#45464c', ang('wj08', 3)], ['Vintage blue', '#8fa9c7', ang('wj06', 3)]]],
  ['denim-w', 'Relaxed Boyfriend Jeans', 'بوائے فرینڈ جینز', 5990, 6990, 'trending', '100% cotton denim', [['Light wash', '#9db5cf', ang('wj07', 3)]]],
  ['denim-w', 'Wide-Leg Jeans', 'وائیڈ لیگ جینز', 6490, 0, 'new,trending', 'Rigid denim', [['Washed black', '#2a2a2c', ang('wj03', 3)]]],
  ['denim-w', 'Barrel-Leg Jeans', 'بیرل لیگ جینز', 6290, 0, 'new', 'Cotton denim', [['Dark wash', '#3b4a63', ang('wj10', 3)]]],
  ['denim-w', 'Skinny Ripped Jeans', 'اسکنی رپڈ جینز', 5490, 6490, '', 'Stretch denim', [['Mid wash', '#5c7aa0', ang('wj11', 3)]]],
  ['denim-w', 'Slim Ankle Jeans', 'سلم اینکل جینز', 5790, 0, 'new', 'Stretch denim', [['Ink', '#2b3448', ang('wj12', 3)], ['Indigo', '#30405e', ang('wj14', 3)]]],
  ['denim-w', 'Raw-Hem Denim Shorts', 'را ہیم شارٹس', 3490, 3990, '', 'Cotton denim', [['Black', '#1c1c1e', ang('wj09', 3)], ['Light wash', '#b2c8de', ang('wj02', 3)], ['Faded', '#8aa3bf', ang('wj05', 3)]]],
  ['tees-m', 'Heavyweight Tee', 'ہیوی ویٹ ٹی', 2490, 0, 'trending,new', '260 GSM cotton', [['Onyx', '#141414', ang('mt06', 3)], ['Jade', '#5fae8f', ang('mt08', 3)], ['Sunflower', '#f2c230', ang('mt01', 3)], ['Navy', '#1f2a52', ang('mt05', 3)], ['White', '#f3f3f0', ang('mt09', 3)], ['Charcoal', '#33343a', ang('mt07', 3)]]],
  ['tees-m', 'Classic Crew Tee', 'کلاسک ٹی', 1990, 2390, '', 'Cotton', [['Lemon', '#f4e27a', ang('mt04', 3)], ['Off-white', '#efede6', ang('mt02', 3)], ['Black', '#121212', ang('mt03', 3)]]],
  ['denim-m', 'Tapered Jeans', 'ٹیپرڈ جینز', 5990, 6990, 'trending,new', 'Stretch denim', [['Black', '#1b1b1d', ang('mj06', 3)], ['Raw black', '#202022', ang('mj07', 3)]]],
  ['denim-m', 'Straight Jeans', 'اسٹریٹ جینز', 5790, 0, '', 'Cotton denim', [['Light wash', '#9fb7cf', ang('mj04', 3)]]],
  ['denim-m', 'Relaxed Denim Shorts', 'ڈینم شارٹس', 3290, 0, 'new', 'Cotton denim', [['Mid wash', '#6f8db0', ang('mj01', 3)], ['Light wash', '#a3bbd3', ang('mj02', 3)], ['Stone', '#9aa9b8', ang('mj05', 3)], ['Faded', '#86a0bd', ang('mj08', 3)]]],
  ['denim-m', 'Relaxed Jorts', 'ریلیکسڈ جورٹس', 3490, 3990, 'trending', 'Cotton denim', [['Light wash', '#a3bbd3', ang('mj03', 3)], ['Utility blue', '#5d7ea6', ang('mj09', 3)]]],
  ['sneakers', 'Kinetic Knit Runner', 'کائنیٹک رنر', 9990, 12490, 'trending,new', 'Engineered knit, EVA sole', [['Ocean', '#1f7fc4', ang('g-shoe-midnight', 4)], ['Blush', '#e9b3b8', ang('g-shoe-beach', 4)], ['Street', '#1a1a1a', ang('g-shoe-street', 4)]]],
  ['heels', 'Midnight Strappy Heels', 'مڈنائٹ ہیلز', 5990, 0, 'trending,new', 'Faux leather, 3.5″ heel', [['Black', '#111111', pack('shoes-6')]]],
  ['heels', 'Classic Pumps', 'کلاسک پمپس', 6490, 7990, 'trending', '3–4″ heel, cushioned insole', [['Black patent', '#0d0d0d', pack('shoes-11')], ['Black velvet', '#1b1b1d', pack('shoes-2')]]],
  ['heels', 'Bow Block Heels', 'بو بلاک ہیلز', 5290, 0, 'new', 'Suede-feel, 2.5″ block', [['Black', '#151515', pack('shoes-21')]]],
  ['flats', 'Leopard Ballet Flats', 'لیپرڈ فلیٹس', 3990, 0, 'trending', 'Printed suede', [['Leopard', '#a07a4a', pack('shoes-37')]]],
  ['flats', 'Cognac Bit Loafers', 'کونیاک لوفرز', 6290, 0, 'new', 'Leather', [['Cognac', '#7a4a2b', pack('shoes-28')]]],
  ['flats', 'Leather Point Mules', 'لیدر میولز', 4790, 5490, '', 'Leather', [['Black', '#1a1a1a', pack('shoes-35')]]],
  ['sandals', 'Strappy Wedge Sandals', 'اسٹریپی سینڈل', 3490, 0, 'new', 'Metallic straps', [['Silver', '#c9c9cc', pack('shoes-3')], ['Cobalt', '#3b4fa8', pack('shoes-4')]]],
  ['sandals', 'Mint Jelly Sandals', 'منٹ سینڈل', 2490, 2990, '', 'PVC', [['Mint', '#7fc8a9', pack('shoes-15')]]],
  ['sandals', 'Rose Bow Slides', 'روز سلائیڈز', 2290, 2790, 'trending', 'Cushioned footbed', [['Rose', '#d8a7a0', pack('shoes-47')]]],
  ['sneakers', 'Cloud White Sneakers', 'وائٹ سنیکرز', 6990, 0, 'trending', 'Leather upper', [['White', '#f2f2f2', pack('shoes-19')]]],
  ['sneakers', 'Chunky Trainers', 'چنکی ٹرینرز', 7490, 8990, '', 'Mesh & suede', [['Sand', '#cdb8a4', pack('shoes-23')]]],
  ['boots', 'Heeled Ankle Boots', 'اینکل بوٹ', 9490, 11490, 'new', 'Faux leather / suede-feel', [['Black', '#121212', pack('shoes-43')], ['Smoke', '#5d6066', pack('shoes-46')]]],
  ['boots', 'Ash Knee-High Boots', 'لانگ بوٹ', 11990, 14990, '', 'Suede-feel', [['Ash', '#8a8580', pack('shoes-20')]]],
  ['beanies', 'Rib Knit Beanie', 'رب نِٹ بینی', 1590, 1890, 'trending,new', 'Wool blend', [['Cream', '#efe2cf', ang('c05', 3)], ['Black', '#151515', ang('c06', 3)], ['Ecru', '#efe8da', ang('c08', 3)], ['Stone', '#c9c2b4', ang('c13', 3)], ['Fisherman black', '#18181a', ang('c09', 3)]]],
  ['beanies', 'Pom Pom Beanie', 'پوم بینی', 1890, 0, 'trending', 'Acrylic wool', [['Oat', '#e8dccb', ang('c07', 3)], ['Blush stripe', '#efc9b8', one('c10')], ['Marigold', '#e9b04a', one('c12')], ['Plum', '#5a2a3a', one('c01')], ['Snow', '#f2f0ec', one('c03')]]],
  ['beanies', 'Cable Knit Beanie', 'کیبل بینی', 1790, 0, 'new', 'Cable knit', [['Forest', '#2e4a37', one('c02')], ['Magenta', '#8a1f6a', one('c04')]]],
  ['watches', 'Mudmaster Chronograph', 'مڈ ماسٹر کرونوگراف', 24990, 0, 'trending,new', 'Resin case, steel bezel, 100 m WR', [['Midnight gold', '#c9a24a', ang('g-watch-gold', 3)], ['Commerce green', '#8fcfab', ang('g-watch-green', 3)], ['Khronos red', '#e0503e', ang('g-watch-red', 3)], ['Surgical white', '#f2f2f2', ang('g-watch-white', 3)]]],
  ['eyewear', 'Horizon Aviators', 'ہورائزن ایویئیٹرز', 3990, 4990, 'trending', 'Metal frame, UV400', [['Gunmetal', '#2a2a2a', ang('g-sun', 3)]]],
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
  watches: 'Chronograph movement, luminous hands and a shock-resistant case.',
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
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function buildSeed() {
  const now = Date.now()
  const products = RAW.map(([cat, en, ur, price, compareAt, tags, fabric, vars], i) => {
    const sizes = SIZES[cat] || SHOE
    const r = rnd(i + 11)
    const variants = vars.map(([name, hex, images], vi) => ({
      id: slug(name), name, hex, images,
      // a few sizes sell out per colour so availability is visible
      stock: Object.fromEntries(sizes.map((s, k) => [s, sizes.length === 1 ? 6 + Math.floor(r() * 9) : (k + vi) % 4 === 0 && r() > 0.45 ? 0 : 2 + Math.floor(r() * 9)])),
    }))
    return {
      id: `zb-${String(i + 1).padStart(3, '0')}`,
      sku: `ZB${1000 + i}`,
      name: { en, ur }, desc: { en: DESC[cat] }, fabric,
      category: cat, price, compareAt: compareAt || null, sizes,
      variants,
      // mirrors of the first colour, kept for the admin panel and older code paths
      images: variants[0].images, stock: variants[0].stock, colors: variants.map((v) => ({ name: v.name, hex: v.hex })),
      model: null,
      tags: tags ? tags.split(',') : [],
      createdAt: now - i * 86400000 * 0.9,
      active: true,
    }
  })
  const reviews = []
  products.forEach((p, i) => {
    const r = rnd(i * 31 + 5)
    const n = 2 + Math.floor(r() * 6)
    const pool = ['tees-m', 'denim-m', 'watches'].includes(p.category) ? menNames : names
    for (let k = 0; k < n; k++) {
      const [title, body] = texts[Math.floor(r() * texts.length)]
      const stars = r() > 0.8 ? 4 : 5
      reviews.push({
        id: `rv-${i}-${k}`, productId: p.id, author: pool[Math.floor(r() * pool.length)], rating: stars,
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
