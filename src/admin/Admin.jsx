import { lazy, Suspense, useMemo, useState } from 'react'
import { LayoutDashboard, Package, ShoppingCart, Tags, Upload, Box, Star, Settings as Cog, Store, Menu, Search, FileDown, MapPin, Phone, Mail, Trash2, Lock, Moon, Sun, PlugZap } from 'lucide-react'
import { Drawer, Logo, PImg, Stars, Spinner } from '../components/ui'
import { Timeline, STEPS } from '../components/Account'
import { Products, Categories, Bulk } from './Products'
import { useDB, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { fmt } from '../lib/money'
import { statusEmail } from '../lib/emails'
import { SANDBOXED } from '../lib/config'

const Studio = lazy(() => import('./Studio'))
const money = (v) => fmt(v)
const STATUS_LABEL = { placed: 'Placed', confirmed: 'Confirmed', packed: 'Packed', shipped: 'Shipped', out: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' }
const STATUS_TONE = { placed: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', confirmed: 'bg-sky-500/15 text-sky-700 dark:text-sky-300', packed: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300', shipped: 'bg-violet-500/15 text-violet-700 dark:text-violet-300', out: 'bg-orange-500/15 text-orange-700 dark:text-orange-300', delivered: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', cancelled: 'bg-red-500/15 text-red-700 dark:text-red-300' }
const Pill = ({ s }) => <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${STATUS_TONE[s]}`}>{STATUS_LABEL[s]}</span>

const NAV = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['orders', 'Orders', ShoppingCart], ['products', 'Products', Package], ['categories', 'Categories', Tags],
  ['bulk', 'Bulk upload', Upload], ['studio', '3D Studio', Box], ['reviews', 'Reviews', Star], ['settings', 'Settings', Cog],
]

export default function Admin() {
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const [tab, setTab] = useState('dashboard')
  const [studioId, setStudioId] = useState(null)
  const [menu, setMenu] = useState(false)
  const [authed, setAuthed] = useState(() => { try { return sessionStorage.getItem('zaba.admin') === '1' } catch { return false } })
  const orders = useDB((s) => s.orders)
  const pending = orders.filter((o) => o.status === 'placed').length
  const openStudio = (id) => { setStudioId(id); setTab('studio') }

  if (!authed) return <AdminLogin onOk={() => { setAuthed(true); try { sessionStorage.setItem('zaba.admin', '1') } catch { /* */ } }} />
  const nav = (
    <nav className="grid gap-1 p-3">
      {NAV.map(([id, label, I]) => (
        <button key={id} onClick={() => { setTab(id); setMenu(false) }} aria-current={tab === id ? 'page' : undefined}
          className={`flex items-center gap-3 h-11 px-3 rounded-xl text-sm ${tab === id ? 'bg-ink text-bg' : 'hover:bg-card'}`}>
          <I size={18} />{label}{id === 'orders' && pending > 0 && <span className="ms-auto text-[11px] px-1.5 rounded-full bg-accent text-accent-ink">{pending}</span>}
        </button>
      ))}
    </nav>
  )
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]" data-admin>
      <aside className="hidden lg:flex flex-col border-e border-line sticky top-0 h-screen">
        <div className="h-16 flex items-center px-5 border-b border-line text-lg"><Logo /></div>
        {nav}
        <div className="mt-auto p-3 grid gap-1">
          <button className="flex items-center gap-3 h-11 px-3 rounded-xl text-sm hover:bg-card" onClick={() => ui.set({ theme: ui.theme === 'dark' ? 'light' : 'dark' })}>{ui.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}{ui.theme === 'dark' ? 'Day mode' : 'Night mode'}</button>
          <button className="flex items-center gap-3 h-11 px-3 rounded-xl text-sm hover:bg-card" onClick={() => go('home')}><Store size={18} />View store</button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="h-16 flex items-center gap-3 px-4 sm:px-6 border-b border-line sticky top-0 bg-bg/90 backdrop-blur z-30">
          <button className="lg:hidden h-11 w-11 grid place-items-center -ms-2" onClick={() => setMenu(true)} aria-label="Menu"><Menu size={22} /></button>
          <h1 className="font-display text-2xl flex-1">{NAV.find((n) => n[0] === tab)[1]}</h1>
          <span className="hidden sm:inline text-xs px-2.5 py-1 rounded-full bg-card text-muted">Demo data · saved in this browser</span>
          <button className="btn btn-ghost !min-h-10 lg:hidden" onClick={() => go('home')}><Store size={16} /></button>
        </header>
        <main className="p-4 sm:p-6 max-w-[1300px]">
          {tab === 'dashboard' && <Dashboard onTab={setTab} />}
          {tab === 'orders' && <Orders />}
          {tab === 'products' && <Products onStudio={openStudio} />}
          {tab === 'categories' && <Categories />}
          {tab === 'bulk' && <Bulk />}
          {tab === 'studio' && <Suspense fallback={<Spinner />}><Studio productId={studioId} /></Suspense>}
          {tab === 'reviews' && <Reviews />}
          {tab === 'settings' && <Settings />}
        </main>
      </div>
      <Drawer open={menu} onClose={() => setMenu(false)} side="left" title={<Logo />} width="max-w-[280px]">{nav}</Drawer>
    </div>
  )
}

function AdminLogin({ onOk }) {
  const [f, setF] = useState({ email: 'admin@zabafashions.com', pw: 'zaba-admin' })
  const [err, setErr] = useState('')
  return (
    <div className="min-h-screen grid place-items-center p-5 bg-bg2">
      <form className="w-full max-w-sm bg-bg rounded-3xl p-8 shadow-xl grid gap-3" onSubmit={(e) => { e.preventDefault(); f.email === 'admin@zabafashions.com' && f.pw === 'zaba-admin' ? onOk() : setErr('Wrong email or password') }}>
        <div className="text-xl mb-2"><Logo /></div>
        <h1 className="font-display text-3xl">Admin sign in</h1>
        <label><span className="label">Email</span><input className="field" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label><span className="label">Password</span><input className="field" type="password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} /></label>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <button className="btn btn-primary !min-h-12"><Lock size={16} />Sign in</button>
        <p className="text-xs text-muted">Demo credentials are pre-filled. Phase 2 uses Supabase Auth with an admin role checked by database policies.</p>
      </form>
    </div>
  )
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ onTab }) {
  const db = useDB()
  const C = useCatalog()
  const orders = db.orders.filter((o) => o.status !== 'cancelled')
  const revenue = orders.reduce((a, o) => a + o.total, 0)
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 13 + i); return d })
  const series = days.map((d) => orders.filter((o) => o.createdAt >= +d && o.createdAt < +d + 86400000).reduce((a, o) => a + o.total, 0))
  const maxV = Math.max(...series, 1)
  const sold = {}
  orders.forEach((o) => o.items.forEach((l) => { sold[l.productId] = (sold[l.productId] || 0) + l.qty }))
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ p: C.all.find((x) => x.id === id), n })).filter((x) => x.p)
  const low = C.all.map((p) => ({ p, s: C.stockOf(p) })).filter((x) => x.s < 6).sort((a, b) => a.s - b.s).slice(0, 6)
  const customers = new Set(db.orders.map((o) => o.customer.email)).size

  const seed = () => {
    const names = [['Ayesha Khan', 'Karachi'], ['Hira Siddiqui', 'Lahore'], ['Sana Raza', 'Islamabad'], ['Fatima Noor', 'Faisalabad'], ['Mahnoor Ali', 'Multan'], ['Zainab Malik', 'Rawalpindi'], ['Areeba Tariq', 'Peshawar']]
    for (let i = 0; i < 18; i++) {
      const [name, city] = names[i % names.length]
      const items = [...Array(1 + (i % 3))].map((_, k) => { const p = C.products[(i * 7 + k * 11) % C.products.length]; return { productId: p.id, name: p.name.en, sku: p.sku, size: p.sizes[Math.min(2, p.sizes.length - 1)], qty: 1, price: p.price, image: p.images[0] } })
      const subtotal = items.reduce((a, l) => a + l.price, 0)
      const o = db.createOrder({ customer: { name, email: `${name.split(' ')[0].toLowerCase()}@example.com`, phone: `0300${String(1000000 + i * 7919).slice(0, 7)}` }, address: { street: `House ${10 + i}, Block ${String.fromCharCode(65 + (i % 6))}`, city, lat: null, lng: null, notes: '' }, items, subtotal, discount: 0, shipping: subtotal > 5000 ? 0 : 250, total: subtotal + (subtotal > 5000 ? 0 : 250), payment: 'cod', paymentLabel: 'Cash on delivery', currency: 'PKR', rates: db.settings.currencyRates })
      const back = Date.now() - (i % 14) * 86400000 - i * 3600000
      const st = STEPS[Math.min(STEPS.length - 1, Math.floor((i * 5) % 7))]
      useDB.setState((s) => ({ orders: s.orders.map((x) => (x.id === o.id ? { ...x, createdAt: back, status: st, events: STEPS.slice(0, STEPS.indexOf(st) + 1).map((z, k) => ({ status: z, at: back + k * 7200000 })) } : x)) }))
    }
  }

  return (
    <div className="grid gap-6">
      {db.orders.length < 3 && (
        <div className="rounded-2xl bg-card p-4 flex flex-wrap items-center gap-3 justify-between">
          <span className="text-sm">No orders yet. Load sample orders to see the dashboard in action.</span>
          <button className="btn btn-primary !min-h-10" onClick={seed}>Load sample orders</button>
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['Revenue', money(revenue)], ['Orders', orders.length], ['Average order', money(orders.length ? revenue / orders.length : 0)], ['Customers', customers]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line p-4"><div className="text-xs text-muted">{k}</div><div className="text-2xl font-semibold mt-1 price">{v}</div></div>
        ))}
      </div>
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
        <div className="rounded-2xl border border-line p-4">
          <div className="flex justify-between text-sm"><span className="font-semibold">Revenue, last 14 days</span><span className="text-muted price">{money(series.reduce((a, b) => a + b, 0))}</span></div>
          <div className="flex items-end gap-1.5 h-44 mt-4">
            {series.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end" title={`${days[i].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: ${money(v)}`}>
                <div className="w-full rounded-t-md bg-accent/85 min-h-[2px]" style={{ height: `${(v / maxV) * 100}%` }} />
                <span className="text-[10px] text-muted">{days[i].getDate()}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <div className="font-semibold text-sm mb-3">Orders by status</div>
          {STEPS.concat('cancelled').map((s) => {
            const n = db.orders.filter((o) => o.status === s).length
            return <div key={s} className="flex items-center gap-3 py-1.5 text-sm"><span className="w-28"><Pill s={s} /></span><div className="flex-1 h-2 rounded-full bg-card"><div className="h-full rounded-full bg-ink" style={{ width: `${db.orders.length ? (n / db.orders.length) * 100 : 0}%` }} /></div><span className="w-6 text-end tabular-nums">{n}</span></div>
          })}
          <button className="text-sm underline mt-2" onClick={() => onTab('orders')}>Manage orders</button>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-line p-4">
          <div className="font-semibold text-sm mb-3">Best sellers</div>
          {top.length ? top.map(({ p, n }) => <div key={p.id} className="flex items-center gap-3 py-2"><div className="h-10 w-9 bg-card rounded p-0.5"><PImg k={p.images[0]} className="h-full w-full object-contain" /></div><span className="flex-1 text-sm">{p.name.en}</span><span className="text-sm text-muted">{n} sold</span></div>) : <p className="text-sm text-muted">No sales yet.</p>}
        </div>
        <div className="rounded-2xl border border-line p-4">
          <div className="font-semibold text-sm mb-3">Low stock</div>
          {low.map(({ p, s }) => <div key={p.id} className="flex items-center gap-3 py-2"><div className="h-10 w-9 bg-card rounded p-0.5"><PImg k={p.images[0]} className="h-full w-full object-contain" /></div><span className="flex-1 text-sm">{p.name.en}</span><span className={`text-sm font-semibold ${s === 0 ? 'text-red-500' : 'text-accent'}`}>{s} left</span></div>)}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Orders ---------------- */
function Orders() {
  const db = useDB()
  const toast = useUI((s) => s.toast)
  const [q, setQ] = useState('')
  const [st, setSt] = useState('')
  const [sel, setSel] = useState(null)
  const list = db.orders.filter((o) => (!st || o.status === st) && (!q || `${o.id} ${o.customer.name} ${o.customer.phone} ${o.customer.email}`.toLowerCase().includes(q.toLowerCase())))
  const o = db.orders.find((x) => x.id === sel)
  const setStatus = (s) => {
    db.setOrderStatus(o.id, s)
    db.sendMail(statusEmail(o, STATUS_LABEL[s]))
    toast(`${o.id} → ${STATUS_LABEL[s]} · customer notified`)
  }
  const pdf = async () => {
    if (SANDBOXED) return toast('The preview blocks downloads; PDFs download on the live site.')
    const { invoicePdf } = await import('../lib/invoice'); (await invoicePdf(o)).save(`Zaba-invoice-${o.id}.pdf`)
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48"><Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" /><input className="field !ps-9" placeholder="Order ID, name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="field !w-auto" value={st} onChange={(e) => setSt(e.target.value)}><option value="">All statuses</option>{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-card text-xs text-muted"><tr><th className="text-start p-3">Order</th><th className="text-start p-3">Customer</th><th className="text-start p-3">City</th><th className="text-end p-3">Total</th><th className="text-start p-3">Status</th><th className="text-start p-3">Date</th></tr></thead>
          <tbody>
            {list.map((x) => (
              <tr key={x.id} className="border-t border-line hover:bg-card cursor-pointer" onClick={() => setSel(x.id)}>
                <td className="p-3 font-medium whitespace-nowrap">{x.id}</td><td className="p-3">{x.customer.name}<div className="text-xs text-muted">{x.customer.phone}</div></td>
                <td className="p-3">{x.address.city}</td><td className="p-3 text-end price">{money(x.total)}</td><td className="p-3"><Pill s={x.status} /></td>
                <td className="p-3 text-muted whitespace-nowrap">{new Date(x.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="p-8 text-center text-muted">No orders yet. Place one from the store, or load sample orders on the dashboard.</td></tr>}
          </tbody>
        </table>
      </div>
      {o && (
        <Drawer open onClose={() => setSel(null)} title={o.id} width="max-w-xl">
          <div className="p-5 grid gap-6">
            <div className="flex flex-wrap gap-2 items-center"><Pill s={o.status} /><span className="text-sm text-muted">{new Date(o.createdAt).toLocaleString('en-GB')}</span><button className="btn btn-ghost !min-h-9 ms-auto text-sm" onClick={pdf}><FileDown size={15} />Invoice PDF</button></div>
            <div>
              <div className="label">Update status (emails the customer)</div>
              <div className="flex flex-wrap gap-2">{[...STEPS, 'cancelled'].map((s) => <button key={s} className="chip" aria-pressed={o.status === s} onClick={() => setStatus(s)}>{STATUS_LABEL[s]}</button>)}</div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-card p-4 grid gap-1.5"><b>{o.customer.name}</b><span className="flex gap-2"><Phone size={14} className="mt-0.5" />{o.customer.phone}</span><span className="flex gap-2 break-all"><Mail size={14} className="mt-0.5 shrink-0" />{o.customer.email}</span></div>
              <div className="rounded-xl bg-card p-4 grid gap-1.5"><span className="flex gap-2"><MapPin size={14} className="mt-0.5 shrink-0" />{o.address.street}, {o.address.city}</span>{o.address.notes && <span className="text-muted">{o.address.notes}</span>}
                {o.address.lat && <a className="underline text-xs" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${o.address.lat}&mlon=${o.address.lng}#map=18/${o.address.lat}/${o.address.lng}`}>Pin: {o.address.lat.toFixed(5)}, {o.address.lng.toFixed(5)}</a>}</div>
            </div>
            <ul className="divide-y divide-line">{o.items.map((l, i) => <li key={i} className="flex gap-3 py-3 items-center text-sm"><div className="h-14 w-12 bg-card rounded p-1"><PImg k={l.image} className="h-full w-full object-contain" /></div><div className="flex-1">{l.name}<div className="text-muted">{l.sku}{l.color ? ` · ${l.color}` : ''} · size {l.size} × {l.qty}</div></div><span className="price">{money(l.price * l.qty)}</span></li>)}</ul>
            <div className="grid gap-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span className="price">{money(o.subtotal)}</span></div>
              {o.discount > 0 && <div className="flex justify-between"><span>Discount ({o.coupon})</span><span className="price">−{money(o.discount)}</span></div>}
              <div className="flex justify-between"><span>Delivery</span><span className="price">{o.shipping ? money(o.shipping) : 'Free'}</span></div>
              <div className="flex justify-between font-semibold text-base"><span>Total · {o.paymentLabel}</span><span className="price">{money(o.total)}</span></div>
            </div>
            <Timeline order={o} />
          </div>
        </Drawer>
      )}
    </div>
  )
}

