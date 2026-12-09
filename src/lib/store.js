import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { buildSeed } from './seed'
import { DEFAULT_VARIANT } from './config'
import { getVariant } from './variants'

// localStorage can be missing or throw (private mode, sandboxed frames).
const mem = {}
const safe = {
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return mem[k] ?? null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { mem[k] = v } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { delete mem[k] } },
}
const storage = createJSONStorage(() => safe)
const uid = (p) => `${p}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`

const prefersDark = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches

/* ---------------- UI ---------------- */
export const useUI = create(persist((set) => ({
  theme: 'light',
  lang: 'en', currency: 'PKR', variant: DEFAULT_VARIANT,
  panel: null, // 'cart' | 'search' | 'auth' | 'chat' | 'mail' | 'track' | 'menu'
  authMode: 'signin',
  quick: null, // product id open in quick view
  tryOn: null, // product id open in try-on
  query: '', // full-results search term
  quickVariant: null,
  peek: 0, // bump to show the basket peek
  toasts: [],
  set: (p) => set(p),
  open: (panel, extra = {}) => set({ panel, ...extra }),
  close: () => set({ panel: null }),
  toast: (msg, kind = 'ok') => {
    const id = uid('t')
    set((s) => ({ toasts: [...s.toasts, { id, msg, kind }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200)
  },
}), { name: 'zaba.ui.v2', storage, partialize: (s) => ({ theme: s.theme, lang: s.lang, currency: s.currency, variant: s.variant }) }))

/* ---------------- Route (hash, plain #names so it works on any host) ---------------- */
const parse = () => {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#/, '')
  if (!h) return { name: 'home', arg: '' }
  const [name, ...rest] = h.split('-')
  return { name, arg: rest.join('-') }
}
export const useRoute = create((set) => ({
  ...parse(),
  go: (name, arg = '') => {
    const h = name === 'home' ? '' : arg ? `${name}-${arg}` : name
    try { history.pushState(null, '', h ? `#${h}` : location.pathname + location.search) } catch { /* sandbox */ }
    set({ name, arg })
    window.scrollTo({ top: 0, behavior: 'instant' })
  },
}))
if (typeof window !== 'undefined') window.addEventListener('popstate', () => useRoute.setState(parse()))

/* ---------------- Data (demo adapter; Supabase replaces this in phase 2) ---------------- */
export const useDB = create(persist((set, get) => ({
  ...buildSeed(),
  version: 1,
  reset: () => set(buildSeed()),
  // categories
  saveCategory: (c) => set((s) => ({ categories: s.categories.some((x) => x.id === c.id) ? s.categories.map((x) => (x.id === c.id ? c : x)) : [...s.categories, c] })),
  deleteCategory: (id) => set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),
  // products
  saveProduct: (p) => set((s) => {
    const exists = s.products.some((x) => x.id === p.id)
    const prod = exists ? p : { ...p, id: p.id || uid('zb'), createdAt: Date.now() }
    return { products: exists ? s.products.map((x) => (x.id === p.id ? prod : x)) : [prod, ...s.products] }
  }),
  saveProducts: (list) => set((s) => ({ products: [...list.map((p) => ({ ...p, id: p.id || uid('zb'), createdAt: Date.now() })), ...s.products] })),
  deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
  // reviews
  addReview: (r) => set((s) => ({ reviews: [{ ...r, id: uid('rv'), createdAt: Date.now(), helpful: 0 }, ...s.reviews] })),
  voteReview: (id) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === id ? { ...r, helpful: r.helpful + 1 } : r)) })),
  deleteReview: (id) => set((s) => ({ reviews: s.reviews.filter((r) => r.id !== id) })),
  // orders
  createOrder: (o) => {
    const id = `ZB-${Math.floor(100000 + Math.random() * 899999)}`
    const order = { ...o, id, status: 'placed', events: [{ status: 'placed', at: Date.now() }], createdAt: Date.now() }
    set((s) => ({
      orders: [order, ...s.orders],
      products: s.products.map((p) => {
        const lines = o.items.filter((l) => l.productId === p.id)
        if (!lines.length) return p
        const dec = (stock, l) => ({ ...stock, [l.size]: Math.max(0, (stock?.[l.size] ?? 0) - l.qty) })
        if (p.variants?.length) {
          const variants = p.variants.map((v) => lines.filter((l) => (l.variantId || p.variants[0].id) === v.id).reduce((vv, l) => ({ ...vv, stock: dec(vv.stock, l) }), v))
          return { ...p, variants, stock: variants[0].stock }
        }
        return { ...p, stock: lines.reduce(dec, p.stock) }
      }),
    }))
    return order
  },
  setOrderStatus: (id, status, note = '') => set((s) => ({
    orders: s.orders.map((o) => (o.id === id ? { ...o, status, events: [...o.events, { status, at: Date.now(), note }] } : o)),
  })),
  // users (demo only: passwords are salted SHA-256 in this browser; Supabase Auth in phase 2)
  addUser: (u) => set((s) => ({ users: [...s.users, u] })),
  updateUser: (email, patch) => set((s) => ({ users: s.users.map((u) => (u.email === email ? { ...u, ...patch } : u)) })),
  // outbound mail is captured in a demo inbox until Resend is connected
  sendMail: (m) => set((s) => ({ mail: [{ ...m, id: uid('m'), at: Date.now(), read: false }, ...s.mail] })),
  markMail: (id) => set((s) => ({ mail: s.mail.map((m) => (m.id === id ? { ...m, read: true } : m)) })),
  saveSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
}), {
  name: 'zaba.db.v3', storage, version: 1,
  partialize: ({ categories, groups, products, reviews, orders, users, mail, settings }) => ({ categories, groups, products, reviews, orders, users, mail, settings }),
}))

