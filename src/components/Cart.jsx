import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Trash2, ShoppingBag, X } from 'lucide-react'
import { Drawer, PImg } from './ui'
import { cartTotals, useCart, useDB, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT } from '../lib/i18n'
import { hasWebGL } from '../lib/perf'

const Basket3D = lazy(() => import('./three/Basket3D'))

/* One basket entry per unit (max 3 per line) so quantities read visually. */
function useEntries(items) {
  return useMemo(() => items.flatMap((l) => Array.from({ length: Math.min(l.qty, 3) }, (_, i) => ({ key: `${l.key}#${i}`, product: l.product }))), [items])
}

function FlatBasket({ items }) {
  // No-WebGL fallback: a drawn basket with product cut-outs dropping in.
  return (
    <div className="relative h-full grid place-items-end justify-center pb-4">
      <div className="relative w-64 h-28">
        <div className="absolute inset-x-0 -top-24 flex justify-center flex-wrap-reverse gap-1 px-4">
          {items.map((l) => <PImg key={l.key} k={l.product.images[0]} className="h-20 w-16 object-contain animate-[drop_.6s_cubic-bezier(.3,1.6,.6,1)]" />)}
        </div>
        <div className="absolute inset-0 rounded-b-[40%] bg-[repeating-linear-gradient(45deg,#8d6234_0_8px,#c79a5c_8px_16px)] shadow-inner" />
        <div className="absolute -top-2 inset-x-0 h-4 rounded-full bg-[#6b4524]" />
      </div>
      <style>{'@keyframes drop{from{transform:translateY(-120px);opacity:0}}'}</style>
    </div>
  )
}

export function BasketStage({ items, groupOf, className }) {
  const entries = useEntries(items)
  if (!hasWebGL()) return <div className={className}><FlatBasket items={items} /></div>
  return (
    <Suspense fallback={<div className={`${className} grid place-items-center text-sm text-muted`}>Loading basket…</div>}>
      <Basket3D entries={entries} groupOf={groupOf} className={className} />
    </Suspense>
  )
}

