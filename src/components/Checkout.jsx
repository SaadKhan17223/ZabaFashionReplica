import { lazy, Suspense, useEffect, useState } from 'react'
import { Check, Lock, Banknote, CreditCard, Landmark, ArrowLeft, Mail, FileDown } from 'lucide-react'
import { ProductImage, Spinner } from './ui'
import { cartTotals, useAuth, useCart, useDB, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT } from '../lib/i18n'
import { invoiceEmail } from '../lib/emails'
import { validEmail } from '../lib/auth'
import { CITIES } from './MapPicker'
import { SANDBOXED } from '../lib/config'

const MapPicker = lazy(() => import('./MapPicker'))

const PAY = [
  { id: 'cod', icon: Banknote, label: 'cod' },
  { id: 'card', icon: CreditCard, label: 'card' },
  { id: 'bank', icon: Landmark, label: 'bank' },
]

export default function Checkout() {
  const t = useT()
  const money = useMoney()
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const user = useAuth((s) => s.user)
  const { lines, coupon, setCoupon, clear } = useCart()
  const db = useDB()
  const C = useCatalog()
  const tot = cartTotals(lines, db.products, db.settings, coupon)
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', street: '', city: 'Karachi', notes: '', pay: 'cod' })
  const [pin, setPin] = useState(null)
  const [code, setCode] = useState('')
  const [errs, setErrs] = useState({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => { if (pin) setF((x) => ({ ...x, city: pin.city, street: x.street || (pin.address || '').split(',').slice(0, 3).join(',') })) }, [pin])

  if (done) return <Success order={done} />
  if (!tot.count) return (
    <div className="max-w-lg mx-auto px-5 py-24 text-center">
      <h1 className="font-display text-4xl">{t('emptyBasket')}</h1>
      <button className="btn btn-primary mt-6" onClick={() => go('shop')}>{t('continue')}</button>
    </div>
  )

  const applyCode = () => {
    const c = db.settings.coupons.find((x) => x.code === code.trim().toUpperCase())
    if (!c) return ui.toast('That code isn’t valid', 'err')
    setCoupon(c); ui.toast(`${c.code} applied — ${c.pct}% off`)
  }
  const validate = () => {
    const e = {}
    if (f.name.trim().length < 3) e.name = 'Enter your full name'
    if (!validEmail(f.email)) e.email = 'Enter a valid email'
    if (f.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a valid mobile number'
    if (f.street.trim().length < 6) e.street = 'Enter your street address'
    if (!f.city) e.city = 'Choose a city'
    setErrs(e)
    if (Object.keys(e).length) document.querySelector(`[name="${Object.keys(e)[0]}"]`)?.focus()
    return !Object.keys(e).length
  }
  const place = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    await new Promise((r) => setTimeout(r, 650))
    const order = db.createOrder({
      customer: { name: f.name.trim(), email: f.email.trim().toLowerCase(), phone: f.phone.trim(), userEmail: user?.email || null },
      address: { street: f.street.trim(), city: f.city, notes: f.notes.trim(), lat: pin?.lat || null, lng: pin?.lng || null },
      items: tot.items.map((l) => ({ productId: l.product.id, variantId: l.variant.id, color: l.variant.name, name: l.product.name.en, sku: l.product.sku, size: l.size, qty: l.qty, price: l.product.price, image: l.variant.images[0] })),
      subtotal: tot.subtotal, discount: tot.discount, coupon: coupon?.code || null, shipping: tot.shipping, total: tot.total,
      payment: f.pay, paymentLabel: { cod: 'Cash on delivery', card: 'Card (on delivery terminal)', bank: 'Bank transfer' }[f.pay],
      currency: ui.currency, rates: db.settings.currencyRates,
    })
    db.sendMail(invoiceEmail(order))
    clear(); setBusy(false); setDone(order)
    window.scrollTo({ top: 0 })
  }
  const err = (k) => errs[k] && <span className="text-xs text-red-600 mt-1 block">{errs[k]}</span>

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button onClick={() => history.length > 1 ? history.back() : go('home')} className="inline-flex items-center gap-2 text-sm text-muted min-h-10"><ArrowLeft size={16} className="rtl:rotate-180" />{t('continue')}</button>
      <h1 className="font-display text-4xl sm:text-5xl mt-2 mb-8">{t('checkout')}</h1>
      <form onSubmit={place} noValidate className="grid lg:grid-cols-[1fr_400px] gap-8 items-start">
        <div className="grid gap-8">
          <section>
            <h2 className="font-semibold text-lg mb-3">1. {t('contact')}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="sm:col-span-2"><span className="label">{t('fullName')} *</span><input name="name" className="field" autoComplete="name" value={f.name} onChange={set('name')} />{err('name')}</label>
              <label><span className="label">{t('email')} *</span><input name="email" type="email" className="field" autoComplete="email" value={f.email} onChange={set('email')} />{err('email')}</label>
              <label><span className="label">{t('phone')} *</span><input name="phone" type="tel" className="field" autoComplete="tel" placeholder="03xx xxxxxxx" value={f.phone} onChange={set('phone')} />{err('phone')}</label>
            </div>
            {!user && <p className="text-sm text-muted mt-2">Have an account? <button type="button" className="underline" onClick={() => ui.open('auth', { authMode: 'signin' })}>{t('signIn')}</button></p>}
          </section>
          <section>
            <h2 className="font-semibold text-lg mb-3">2. {t('address')}</h2>
            <Suspense fallback={<div className="h-72 skeleton rounded-xl" />}><MapPicker value={pin} onChange={setPin} /></Suspense>
            <div className="grid sm:grid-cols-[1fr_200px] gap-3 mt-3">
              <label><span className="label">{t('street')} *</span><input name="street" className="field" autoComplete="street-address" placeholder="House 12, Street 4, DHA Phase 6" value={f.street} onChange={set('street')} />{err('street')}</label>
              <label><span className="label">{t('city')} *</span>
                <select name="city" className="field" value={f.city} onChange={set('city')}>{CITIES.map(([c]) => <option key={c}>{c}</option>)}</select>{err('city')}</label>
              <label className="sm:col-span-2"><span className="label">{t('notes')}</span><input className="field" placeholder="Landmark, gate number, best time to call" value={f.notes} onChange={set('notes')} /></label>
            </div>
          </section>
          <section>
            <h2 className="font-semibold text-lg mb-3">3. {t('payment')}</h2>
            <div className="grid sm:grid-cols-3 gap-2" role="radiogroup">
              {PAY.map(({ id, icon: I, label }) => (
                <label key={id} className={`flex items-center gap-3 p-4 rounded-[calc(var(--r)+4px)] border cursor-pointer ${f.pay === id ? 'border-ink bg-card' : 'border-line'}`}>
                  <input type="radio" name="pay" value={id} checked={f.pay === id} onChange={set('pay')} className="sr-only" />
                  <I size={20} /><span className="text-sm font-medium">{t(label)}</span>
                  {f.pay === id && <Check size={16} className="ms-auto" />}
                </label>
              ))}
            </div>
            {f.pay === 'card' && <p className="text-xs text-muted mt-2">Online card payments (Stripe / PayFast) connect in phase 2. For now the rider brings a card machine.</p>}
            {f.pay === 'bank' && <p className="text-xs text-muted mt-2">Bank details are included in your invoice email. Orders ship once payment is confirmed.</p>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 rounded-[calc(var(--r)+10px)] bg-card p-5">
          <h2 className="font-semibold text-lg mb-3">Order summary</h2>
          <ul className="grid gap-3 max-h-72 overflow-y-auto pe-1">
            {tot.items.map((l) => (
              <li key={l.key} className="flex gap-3 items-center">
                <div className="relative h-16 w-12 bg-bg rounded-md shrink-0"><div className="absolute inset-0 overflow-hidden rounded-md"><ProductImage k={l.variant.images[0]} alt="" /></div>
                  <span className="absolute -top-1.5 -end-1.5 h-5 min-w-5 px-1 rounded-full bg-ink text-bg text-[11px] grid place-items-center">{l.qty}</span></div>
                <div className="flex-1 min-w-0 text-sm"><div className="line-clamp-1">{C.name(l.product)}</div><div className="text-muted">{l.variant.name} · {t('size')} {l.size}</div></div>
                <span className="price text-sm">{money(l.product.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 mt-4">
            <input className="field !min-h-10 uppercase" placeholder={t('coupon')} value={code} onChange={(e) => setCode(e.target.value)} aria-label={t('coupon')} />
            <button type="button" className="btn btn-ghost !min-h-10" onClick={applyCode}>{t('apply')}</button>
          </div>
          <p className="text-[11px] text-muted mt-1">Try ZABA20 or WELCOME15</p>
          <div className="grid gap-1.5 mt-4 text-sm">
            <div className="flex justify-between"><span>{t('subtotal')}</span><span className="price">{money(tot.subtotal)}</span></div>
            {tot.discount > 0 && <div className="flex justify-between text-emerald-600"><span>{coupon.code} <button type="button" className="underline text-xs ms-1" onClick={() => setCoupon(null)}>remove</button></span><span className="price">−{money(tot.discount)}</span></div>}
            <div className="flex justify-between"><span>{t('shipping')}</span><span className="price">{tot.shipping ? money(tot.shipping) : t('free')}</span></div>
            <div className="flex justify-between font-semibold text-xl pt-2 mt-1 border-t border-line"><span>{t('total')}</span><span className="price">{money(tot.total)}</span></div>
          </div>
          <button className="btn btn-primary w-full !min-h-13 mt-4 text-base" disabled={busy}>{busy ? <Spinner /> : <><Lock size={16} />{t('placeOrder')}</>}</button>
          <p className="text-[11px] text-muted mt-2 text-center">You’ll get a branded invoice by email right after.</p>
        </aside>
      </form>
    </div>
  )
}

function Success({ order }) {
  const t = useT()
  const money = useMoney()
  const go = useRoute((s) => s.go)
  const open = useUI((s) => s.open)
  const [pdfBusy, setPdfBusy] = useState(false)
  const download = async () => {
    if (SANDBOXED) { useUI.getState().toast('This preview blocks downloads — the PDF downloads on the live site. Open the invoice email to see it here.'); return }
    setPdfBusy(true)
    try {
      const { invoicePdf } = await import('../lib/invoice')
      const doc = await invoicePdf(order)
      const url = doc.output('bloburl')
      const a = document.createElement('a'); a.href = url; a.download = `Zaba-invoice-${order.id}.pdf`; a.click()
      window.open(url, '_blank')
    } catch { useUI.getState().toast('Downloads are blocked in this preview — open the invoice email instead') }
    setPdfBusy(false)
  }
  return (
    <div className="max-w-2xl mx-auto px-5 py-16 text-center">
      <div className="mx-auto h-20 w-20 rounded-full bg-accent text-accent-ink grid place-items-center animate-[pop_.5s_cubic-bezier(.3,1.6,.5,1)]"><Check size={40} strokeWidth={2.5} /></div>
      <style>{'@keyframes pop{from{transform:scale(.3);opacity:0}}'}</style>
      <h1 className="font-display text-4xl sm:text-5xl mt-6">{t('orderPlaced')}</h1>
      <p className="text-muted mt-3">{t('orderId')}: <b className="text-ink tracking-wide">{order.id}</b> · <span className="price">{money(order.total)}</span></p>
      <p className="text-muted mt-1">{t('invoiceSent')} {order.customer.email}</p>
      <div className="flex flex-wrap gap-2 justify-center mt-8">
        <button className="btn btn-primary" onClick={() => go('track', order.id)}>{t('track')}</button>
        <button className="btn btn-ghost" onClick={() => open('mail')}><Mail size={16} />View invoice email</button>
        <button className="btn btn-ghost" onClick={download} disabled={pdfBusy}><FileDown size={16} />{pdfBusy ? '…' : 'PDF invoice'}</button>
      </div>
      <p className="text-xs text-muted mt-6">Tip: send your order ID to our WhatsApp assistant to check status anytime.</p>
    </div>
  )
}