/* ---------------- Cart ---------------- */
export const useCart = create(persist((set, get) => ({
  lines: [], coupon: null, last: null,
  add: (productId, size, qty = 1, variantId = null) => {
    const p = useDB.getState().products.find((x) => x.id === productId)
    const vid = getVariant(p, variantId)?.id || 'default'
    const key = `${productId}|${vid}|${size}`
    set((s) => {
      const ex = s.lines.find((l) => l.key === key)
      const lines = ex ? s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(9, l.qty + qty) } : l)) : [...s.lines, { key, productId, variantId: vid, size, qty, at: Date.now() }]
      return { lines, last: key }
    })
    useUI.setState((u) => ({ peek: u.peek + 1 }))
  },
  setQty: (key, qty) => set((s) => ({ lines: qty <= 0 ? s.lines.filter((l) => l.key !== key) : s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(9, qty) } : l)) })),
  remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
  clear: () => set({ lines: [], coupon: null }),
  setCoupon: (c) => set({ coupon: c }),
}), { name: 'zaba.cart.v3', storage, partialize: (s) => ({ lines: s.lines, coupon: s.coupon }) }))

/* ---------------- Session + wishlist ---------------- */
export const useAuth = create(persist((set) => ({
  user: null, wish: [], recent: [],
  seen: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 12) })),
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
  toggleWish: (id) => set((s) => ({ wish: s.wish.includes(id) ? s.wish.filter((x) => x !== id) : [...s.wish, id] })),
}), { name: 'zaba.auth', storage }))

/* ---------------- Selectors ---------------- */
export const priceOf = (p) => p?.price || 0
export function cartTotals(lines, products, settings, coupon) {
  const items = lines.map((l) => {
    const product = products.find((p) => p.id === l.productId)
    return { ...l, product, variant: product && getVariant(product, l.variantId) }
  }).filter((l) => l.product)
  const subtotal = items.reduce((a, l) => a + l.product.price * l.qty, 0)
  const discount = coupon ? Math.round((subtotal * coupon.pct) / 100) : 0
  const shipping = subtotal - discount >= settings.freeShippingOver || subtotal === 0 ? 0 : settings.shippingFee
  return { items, subtotal, discount, shipping, total: subtotal - discount + shipping, count: items.reduce((a, l) => a + l.qty, 0) }
}
export function ratingOf(reviews, productId) {
  const r = reviews.filter((x) => x.productId === productId)
  if (!r.length) return { avg: 0, count: 0 }
  return { avg: r.reduce((a, x) => a + x.rating, 0) / r.length, count: r.length }
}