export function CartDrawer() {
  const t = useT()
  const money = useMoney()
  const panel = useUI((s) => s.panel)
  const close = useUI((s) => s.close)
  const go = useRoute((s) => s.go)
  const { lines, coupon, setQty, remove } = useCart()
  const products = useDB((s) => s.products)
  const settings = useDB((s) => s.settings)
  const C = useCatalog()
  const tot = cartTotals(lines, products, settings, coupon)
  const toFree = Math.max(0, settings.freeShippingOver - (tot.subtotal - tot.discount))
  return (
    <Drawer open={panel === 'cart'} onClose={close} title={`${t('basket')} (${tot.count})`} width="max-w-[480px]"
      footer={tot.count > 0 && (
        <div className="grid gap-2">
          <div className="flex justify-between text-sm"><span>{t('subtotal')}</span><span className="price">{money(tot.subtotal)}</span></div>
          {tot.discount > 0 && <div className="flex justify-between text-sm text-emerald-600"><span>{coupon.code}</span><span className="price">−{money(tot.discount)}</span></div>}
          <div className="flex justify-between text-sm"><span>{t('shipping')}</span><span className="price">{tot.shipping ? money(tot.shipping) : t('free')}</span></div>
          <div className="flex justify-between font-semibold text-lg"><span>{t('total')}</span><span className="price">{money(tot.total)}</span></div>
          <button className="btn btn-primary w-full !min-h-12 mt-1" onClick={() => { close(); go('checkout') }}>{t('checkout')}</button>
        </div>
      )}>
      {tot.count === 0 ? (
        <div className="p-8 text-center">
          <BasketStage items={[]} groupOf={C.groupOf} className="h-56" />
          <p className="font-display text-xl mt-2">{t('emptyBasket')}</p>
          <button className="btn btn-ghost mt-4" onClick={() => { close(); go('shop') }}>{t('continue')}</button>
        </div>
      ) : (
        <>
          <BasketStage items={tot.items} groupOf={C.groupOf} className="h-64 bg-gradient-to-b from-bg2 to-bg" />
          <div className="px-5 pt-2 pb-3">
            <div className="text-xs text-muted mb-1.5">{toFree > 0 ? `Add ${money(toFree)} more for free delivery` : 'You’ve unlocked free delivery'}</div>
            <div className="h-1.5 rounded-full bg-card"><div className="h-full rounded-full bg-gold transition-all" style={{ width: `${Math.min(100, ((tot.subtotal - tot.discount) / settings.freeShippingOver) * 100)}%` }} /></div>
          </div>
          <ul className="px-5 divide-y divide-line">
            {tot.items.map((l) => (
              <li key={l.key} className="flex gap-3 py-4">
                <button className="h-24 w-20 shrink-0 bg-card rounded-[calc(var(--r)*.6+2px)] p-1.5" onClick={() => useUI.setState({ quick: l.product.id })}>
                  <PImg k={l.product.images[0]} alt="" className="h-full w-full object-contain" />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <div className="font-medium leading-snug line-clamp-2">{C.name(l.product)}</div>
                    <button onClick={() => remove(l.key)} className="h-9 w-9 -mt-1 -me-2 grid place-items-center text-muted hover:text-ink shrink-0" aria-label="Remove"><Trash2 size={16} /></button>
                  </div>
                  <div className="text-sm text-muted">{t('size')} {l.size}</div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-line rounded-full h-9">
                      <button className="h-9 w-9 grid place-items-center" onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease"><Minus size={14} /></button>
                      <span className="w-5 text-center text-sm tabular-nums">{l.qty}</span>
                      <button className="h-9 w-9 grid place-items-center" onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase"><Plus size={14} /></button>
                    </div>
                    <span className="price font-semibold">{money(l.product.price * l.qty)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Drawer>
  )
}

/* After an add: a small 3D basket peeks in so shoppers see the item drop in — no drawer, no extra click. */
export function BasketPeek() {
  const peek = useUI((s) => s.peek)
  const panel = useUI((s) => s.panel)
  const route = useRoute((s) => s.name)
  const open = useUI((s) => s.open)
  const { lines, coupon } = useCart()
  const products = useDB((s) => s.products)
  const settings = useDB((s) => s.settings)
  const C = useCatalog()
  const t = useT()
  const money = useMoney()
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!peek || panel === 'cart' || route === 'checkout') return
    setShow(true)
    const id = setTimeout(() => setShow(false), 4200)
    return () => clearTimeout(id)
  }, [peek])
  const tot = cartTotals(lines, products, settings, coupon)
  if (!show || panel === 'cart') return null
  return (
    <div className="fixed z-[55] bottom-20 end-4 w-[min(92vw,340px)] rounded-[calc(var(--r)+12px)] bg-bg border border-line shadow-2xl overflow-hidden animate-[peek_.4s_cubic-bezier(.2,1.4,.4,1)]" role="status">
      <style>{'@keyframes peek{from{transform:translateY(30px) scale(.94);opacity:0}}'}</style>
      <button onClick={() => setShow(false)} className="absolute top-2 end-2 z-10 h-9 w-9 grid place-items-center rounded-full hover:bg-card" aria-label="Close"><X size={16} /></button>
      <BasketStage items={tot.items} groupOf={C.groupOf} className="h-44 bg-gradient-to-b from-bg2 to-bg" />
      <div className="flex items-center justify-between gap-3 p-3 pt-1">
        <div className="text-sm"><div className="font-semibold">{t('added')}</div><div className="text-muted">{tot.count} · <span className="price">{money(tot.total)}</span></div></div>
        <button className="btn btn-primary !min-h-10 text-sm" onClick={() => { setShow(false); open('cart') }}><ShoppingBag size={16} />{t('basket')}</button>
      </div>
    </div>
  )
}
