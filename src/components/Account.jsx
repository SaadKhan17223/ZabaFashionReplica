import { useState } from 'react'
import { Package, User, Heart, LogOut, Check, Circle, Mail } from 'lucide-react'
import { Modal, ProductImage, Spinner, Drawer } from './ui'
import ProductCard from './ProductCard'
import { signIn, signUp, requestReset, resetPassword } from '../lib/auth'
import { useAuth, useDB, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT } from '../lib/i18n'

/* ---------------- Sign in / sign up / recovery ---------------- */
export function AuthModal() {
  const t = useT()
  const ui = useUI()
  const mode = ui.authMode
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', code: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const setMode = (m) => { ui.set({ authMode: m }); setErr(''); setSent(false) }
  const run = async (fn) => {
    setBusy(true); setErr('')
    try { await fn() } catch (e) { setErr(e.message) }
    setBusy(false)
  }
  const submit = (e) => {
    e.preventDefault()
    if (mode === 'signin') run(async () => { await signIn(f); ui.close(); ui.toast('Welcome back') })
    if (mode === 'signup') run(async () => { await signUp(f); ui.close(); ui.toast('Account created — WELCOME15 is in your inbox') })
    if (mode === 'recover' && !sent) run(async () => { requestReset(f.email); setSent(true) })
    if (mode === 'recover' && sent) run(async () => { await resetPassword(f); ui.close(); ui.toast('Password updated') })
  }
  const title = { signin: t('signIn'), signup: t('signUp'), recover: t('recover') }[mode]
  return (
    <Modal open={ui.panel === 'auth'} onClose={ui.close} label={title} className="max-w-md">
      <form onSubmit={submit} className="p-6 sm:p-8 grid gap-3" noValidate>
        <h2 className="font-display text-3xl mb-1">{title}</h2>
        {mode === 'signup' && <label><span className="label">{t('fullName')}</span><input className="field" autoComplete="name" value={f.name} onChange={set('name')} required /></label>}
        <label><span className="label">{t('email')}</span><input className="field" type="email" autoComplete="email" value={f.email} onChange={set('email')} required disabled={mode === 'recover' && sent} /></label>
        {mode === 'signup' && <label><span className="label">{t('phone')} (optional)</span><input className="field" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} /></label>}
        {mode === 'recover' && sent && (
          <>
            <div className="text-sm p-3 rounded-lg bg-card">If an account exists for that email, a 6-digit code has been sent. <button type="button" className="underline inline-flex items-center gap-1" onClick={() => ui.open('mail')}><Mail size={13} />Open demo inbox</button></div>
            <label><span className="label">Reset code</span><input className="field tracking-[.4em]" inputMode="numeric" maxLength={6} value={f.code} onChange={set('code')} /></label>
          </>
        )}
        {(mode !== 'recover' || sent) && (
          <label><span className="label">{mode === 'recover' ? t('newPassword') : t('password')}</span>
            <input className="field" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={f.password} onChange={set('password')} required />
            {mode !== 'signin' && <span className="text-xs text-muted">8+ characters with letters and a number</span>}
          </label>
        )}
        {err && <div className="text-sm text-red-600" role="alert">{err}</div>}
        <button className="btn btn-primary !min-h-12 mt-1" disabled={busy}>{busy ? <Spinner /> : mode === 'signin' ? t('signIn') : mode === 'signup' ? t('signUp') : sent ? t('resetPassword') : t('sendCode')}</button>
        <div className="text-sm text-muted flex flex-wrap justify-between gap-2 mt-1">
          {mode === 'signin' && <><button type="button" className="underline min-h-9" onClick={() => setMode('recover')}>{t('forgot')}</button><button type="button" className="underline min-h-9" onClick={() => setMode('signup')}>{t('signUp')}</button></>}
          {mode !== 'signin' && <button type="button" className="underline min-h-9" onClick={() => setMode('signin')}>{t('signIn')}</button>}
        </div>
        <p className="text-[11px] text-muted">Demo mode: accounts are stored securely in this browser. Phase 2 moves sign-in to Supabase Auth with Google sign-in.</p>
      </form>
    </Modal>
  )
}

