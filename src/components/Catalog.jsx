import { useMemo, useState, useEffect } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import ProductCard from './ProductCard'
import { Drawer } from './ui'
import { useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT, loc } from '../lib/i18n'

export default function Catalog() {
  const t = useT()
  const money = useMoney()
  const arg = useRoute((s) => s.arg)
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const C = useCatalog()
  const [sort, setSort] = useState('featured')
  const [sizes, setSizes] = useState([])
  const [max, setMax] = useState(0)
  const [only3d, setOnly3d] = useState(false)
  const [n, setN] = useState(12)
  const [filters, setFilters] = useState(false)
  useEffect(() => { setSizes([]); setMax(0); setN(12) }, [arg])

  const cat = C.cats.find((c) => c.id === arg)
  const group = C.groups.find((g) => g.id === (cat?.group || arg))
  const base = useMemo(() => {
    if (arg === 'sale') return C.products.filter((p) => p.compareAt)
    if (arg === 'new') return C.byTag('new')
    if (!arg) return C.products
    return C.inCat(arg)
  }, [arg, C])
  const top = Math.max(...base.map((p) => p.price), 1000)
  const allSizes = [...new Set(base.flatMap((p) => p.sizes))]
  const list = useMemo(() => {
    let l = base.filter((p) => (!max || p.price <= max) && (!sizes.length || p.sizes.some((s) => sizes.includes(s) && (p.stock?.[s] ?? 1) > 0)) && (!only3d || p.model))
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    if (sort === 'rating') l = [...l].sort((a, b) => C.rating(b.id).avg - C.rating(a.id).avg)
    if (sort === 'new') l = [...l].sort((a, b) => b.createdAt - a.createdAt)
    return l
  }, [base, max, sizes, sort, only3d, C])
  const title = arg === 'sale' ? t('sale') : arg === 'new' ? t('newArrivals') : cat ? C.catName(cat) : group ? loc(group.name, ui.lang) : t('shop')
  const siblings = group ? C.cats.filter((c) => c.group === group.id) : C.cats

  const filterUI = (
    <div className="grid gap-6">
      <div>
        <div className="label">{t('size')}</div>
        <div className="flex flex-wrap gap-2">{allSizes.map((s) => <button key={s} className="chip" aria-pressed={sizes.includes(s)} onClick={() => setSizes(sizes.includes(s) ? sizes.filter((x) => x !== s) : [...sizes, s])}>{s}</button>)}</div>
      </div>
      <label className="block">
        <div className="label">Max price: <span className="price text-ink">{max ? money(max) : 'Any'}</span></div>
        <input type="range" min={1000} max={top} step={500} value={max || top} onChange={(e) => setMax(+e.target.value >= top ? 0 : +e.target.value)} className="w-full accent-[var(--accent)] h-8" />
      </label>
      <label className="flex items-center gap-3 min-h-11"><input type="checkbox" checked={only3d} onChange={(e) => setOnly3d(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />Only original 3D models</label>
      {(sizes.length > 0 || max || only3d) && <button className="text-sm underline text-start" onClick={() => { setSizes([]); setMax(0); setOnly3d(false) }}>Clear filters</button>}
    </div>
  )

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <button className="text-sm text-muted hover:underline" onClick={() => go('shop')}>{t('shop')}</button>
          {group && cat && <> <span className="text-muted">/</span> <button className="text-sm text-muted hover:underline" onClick={() => go('shop', group.id)}>{loc(group.name, ui.lang)}</button></>}
          <h1 className="font-display text-4xl sm:text-6xl leading-none mt-2">{title}</h1>
        </div>
        <div className="text-sm text-muted">{list.length} {t('results')}</div>
      </div>
      <div className="flex gap-2 mt-6 overflow-x-auto no-scrollbar pb-1">
        {group && <button className="chip" aria-pressed={arg === group.id} onClick={() => go('shop', group.id)}>{t('all')}</button>}
        {siblings.map((c) => <button key={c.id} className="chip" aria-pressed={arg === c.id} onClick={() => go('shop', c.id)}>{C.catName(c)}</button>)}
      </div>
      <div className="flex items-center justify-between gap-3 mt-4 py-3 border-y border-line sticky top-16 z-20 bg-bg/90 backdrop-blur">
        <button className="btn btn-ghost !min-h-10 lg:hidden" onClick={() => setFilters(true)}><SlidersHorizontal size={16} />{t('filters')}{(sizes.length || max || only3d) ? ' •' : ''}</button>
        <div className="hidden lg:flex items-center gap-2 text-sm">
          {sizes.map((s) => <button key={s} className="chip !min-h-8" onClick={() => setSizes(sizes.filter((x) => x !== s))}>{s}<X size={12} /></button>)}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="field !w-auto !min-h-10 text-sm" aria-label={t('sortBy')}>
          <option value="featured">{t('featured')}</option><option value="new">{t('newArrivals')}</option><option value="low">{t('priceLow')}</option><option value="high">{t('priceHigh')}</option><option value="rating">{t('rating')}</option>
        </select>
      </div>
      <div className="grid lg:grid-cols-[240px_1fr] gap-8 mt-6">
        <aside className="hidden lg:block sticky top-36 self-start">{filterUI}</aside>
        <div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {list.slice(0, n).map((p, i) => <ProductCard key={p.id} p={p} name={C.name(p)} cat={C.catName(C.catOf(p))} rating={C.rating(p.id)} look={ui.variant} eager={i < 4} />)}
          </div>
          {!list.length && <p className="text-muted py-16 text-center">Nothing matches these filters.</p>}
          {n < list.length && <div className="text-center mt-10"><button className="btn btn-ghost" onClick={() => setN(n + 12)}>Show more ({list.length - n})</button></div>}
        </div>
      </div>
      <Drawer open={filters} onClose={() => setFilters(false)} side="bottom" title={t('filters')} footer={<button className="btn btn-primary w-full" onClick={() => setFilters(false)}>Show {list.length} {t('results')}</button>}>
        <div className="p-5">{filterUI}</div>
      </Drawer>
    </div>
  )
}

const POL = {
  returns: ['Returns & exchange', ['Return or exchange any unworn item within 7 days of delivery, with tags and original packaging.', 'Start a return from your account, by email, or by sending “return” with your order ID to our WhatsApp assistant. We collect from your address.', 'Refunds go back by bank transfer within 5 working days of the item reaching us. Sale items can be exchanged for size.']],
  privacy: ['Privacy policy', ['We collect only what we need to deliver your order: name, contact details, address and order history.', 'Payments are handled by our payment partners; we never store full card numbers.', 'We don’t sell your data. You can ask us to delete your account at any time by emailing info@zabafashions.com.', 'Try-on photos are processed on your device and are not uploaded.']],
  terms: ['Terms & conditions', ['Prices are in Pakistani rupees; other currencies are shown as estimates and you are charged in PKR.', 'Orders are confirmed by phone or WhatsApp before dispatch. We may cancel orders that cannot be confirmed.', 'Colours may vary slightly between screens and the actual product.']],
}
export function Policy() {
  const arg = useRoute((s) => s.arg)
  const [title, paras] = POL[arg] || POL.returns
  return (
    <div className="max-w-2xl mx-auto px-5 py-16">
      <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
      <div className="mt-8 grid gap-4 text-[17px] leading-relaxed">{paras.map((p) => <p key={p}>{p}</p>)}</div>
    </div>
  )
}