function Reviews() {
  const db = useDB()
  const C = useCatalog()
  const [q, setQ] = useState('')
  const list = db.reviews.filter((r) => !q || `${r.author} ${r.body} ${r.title}`.toLowerCase().includes(q.toLowerCase())).slice(0, 80)
  return (
    <div>
      <input className="field max-w-md" placeholder="Search reviews" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
        {list.map((r) => { const p = C.all.find((x) => x.id === r.productId); return (
          <li key={r.id} className="p-4 flex gap-4 items-start">
            <div className="flex-1"><div className="flex items-center gap-2 flex-wrap"><Stars value={r.rating} size={13} /><b className="text-sm">{r.title}</b><span className="text-xs text-muted">{r.author} · {p?.name.en}{r.demo ? ' · sample' : ''}</span></div><p className="text-sm mt-1">{r.body}</p></div>
            <button className="h-9 w-9 grid place-items-center rounded-full hover:bg-card text-red-500" onClick={() => db.deleteReview(r.id)} aria-label="Remove review"><Trash2 size={15} /></button>
          </li>) })}
      </ul>
    </div>
  )
}

function Settings() {
  const db = useDB()
  const toast = useUI((s) => s.toast)
  const s = db.settings
  const [rates, setRates] = useState(s.currencyRates)
  const [ship, setShip] = useState({ fee: s.shippingFee, free: s.freeShippingOver })
  const [ann, setAnn] = useState(s.announcement)
  const [coupons, setCoupons] = useState(s.coupons)
  const [arm, setArm] = useState(false)
  const integrations = [
    ['Supabase', 'Database, sign-in, password recovery, file storage', 'VITE_SUPABASE_URL'],
    ['Resend', 'Branded invoice and status emails (100/day free)', 'RESEND_API_KEY'],
    ['WhatsApp Cloud API', 'Assistant replies and order lookups', 'WHATSAPP_TOKEN'],
    ['Google Gemini', 'Smarter free-form answers in the WhatsApp assistant', 'GEMINI_API_KEY'],
    ['Hugging Face', 'HQ AI image-to-3D and photo try-on for clothes', 'HF_TOKEN'],
  ]
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <section className="rounded-2xl border border-line p-5 grid gap-3">
        <h2 className="font-semibold">Currencies (1 PKR =)</h2>
        <div className="grid grid-cols-2 gap-3">{Object.keys(rates).filter((k) => k !== 'PKR').map((k) => <label key={k}><span className="label">{k}</span><input className="field" type="number" step="0.00001" value={rates[k]} onChange={(e) => setRates({ ...rates, [k]: +e.target.value })} /></label>)}</div>
        <h2 className="font-semibold mt-3">Delivery</h2>
        <div className="grid grid-cols-2 gap-3"><label><span className="label">Fee (PKR)</span><input className="field" type="number" value={ship.fee} onChange={(e) => setShip({ ...ship, fee: +e.target.value })} /></label><label><span className="label">Free over (PKR)</span><input className="field" type="number" value={ship.free} onChange={(e) => setShip({ ...ship, free: +e.target.value })} /></label></div>
        <h2 className="font-semibold mt-3">Discount codes</h2>
        {coupons.map((c, i) => <div key={i} className="flex gap-2"><input className="field uppercase" value={c.code} onChange={(e) => setCoupons(coupons.map((x, j) => (j === i ? { ...x, code: e.target.value.toUpperCase() } : x)))} /><input className="field !w-24" type="number" value={c.pct} onChange={(e) => setCoupons(coupons.map((x, j) => (j === i ? { ...x, pct: +e.target.value } : x)))} /><button className="h-11 w-11 grid place-items-center" onClick={() => setCoupons(coupons.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 size={15} /></button></div>)}
        <button className="text-sm underline text-start" onClick={() => setCoupons([...coupons, { code: 'NEW10', pct: 10 }])}>+ Add code</button>
        <h2 className="font-semibold mt-3">Announcement bar</h2>
        {['en', 'ur', 'ar'].map((l) => <label key={l}><span className="label">{l.toUpperCase()}</span><input className="field" dir={l === 'en' ? 'ltr' : 'rtl'} value={ann[l] || ''} onChange={(e) => setAnn({ ...ann, [l]: e.target.value })} /></label>)}
        <button className="btn btn-primary mt-2" onClick={() => { db.saveSettings({ currencyRates: rates, shippingFee: ship.fee, freeShippingOver: ship.free, announcement: ann, coupons }); toast('Settings saved') }}>Save settings</button>
      </section>
      <section className="grid gap-4">
        <div className="rounded-2xl border border-line p-5">
          <h2 className="font-semibold flex items-center gap-2"><PlugZap size={18} />Integrations</h2>
          <ul className="mt-3 grid gap-2">{integrations.map(([n, d, env]) => <li key={n} className="flex items-start gap-3 p-3 rounded-xl bg-card"><span className="mt-1.5 h-2 w-2 rounded-full bg-amber-500 shrink-0" /><div className="flex-1 text-sm"><b>{n}</b><div className="text-muted text-xs">{d}</div></div><code className="text-[11px] text-muted">{env}</code></li>)}</ul>
          <p className="text-xs text-muted mt-3">Not connected yet — the store runs in demo mode. Add the keys in phase 2 and these switch on without code changes.</p>
        </div>
        <div className="rounded-2xl border border-line p-5">
          <h2 className="font-semibold">Demo data</h2>
          <p className="text-sm text-muted mt-1">Restore the original catalogue, categories and settings. Orders, users and uploads are cleared.</p>
          <button className={`btn mt-3 ${arm ? 'bg-red-600 text-white' : 'btn-ghost'}`} onClick={() => { if (!arm) { setArm(true); setTimeout(() => setArm(false), 3000) } else { db.reset(); toast('Demo data restored'); setArm(false) } }}>{arm ? 'Tap again to confirm' : 'Reset demo data'}</button>
        </div>
      </section>
    </div>
  )
}
