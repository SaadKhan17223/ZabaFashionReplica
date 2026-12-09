import { useEffect, useState } from 'react'
import { Minus, Plus, X, ShoppingBag, Truck, Lock, Tag } from 'lucide-react'
import { Drawer, ProductImage } from './ui'
import { cartTotals, useCart, useDB, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT } from '../lib/i18n'
import { getVariant, productArg } from '../lib/variants'

export function CartDrawer() {
  const t = useT()
  const money = useMoney()
  const panel = useUI((s) => s.panel)
  const close = useUI((s) => s.close)
  const go = useRoute((s) => s.go)
  const { lines, coupon, setQty, remove, add } = useCart()
  const products = useDB((s) => s.products)
  const settings = useDB((s) => s.settings)
  const C = useCatalog()
  const tot = cartTotals(lines, products, settings, coupon)
  const [gone, setGone] = useState(null)
  const toFree = Math.max(0, settings.freeShippingOver - (tot.subtotal - tot.discount))
  const pct = Math.min(100, ((tot.subtotal - tot.discount) / settings.freeShippingOver) * 100)
  const inBag = new Set(lines.map((l) => l.productId))
  const upsell = C.products.filter((p) => !inBag.has(p.id) && p.sizes.length === 1).concat(C.byTag('trending').filter((p) => !inBag.has(p.id))).slice(0, 6)
  const removeIt = (l) => { setGone(l.key); setTimeout(() => { remove(l.key); setGone(null) }, 260) }
  return (
    <Drawer open={panel === 'cart'} onClose={close} title={<span className="flex items-center gap-2"><ShoppingBag size={20} />{t('basket')} <span className="text-muted text-base">({tot.count})</span></span>} width="max-w-[460px]"
      footer={tot.count > 0 && (
        <div className="grid gap-2">
          <div className="flex justify-between text-sm"><span className="text-muted">{t('subtotal')}</span><span className="price">{money(tot.subtotal)}</span></div>
          {tot.discount > 0 && <div className="flex justify-between text-sm text-emerald-600"><span>{coupon.code}</span><span className="price">−{money(tot.discount)}</span></div>}
          <div className="flex justify-between text-sm"><span className="text-muted">{t('shipping')}</span><span className="price">{tot.shipping ? money(tot.shipping) : t('free')}</span></div>
          <div className="flex justify-between font-semibold text-lg pt-1"><span>{t('total')}</span><span className="price">{money(tot.total)}</span></div>
          <button className="btn btn-primary w-full !min-h-13 mt-1 text-base" onClick={() => { close(); go('checkout') }}><Lock size={16} />Checkout securely</button>
          <button className="text-sm text-muted underline" onClick={close}>{t('continue')}</button>
        </div>
      )}>
      {tot.count === 0 ? (
        <div className="p-8 text-center grid place-items-center min-h-[60vh]">
          <div>
            <div className="mx-auto h-24 w-24 rounded-full bg-card grid place-items-center"><ShoppingBag size={36} className="text-muted" /></div>
            <p className="font-display text-2xl mt-5">{t('emptyBasket')}</p>
            <p className="text-muted mt-2 text-sm">Discover the Summer Edit and find something you love.</p>
            <div className="flex flex-wrap gap-2 justify-center mt-6">
              {C.groups.map((g) => <button key={g.id} className="chip" onClick={() => { close(); go('shop', g.id) }}>{g.name.en}</button>)}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="px-5 py-4 bg-card/60">
            <div className="text-sm flex items-center gap-2"><Truck size={16} className="text-accent shrink-0" />{toFree > 0 ? <span>You’re <b className="price">{money(toFree)}</b> away from <b>free delivery</b></span> : <b>You’ve unlocked free delivery</b>}</div>
            <div className="h-2 rounded-full bg-bg mt-2 overflow-hidden"><div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} /></div>
          </div>
          <style>{'@keyframes slidein{from{opacity:0;transform:translateX(16px)}}'}</style>
          <ul className="px-5">
            {tot.items.map((l) => (
              <li key={l.key} className={`flex gap-4 py-4 border-b border-line transition-all duration-300 ${gone === l.key ? 'opacity-0 -translate-x-6' : 'animate-[slidein_.35s_ease]'}`}>
                <button className="relative h-28 w-[84px] shrink-0 overflow-hidden rounded-[calc(var(--r)*.6+2px)] bg-card" onClick={() => { close(); go('product', productArg(l.product.id, l.variant.id)) }} aria-label={C.name(l.product)}>
                  <ProductImage k={l.variant.images[0]} alt="" />
                </button>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex justify-between gap-2">
                    <button className="font-medium leading-snug line-clamp-2 text-start" onClick={() => { close(); go('product', productArg(l.product.id, l.variant.id)) }}>{C.name(l.product)}</button>
                    <button onClick={() => removeIt(l)} className="h-8 w-8 -mt-1 -me-2 grid place-items-center text-muted hover:text-ink shrink-0 rounded-full hover:bg-card" aria-label="Remove"><X size={16} /></button>
                  </div>
                  <div className="text-sm text-muted mt-0.5 flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-black/15 shrink-0" style={{ background: l.variant.hex }} />{l.variant.name} · {t('size')} {l.size}</div>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="flex items-center border border-line rounded-full h-9">
                      <button className="h-9 w-9 grid place-items-center" onClick={() => (l.qty === 1 ? removeIt(l) : setQty(l.key, l.qty - 1))} aria-label="Decrease"><Minus size={14} /></button>
                      <span className="w-5 text-center text-sm tabular-nums">{l.qty}</span>
                      <button className="h-9 w-9 grid place-items-center disabled:opacity-30" disabled={l.qty >= Math.min(9, l.variant.stock?.[l.size] ?? 9)} onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase"><Plus size={14} /></button>
                    </div>
                    <div className="text-end"><div className="price font-semibold">{money(l.product.price * l.qty)}</div>{l.product.compareAt && <div className="price text-xs text-muted line-through">{money(l.product.compareAt * l.qty)}</div>}</div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {upsell.length > 0 && (
            <div className="py-5">
              <div className="px-5 text-sm font-semibold mb-3 flex items-center gap-2"><Tag size={15} />Complete your order</div>
              <div className="snap-x-row gap-3 scroll-px-5 [&>*:first-child]:ms-5 [&>*:last-child]:me-5">
                {upsell.map((p) => (
                  <div key={p.id} className="w-36">
                    <button className="relative block w-full aspect-[3/4] overflow-hidden rounded-[calc(var(--r)*.6+2px)] bg-card" onClick={() => { close(); go('product', p.id) }}><ProductImage k={p.images[0]} alt="" /></button>
                    <div className="text-xs mt-1.5 line-clamp-1">{C.name(p)}</div>
                    <div className="flex items-center justify-between"><span className="price text-sm font-semibold">{money(p.price)}</span>
                      {p.sizes.length === 1 ? <button className="h-8 w-8 rounded-full bg-ink text-bg grid place-items-center" onClick={() => add(p.id, p.sizes[0])} aria-label={`Add ${C.name(p)}`}><Plus size={15} /></button>
                        : <button className="text-xs underline" onClick={() => { close(); useUI.setState({ quick: p.id }) }}>Choose</button>}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </Drawer>
  )
}

/* “Added to bag” pop-up: confirms with the photo and size, one tap to the bag or checkout. */
export function BasketPeek() {
  const peek = useUI((s) => s.peek)
  const panel = useUI((s) => s.panel)
  const route = useRoute((s) => s.name)
  const open = useUI((s) => s.open)
  const go = useRoute((s) => s.go)
  const { lines, last } = useCart()
  const products = useDB((s) => s.products)
  const C = useCatalog()
  const money = useMoney()
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!peek || panel === 'cart' || route === 'checkout') return
    setShow(true)
    const id = setTimeout(() => setShow(false), 4000)
    return () => clearTimeout(id)
  }, [peek])
  const line = lines.find((l) => l.key === last)
  const p = line && products.find((x) => x.id === line.productId)
  const pv = p && getVariant(p, line.variantId)
  const count = lines.reduce((a, l) => a + l.qty, 0)
  if (!show || !p || panel === 'cart') return null
  return (
    <div className="fixed z-[58] top-20 end-4 w-[min(92vw,360px)] rounded-[calc(var(--r)+10px)] bg-bg text-ink border border-line shadow-2xl p-4 animate-[peek_.4s_cubic-bezier(.2,1.3,.4,1)]" role="status">
      <style>{'@keyframes peek{from{transform:translateY(-16px) scale(.96);opacity:0}}'}</style>
      <div className="flex items-center justify-between text-sm font-semibold"><span className="flex items-center gap-2 text-emerald-600"><span className="h-5 w-5 rounded-full bg-emerald-600 text-white grid place-items-center text-[11px]">✓</span>Added to your bag</span>
        <button onClick={() => setShow(false)} className="h-8 w-8 grid place-items-center rounded-full hover:bg-card" aria-label="Close"><X size={16} /></button></div>
      <div className="flex gap-3 mt-3">
        <div className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-[calc(var(--r)*.6+2px)] bg-card"><ProductImage k={pv.images[0]} alt="" /></div>
        <div className="min-w-0 text-sm"><div className="font-medium line-clamp-2">{C.name(p)}</div><div className="text-muted mt-0.5">{pv.name} · Size {line.size} · Qty {line.qty}</div><div className="price font-semibold mt-1">{money(p.price)}</div></div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-4">
        <button className="btn btn-ghost !min-h-11 text-sm" onClick={() => { setShow(false); open('cart') }}>View bag ({count})</button>
        <button className="btn btn-primary !min-h-11 text-sm" onClick={() => { setShow(false); go('checkout') }}>Checkout</button>
      </div>
    </div>
  )
}
