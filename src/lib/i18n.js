import { useUI } from './store'

export const LANGS = [
  { id: 'en', name: 'English', dir: 'ltr' },
  { id: 'ur', name: 'اردو', dir: 'rtl' },
  { id: 'ar', name: 'العربية', dir: 'rtl' },
]

const S = {
  en: {
    shop: 'Shop', newIn: 'New in', collections: 'Collections', sale: 'Sale', search: 'Search', searchPh: 'Search shoes, dresses, colours…',
    account: 'Account', signIn: 'Sign in', signUp: 'Create account', signOut: 'Sign out', basket: 'Basket', wishlist: 'Wishlist', track: 'Track order',
    addToBasket: 'Add to basket', added: 'Added to basket', buyNow: 'Buy now', view3d: 'View in 3D', tryOn: 'Try it on', quickView: 'Quick view',
    size: 'Size', colour: 'Colour', qty: 'Qty', details: 'Details', reviews: 'Reviews', writeReview: 'Write a review', all: 'All',
    subtotal: 'Subtotal', shipping: 'Delivery', total: 'Total', free: 'Free', checkout: 'Checkout', emptyBasket: 'Your basket is empty', continue: 'Continue shopping',
    placeOrder: 'Place order', contact: 'Contact', address: 'Delivery address', payment: 'Payment', cod: 'Cash on delivery', card: 'Card', bank: 'Bank transfer',
    fullName: 'Full name', email: 'Email', phone: 'Phone', city: 'City', street: 'Street address', notes: 'Delivery notes', coupon: 'Discount code', apply: 'Apply',
    pinMap: 'Drop a pin on your exact location', orderPlaced: 'Order placed', invoiceSent: 'Invoice sent to', orderId: 'Order ID', status: 'Status',
    password: 'Password', forgot: 'Forgot password?', recover: 'Recover account', sendCode: 'Send reset code', newPassword: 'New password', resetPassword: 'Reset password',
    sortBy: 'Sort', featured: 'Featured', priceLow: 'Price: low to high', priceHigh: 'Price: high to low', rating: 'Top rated', filters: 'Filters', results: 'items',
    trending: 'Trending now', newArrivals: 'New arrivals', shopByCategory: 'Shop by category', lookbook: 'The lookbook', seeAll: 'See all',
    freeDelivery: 'Free delivery over', cod2: 'Cash on delivery nationwide', returns: '7-day easy returns', secure: 'Secure checkout',
    newsletter: 'Get first access to drops', subscribe: 'Subscribe', help: 'Help', about: 'About', policies: 'Policies', followUs: 'Follow us',
    placed: 'Placed', confirmed: 'Confirmed', packed: 'Packed', shipped: 'Shipped', out: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
    myOrders: 'My orders', profile: 'Profile', noOrders: 'No orders yet', trackPh: 'Order ID, e.g. ZB-482913', find: 'Find',
    rotateHint: 'Drag to rotate · pinch to zoom', uploadPhoto: 'Upload a full-length photo', useCamera: 'Use camera', mannequin: 'Try on mannequin',
    verified: 'Verified purchase', helpful: 'Helpful', comfort: 'Comfort', quality: 'Quality', fit: 'Fit', value: 'Value', submit: 'Submit',
    inStock: 'In stock', lowStock: 'Only a few left', outStock: 'Sold out', heroA: 'Walk in gold.', heroB: 'Made to be seen.',
    chatHello: 'Hi! I’m Zaba’s assistant. Ask about sizes, delivery, returns — or send your order ID.', typeMessage: 'Type a message',
  },
  ur: {
    shop: 'خریداری', newIn: 'نیا', collections: 'کلیکشن', sale: 'سیل', search: 'تلاش', searchPh: 'جوتے، ڈریس، رنگ تلاش کریں…',
    account: 'اکاؤنٹ', signIn: 'سائن ان', signUp: 'اکاؤنٹ بنائیں', signOut: 'سائن آؤٹ', basket: 'ٹوکری', wishlist: 'پسندیدہ', track: 'آرڈر ٹریک کریں',
    addToBasket: 'ٹوکری میں ڈالیں', added: 'ٹوکری میں شامل', buyNow: 'ابھی خریدیں', view3d: '3D میں دیکھیں', tryOn: 'پہن کر دیکھیں', quickView: 'جھلک',
    size: 'سائز', colour: 'رنگ', qty: 'تعداد', details: 'تفصیل', reviews: 'جائزے', writeReview: 'جائزہ لکھیں', all: 'سب',
    subtotal: 'ذیلی کل', shipping: 'ڈیلیوری', total: 'کل', free: 'مفت', checkout: 'چیک آؤٹ', emptyBasket: 'آپ کی ٹوکری خالی ہے', continue: 'خریداری جاری رکھیں',
    placeOrder: 'آرڈر دیں', contact: 'رابطہ', address: 'ڈیلیوری کا پتہ', payment: 'ادائیگی', cod: 'کیش آن ڈیلیوری', card: 'کارڈ', bank: 'بینک ٹرانسفر',
    fullName: 'پورا نام', email: 'ای میل', phone: 'فون', city: 'شہر', street: 'گلی کا پتہ', notes: 'ڈیلیوری ہدایات', coupon: 'ڈسکاؤنٹ کوڈ', apply: 'لاگو کریں',
    pinMap: 'نقشے پر اپنی درست جگہ منتخب کریں', orderPlaced: 'آرڈر موصول ہو گیا', invoiceSent: 'انوائس بھیج دی گئی', orderId: 'آرڈر نمبر', status: 'صورتحال',
    password: 'پاس ورڈ', forgot: 'پاس ورڈ بھول گئے؟', recover: 'اکاؤنٹ بحال کریں', sendCode: 'کوڈ بھیجیں', newPassword: 'نیا پاس ورڈ', resetPassword: 'پاس ورڈ تبدیل کریں',
    sortBy: 'ترتیب', featured: 'نمایاں', priceLow: 'قیمت: کم سے زیادہ', priceHigh: 'قیمت: زیادہ سے کم', rating: 'بہترین ریٹنگ', filters: 'فلٹر', results: 'اشیاء',
    trending: 'مقبول', newArrivals: 'نئی آمد', shopByCategory: 'زمرہ کے لحاظ سے', lookbook: 'لُک بُک', seeAll: 'سب دیکھیں',
    freeDelivery: 'مفت ڈیلیوری', cod2: 'ملک بھر میں کیش آن ڈیلیوری', returns: '7 دن میں آسان واپسی', secure: 'محفوظ چیک آؤٹ',
    newsletter: 'نئی آمد کی خبر سب سے پہلے', subscribe: 'سبسکرائب', help: 'مدد', about: 'ہمارے بارے میں', policies: 'پالیسیاں', followUs: 'فالو کریں',
    placed: 'موصول', confirmed: 'تصدیق شدہ', packed: 'پیک', shipped: 'روانہ', out: 'ڈیلیوری کے لیے نکلا', delivered: 'پہنچ گیا', cancelled: 'منسوخ',
    myOrders: 'میرے آرڈر', profile: 'پروفائل', noOrders: 'ابھی کوئی آرڈر نہیں', trackPh: 'آرڈر نمبر، مثلاً ZB-482913', find: 'تلاش',
    rotateHint: 'گھمانے کے لیے کھینچیں', uploadPhoto: 'پوری تصویر اپ لوڈ کریں', useCamera: 'کیمرا', mannequin: 'مینیکن پر دیکھیں',
    verified: 'تصدیق شدہ خریداری', helpful: 'مفید', comfort: 'آرام', quality: 'معیار', fit: 'فٹنگ', value: 'قیمت کے مطابق', submit: 'جمع کریں',
    inStock: 'دستیاب', lowStock: 'چند باقی', outStock: 'ختم', heroA: 'سنہری قدم۔', heroB: 'نظر آنے کے لیے بنا۔',
    chatHello: 'السلام علیکم! سائز، ڈیلیوری، واپسی کے بارے میں پوچھیں — یا اپنا آرڈر نمبر بھیجیں۔', typeMessage: 'پیغام لکھیں',
  },
  ar: {
    shop: 'تسوّق', newIn: 'جديد', collections: 'المجموعات', sale: 'تخفيضات', search: 'بحث', searchPh: 'ابحث عن أحذية، فساتين، ألوان…',
    account: 'الحساب', signIn: 'تسجيل الدخول', signUp: 'إنشاء حساب', signOut: 'تسجيل الخروج', basket: 'السلة', wishlist: 'المفضلة', track: 'تتبع الطلب',
    addToBasket: 'أضف إلى السلة', added: 'أضيف إلى السلة', buyNow: 'اشترِ الآن', view3d: 'عرض ثلاثي الأبعاد', tryOn: 'جرّبه', quickView: 'نظرة سريعة',
    size: 'المقاس', colour: 'اللون', qty: 'الكمية', details: 'التفاصيل', reviews: 'التقييمات', writeReview: 'اكتب تقييماً', all: 'الكل',
    subtotal: 'المجموع الفرعي', shipping: 'التوصيل', total: 'الإجمالي', free: 'مجاني', checkout: 'الدفع', emptyBasket: 'سلتك فارغة', continue: 'متابعة التسوق',
    placeOrder: 'تأكيد الطلب', contact: 'التواصل', address: 'عنوان التوصيل', payment: 'الدفع', cod: 'الدفع عند الاستلام', card: 'بطاقة', bank: 'تحويل بنكي',
    fullName: 'الاسم الكامل', email: 'البريد الإلكتروني', phone: 'الهاتف', city: 'المدينة', street: 'العنوان', notes: 'ملاحظات التوصيل', coupon: 'رمز الخصم', apply: 'تطبيق',
    pinMap: 'حدد موقعك بدقة على الخريطة', orderPlaced: 'تم استلام الطلب', invoiceSent: 'أُرسلت الفاتورة إلى', orderId: 'رقم الطلب', status: 'الحالة',
    password: 'كلمة المرور', forgot: 'نسيت كلمة المرور؟', recover: 'استعادة الحساب', sendCode: 'إرسال الرمز', newPassword: 'كلمة مرور جديدة', resetPassword: 'إعادة التعيين',
    sortBy: 'ترتيب', featured: 'مميز', priceLow: 'السعر: من الأقل', priceHigh: 'السعر: من الأعلى', rating: 'الأعلى تقييماً', filters: 'تصفية', results: 'منتج',
    trending: 'الأكثر رواجاً', newArrivals: 'وصل حديثاً', shopByCategory: 'تسوق حسب الفئة', lookbook: 'دليل الإطلالات', seeAll: 'عرض الكل',
    freeDelivery: 'توصيل مجاني فوق', cod2: 'الدفع عند الاستلام', returns: 'إرجاع سهل خلال 7 أيام', secure: 'دفع آمن',
    newsletter: 'كن أول من يعرف بالجديد', subscribe: 'اشترك', help: 'مساعدة', about: 'من نحن', policies: 'السياسات', followUs: 'تابعنا',
    placed: 'تم الطلب', confirmed: 'مؤكد', packed: 'مُغلّف', shipped: 'تم الشحن', out: 'في الطريق إليك', delivered: 'تم التوصيل', cancelled: 'ملغي',
    myOrders: 'طلباتي', profile: 'الملف الشخصي', noOrders: 'لا توجد طلبات', trackPh: 'رقم الطلب مثل ZB-482913', find: 'بحث',
    rotateHint: 'اسحب للتدوير', uploadPhoto: 'ارفع صورة كاملة', useCamera: 'الكاميرا', mannequin: 'جرّب على المانيكان',
    verified: 'شراء موثّق', helpful: 'مفيد', comfort: 'الراحة', quality: 'الجودة', fit: 'المقاس', value: 'القيمة', submit: 'إرسال',
    inStock: 'متوفر', lowStock: 'كمية محدودة', outStock: 'نفد', heroA: 'اخطُ بالذهب.', heroB: 'صُنع ليُرى.',
    chatHello: 'مرحباً! اسأل عن المقاسات أو التوصيل أو الإرجاع — أو أرسل رقم طلبك.', typeMessage: 'اكتب رسالة',
  },
}

export function useT() {
  const lang = useUI((s) => s.lang)
  return (k) => S[lang]?.[k] ?? S.en[k] ?? k
}
export const tr = (lang, k) => S[lang]?.[k] ?? S.en[k] ?? k
// Product / category text stored per language: { en, ur, ar }
export const loc = (obj, lang) => (obj && typeof obj === 'object' ? obj[lang] || obj.en : obj) || ''