/* ---------------- Order timeline ---------------- */
export const STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'out', 'delivered']
export function Timeline({ order }) {
  const t = useT()
  const cur = STEPS.indexOf(order.status)
  if (order.status === 'cancelled') return <div className="p-4 rounded-lg bg-red-500/10 text-red-600 text-sm">This order was cancelled.</div>
  return (
    <ol className="grid gap-0">
      {STEPS.map((s, i) => {
        const ev = order.events.find((e) => e.status === s)
        const done = i <= cur
        return (
          <li key={s} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className={`h-7 w-7 rounded-full grid place-items-center ${done ? 'bg-accent text-accent-ink' : 'border border-line text-muted'}`}>{done ? <Check size={14} /> : <Circle size={8} />}</span>
              {i < STEPS.length - 1 && <span className={`w-px flex-1 min-h-6 ${i < cur ? 'bg-accent' : 'bg-line'}`} />}
            </div>
            <div className="pb-5">
              <div className={`text-sm font-medium ${done ? '' : 'text-muted'}`}>{t(s)}</div>
              {ev && <div className="text-xs text-muted">{new Date(ev.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}{ev.note ? ` · ${ev.note}` : ''}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function OrderCard({ order }) {
  const money = useMoney()
  const t = useT()
  return (
    <div className="rounded-[calc(var(--r)+8px)] border border-line p-5 grid md:grid-cols-[1fr_260px] gap-6">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="font-display text-2xl">{order.id}</div>
          <div className="text-sm text-muted">{new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · <span className="price">{money(order.total)}</span></div>
        </div>
        <ul className="mt-4 grid gap-3">
          {order.items.map((l, i) => (
            <li key={i} className="flex gap-3 items-center text-sm">
              <div className="relative h-16 w-12 bg-card rounded-md shrink-0 overflow-hidden"><ProductImage k={l.image} alt="" /></div>
              <div className="flex-1">{l.name}<div className="text-muted">{l.color ? `${l.color} · ` : ''}{t('size')} {l.size} × {l.qty}</div></div>
            </li>
          ))}
        </ul>
        <div className="text-sm text-muted mt-4">{order.address.street}, {order.address.city} · {order.paymentLabel}</div>
      </div>
      <Timeline order={order} />
    </div>
  )
}

/* ---------------- Track order page ---------------- */
export function TrackPage() {
  const t = useT()
  const arg = useRoute((s) => s.arg)
  const orders = useDB((s) => s.orders)
  const [q, setQ] = useState(arg || '')
  const [id, setId] = useState(arg || '')
  const order = orders.find((o) => o.id.toLowerCase() === id.trim().toLowerCase())
  return (
    <div className="max-w-3xl mx-auto px-5 py-12 sm:py-16">
      <h1 className="font-display text-4xl sm:text-5xl">{t('track')}</h1>
      <form onSubmit={(e) => { e.preventDefault(); setId(q) }} className="flex gap-2 mt-6">
        <input className="field" placeholder={t('trackPh')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('orderId')} />
        <button className="btn btn-primary">{t('find')}</button>
      </form>
      <div className="mt-8">
        {order ? <OrderCard order={order} /> : id ? <p className="text-muted">No order found for “{id}”. Check the ID in your invoice email.</p>
          : orders.length > 0 && <p className="text-sm text-muted">Recent orders in this browser: {orders.slice(0, 3).map((o) => <button key={o.id} className="underline me-2" onClick={() => { setQ(o.id); setId(o.id) }}>{o.id}</button>)}</p>}
      </div>
    </div>
  )
}

/* ---------------- Account page ---------------- */
export function AccountPage() {
  const t = useT()
  const user = useAuth((s) => s.user)
  const logout = useAuth((s) => s.logout)
  const wish = useAuth((s) => s.wish)
  const orders = useDB((s) => s.orders)
  const ui = useUI()
  const C = useCatalog()
  const [tab, setTab] = useState('orders')
  if (!user) return (
    <div className="max-w-md mx-auto px-5 py-24 text-center">
      <h1 className="font-display text-4xl">{t('account')}</h1>
      <p className="text-muted mt-3">Sign in to see your orders, saved items and details.</p>
      <div className="flex gap-2 justify-center mt-6"><button className="btn btn-primary" onClick={() => ui.open('auth', { authMode: 'signin' })}>{t('signIn')}</button><button className="btn btn-ghost" onClick={() => ui.open('auth', { authMode: 'signup' })}>{t('signUp')}</button></div>
    </div>
  )
  const mine = orders.filter((o) => o.customer.email === user.email)
  const saved = C.products.filter((p) => wish.includes(p.id))
  const tabs = [['orders', t('myOrders'), Package], ['wish', t('wishlist'), Heart], ['profile', t('profile'), User]]
  return (
    <div className="max-w-6xl mx-auto px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="text-sm text-muted">{t('account')}</div><h1 className="font-display text-4xl sm:text-5xl">{user.name}</h1></div>
        <button className="btn btn-ghost" onClick={() => { logout(); ui.toast('Signed out') }}><LogOut size={16} />{t('signOut')}</button>
      </div>
      <div className="flex gap-2 mt-8 overflow-x-auto no-scrollbar">{tabs.map(([id, label, I]) => <button key={id} className="chip !min-h-11" aria-pressed={tab === id} onClick={() => setTab(id)}><I size={15} />{label}</button>)}</div>
      <div className="mt-8">
        {tab === 'orders' && (mine.length ? <div className="grid gap-4">{mine.map((o) => <OrderCard key={o.id} order={o} />)}</div> : <p className="text-muted">{t('noOrders')}</p>)}
        {tab === 'wish' && (saved.length ? <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{saved.map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} rating={C.rating(p.id)} look={ui.variant} />)}</div> : <p className="text-muted">Tap the heart on any product to save it here.</p>)}
        {tab === 'profile' && (
          <dl className="grid sm:grid-cols-3 gap-4 max-w-2xl">
            {[[t('fullName'), user.name], [t('email'), user.email], [t('phone'), user.phone || '—']].map(([k, v]) => <div key={k} className="p-4 rounded-xl bg-card"><dt className="text-xs text-muted">{k}</dt><dd className="mt-1 break-words">{v}</dd></div>)}
          </dl>
        )}
      </div>
    </div>
  )
}

/* ---------------- Demo inbox (emails go here until Resend is connected) ---------------- */
export function Mailbox() {
  const ui = useUI()
  const mail = useDB((s) => s.mail)
  const mark = useDB((s) => s.markMail)
  const [sel, setSel] = useState(null)
  const m = mail.find((x) => x.id === sel) || mail[0]
  return (
    <Drawer open={ui.panel === 'mail'} onClose={ui.close} title="Demo inbox" width="max-w-3xl">
      <div className="p-3 text-xs text-muted border-b border-line">Emails the store sends (invoices, password codes, status updates) appear here in demo mode. Phase 2 sends them for real through Resend.</div>
      {!mail.length ? <p className="p-6 text-muted">No emails yet. Place an order or reset a password.</p> : (
        <div className="grid md:grid-cols-[240px_1fr]">
          <ul className="border-e border-line max-h-[30vh] md:max-h-none overflow-y-auto">
            {mail.map((x) => (
              <li key={x.id}><button onClick={() => { setSel(x.id); mark(x.id) }} className={`w-full text-start p-3 border-b border-line ${m?.id === x.id ? 'bg-card' : ''}`}>
                <div className={`text-sm line-clamp-1 ${x.read ? '' : 'font-semibold'}`}>{x.subject}</div>
                <div className="text-xs text-muted">{x.to} · {new Date(x.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </button></li>
            ))}
          </ul>
          {m && <div className="overflow-x-auto bg-[#efebe5]" dangerouslySetInnerHTML={{ __html: m.html }} />}
        </div>
      )}
    </Drawer>
  )
}
