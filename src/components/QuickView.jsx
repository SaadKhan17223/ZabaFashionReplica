import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Box, Image as ImageIcon, Sparkles, Truck, RotateCcw, ShieldCheck, Minus, Plus, Heart, Share2 } from 'lucide-react'
import { Modal, PImg, Stars, Spinner } from './ui'
import Reviews from './Reviews'
import ProductCard, { flyToBasket } from './ProductCard'
import { useAuth, useCart, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT, loc } from '../lib/i18n'
import { hasWebGL } from '../lib/perf'

const Viewer3D = lazy(() => import('./three/Viewer3D'))

export default function QuickView() {
  const id = useUI((s) => s.quick)
  const set = useUI((s) => s.set)
  const lang = useUI((s) => s.lang)
  const variant = useUI((s) => s.variant)
  const C = useCatalog()
  const p = C.all.find((x) => x.id === id)
  const t = useT()
  const money = useMoney()
  const add = useCart((s) => s.add)
  const go = useRoute((s) => s.go)
  const wish = useAuth((s) => (p ? s.wish.includes(p.id) : false))
  const toggleWish = useAuth((s) => s.toggleWish)
  const [mode, setMode] = useState('photo')
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const [colourway, setColourway] = useState(null)
  const [variants, setVariants] = useState([])
  const imgRef = useRef(null)

  useEffect(() => { setMode(p?.model && hasWebGL() ? '3d' : 'photo'); setSize(null); setQty(1); setColourway(null); setVariants([]) }, [id])
  const related = useMemo(() => (p ? C.products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4) : []), [p, C.products])
  if (!p) return null
  const cat = C.catOf(p)
  const r = C.rating(p.id)
  const inStock = (s) => (p.stock?.[s] ?? 1) > 0
  const chosen = size || (p.sizes.length === 1 ? p.sizes[0] : null)
  const left = chosen ? p.stock?.[chosen] ?? 9 : C.stockOf(p)
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0
  const close = () => set({ quick: null })

  const addIt = (buy) => {
    if (!chosen) { useUI.getState().toast(`Choose a ${t('size').toLowerCase()}`, 'err'); return false }
    add(p.id, chosen, qty)
    if (buy) { close(); go('checkout') } else flyToBasket(imgRef.current?.querySelector('img'))
    return true
  }
  const share = async () => {
    const url = `${location.origin}${location.pathname}#product-${p.id}`
    try { await navigator.clipboard.writeText(url); useUI.getState().toast('Link copied') } catch { useUI.getState().toast(url) }
  }

  return (
    <Modal open onClose={close} label={C.name(p)} className="max-w-6xl">
      <div className="grid md:grid-cols-[1.15fr_1fr]">
        {/* media */}
        <div className="relative bg-card md:min-h-[640px] aspect-square md:aspect-auto md:sticky md:top-0 md:self-start md:h-[min(94vh,760px)]">
          {mode === 'photo' && (
            <div ref={imgRef} className="absolute inset-[8%]"><PImg k={p.images[0]} alt={C.name(p)} eager sizes="(max-width:768px) 90vw, 50vw" className="h-full w-full object-contain product-shadow" /></div>
          )}
          {mode === '3d' && (
            <Suspense fallback={<div className="absolute inset-0 grid place-items-center"><Spinner /></div>}>
              <Viewer3D product={p} group={cat?.group} variant={colourway} onVariants={setVariants} className="absolute inset-0" />
              <div className="absolute bottom-16 inset-x-0 text-center text-xs text-muted pointer-events-none">{t('rotateHint')}</div>
            </Suspense>
          )}
          <div className="absolute bottom-4 inset-x-0 flex justify-center gap-2">
            <div className="flex p-1 rounded-full bg-bg/90 backdrop-blur shadow">
              <button onClick={() => setMode('photo')} aria-pressed={mode === 'photo'} className={`h-10 px-4 rounded-full text-sm inline-flex items-center gap-1.5 ${mode === 'photo' ? 'bg-ink text-bg' : ''}`}><ImageIcon size={15} />Photo</button>
              {hasWebGL() && <button onClick={() => setMode('3d')} aria-pressed={mode === '3d'} className={`h-10 px-4 rounded-full text-sm inline-flex items-center gap-1.5 ${mode === '3d' ? 'bg-ink text-bg' : ''}`}><Box size={15} />3D</button>}
              {cat?.tryOn && <button onClick={() => set({ tryOn: p.id })} className="h-10 px-4 rounded-full text-sm inline-flex items-center gap-1.5 bg-accent text-accent-ink"><Sparkles size={15} />{t('tryOn')}</button>}
            </div>
          </div>
          {!p.model && mode === '3d' && <div className="absolute top-4 start-4 text-[11px] px-2.5 py-1 rounded-full bg-bg/90">3D generated from product photos</div>}
        </div>

        {/* info */}
        <div className="p-5 sm:p-8">
          <div className="text-xs tracking-[.16em] uppercase text-muted">{C.catName(cat)} · {p.sku}</div>
          <h2 className="font-display text-3xl sm:text-[38px] leading-[1.05] mt-2 text-balance">{C.name(p)}</h2>
          <button className="flex items-center gap-2 mt-3 text-sm text-muted" onClick={() => document.getElementById('qv-reviews')?.scrollIntoView({ behavior: 'smooth' })}>
            <Stars value={r.avg} /> {r.count ? `${r.avg.toFixed(1)} · ${r.count} ${t('reviews').toLowerCase()}` : t('writeReview')}
          </button>
          <div className="flex items-baseline gap-3 mt-4">
            <span className="price text-2xl font-semibold">{money(p.price)}</span>
            {p.compareAt && <><span className="price text-muted line-through">{money(p.compareAt)}</span><span className="text-sm font-semibold text-accent">−{off}%</span></>}
          </div>

          {variants.length > 0 && (
            <div className="mt-6">
              <div className="label">{t('colour')}: {colourway || variants[0]}</div>
              <div className="flex gap-2 flex-wrap">{variants.map((v) => <button key={v} className="chip" aria-pressed={(colourway || variants[0]) === v} onClick={() => { setColourway(v); setMode('3d') }}>{v}</button>)}</div>
            </div>
          )}

          <div className="mt-6">
            <div className="flex justify-between"><span className="label">{t('size')}</span>{p.sizes.length > 1 && <span className="text-xs text-muted">{cat?.group === 'shoes' ? 'EU sizes · true to size' : 'Model wears S'}</span>}</div>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <button key={s} disabled={!inStock(s)} aria-pressed={chosen === s} onClick={() => setSize(s)}
                  className={`min-w-12 h-12 px-3 rounded-[calc(var(--r)*.6+4px)] border text-sm font-medium transition ${chosen === s ? 'bg-ink text-bg border-ink' : 'border-line hover:border-ink'} disabled:opacity-35 disabled:line-through`}>{s}</button>
              ))}
            </div>
            <div className={`text-sm mt-2 ${left === 0 ? 'text-red-600' : left < 4 ? 'text-accent' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {left === 0 ? t('outStock') : left < 4 ? `${t('lowStock')} (${left})` : t('inStock')}
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <div className="flex items-center border border-line rounded-[var(--r)] h-12">
              <button className="h-12 w-11 grid place-items-center" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Minus size={16} /></button>
              <span className="w-6 text-center tabular-nums">{qty}</span>
              <button className="h-12 w-11 grid place-items-center" onClick={() => setQty(Math.min(9, qty + 1))} aria-label="Increase"><Plus size={16} /></button>
            </div>
            <button className="btn btn-primary flex-1 !min-h-12" disabled={left === 0} onClick={() => addIt(false)}>{t('addToBasket')}</button>
            <button className="h-12 w-12 grid place-items-center border border-line rounded-[var(--r)]" onClick={() => toggleWish(p.id)} aria-pressed={wish} aria-label={t('wishlist')}><Heart size={18} fill={wish ? 'currentColor' : 'none'} className={wish ? 'text-accent' : ''} /></button>
          </div>
          <button className="btn btn-accent w-full mt-2 !min-h-12" disabled={left === 0} onClick={() => addIt(true)}>{t('buyNow')}</button>

          <ul className="mt-6 grid gap-2.5 text-sm">
            <li className="flex gap-3"><Truck size={18} className="shrink-0 text-gold" />Delivery in 2–4 days · free over Rs 5,000</li>
            <li className="flex gap-3"><RotateCcw size={18} className="shrink-0 text-gold" />{t('returns')}</li>
            <li className="flex gap-3"><ShieldCheck size={18} className="shrink-0 text-gold" />{t('cod2')}</li>
          </ul>
          <div className="mt-6 pt-6 border-t border-line">
            <h3 className="font-semibold mb-2">{t('details')}</h3>
            <p className="text-[15px] leading-relaxed text-muted">{loc(p.desc, lang)}</p>
            <button onClick={share} className="mt-3 text-sm inline-flex items-center gap-1.5 min-h-10 hover:underline"><Share2 size={15} />Copy link</button>
          </div>
        </div>
      </div>
      <div id="qv-reviews" className="px-5 sm:px-8 py-8 border-t border-line">
        <h3 className="font-display text-2xl mb-5">{t('reviews')}</h3>
        <Reviews productId={p.id} />
      </div>
      {related.length > 0 && (
        <div className="px-5 sm:px-8 pb-10">
          <h3 className="font-display text-2xl mb-5">You may also like</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((x) => <ProductCard key={x.id} p={x} name={C.name(x)} cat={C.catName(C.catOf(x))} rating={C.rating(x.id)} look={variant} />)}
          </div>
        </div>
      )}
    </Modal>
  )
}
