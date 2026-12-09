import { useMemo, useState, useEffect } from 'react'
import { SlidersHorizontal, X, Grid2x2, Grid3x3 } from 'lucide-react'
import ProductCard from './ProductCard'
import { Drawer, ProductImage } from './ui'
import { useRoute, useUI } from '../lib/store'
import { useCatalog, search } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT, loc } from '../lib/i18n'
import { variantsOf } from '../lib/variants'

// Group shade names into shopper-friendly colour families for filtering.
const FAMILIES = [['Print', /floral|stripe|daisy|bloom|leopard|polka|rainbow|pastel|multi/i], ['Black', /black|noir|onyx|charcoal|jet|street|^midnight$/i], ['White', /white|ivory|cream|ecru|cloud|snow|oat/i], ['Blue', /blue|navy|wash|ink|indigo|ocean|cobalt|faded/i], ['Pink', /pink|ros|blush|peach|coral|rose|magenta/i], ['Orange', /orange|tangerine|sunset|cognac/i], ['Yellow', /yellow|butter|lemon|sunflower|marigold|gold/i], ['Green', /green|sage|jade|mint|forest|seafoam|teal/i], ['Red', /red|plum|burgundy/i], ['Grey', /grey|gray|stone|smoke|ash|silver|gunmetal|sand/i]]
const SWATCH = { Black: '#151515', White: '#f4f1ea', Blue: '#5b7fae', Pink: '#eba5a5', Orange: '#f08a48', Yellow: '#f2d05a', Green: '#6bb08f', Red: '#c23b32', Grey: '#9a9a96', Print: 'conic-gradient(#f2a46b,#e88f8f,#9fd3c2,#f5e48f,#f2a46b)' }
export const family = (name) => FAMILIES.find(([, re]) => re.test(name))?.[0] || name

export default function Catalog() {
  const t = useT()
  const money = useMoney()
  const arg = useRoute((s) => s.arg)
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const C = useCatalog()
  const [sort, setSort] = useState('featured')
  const [sizes, setSizes] = useState([])
  const [colors, setColors] = useState([])
  const [max, setMax] = useState(0)
  const [n, setN] = useState(12)
  const [dense, setDense] = useState(false)
  const [filters, setFilters] = useState(false)
  useEffect(() => { setSizes([]); setColors([]); setMax(0); setN(12) }, [arg])

  const cat = C.cats.find((c) => c.id === arg)
  const group = C.groups.find((g) => g.id === (cat?.group || arg))
  const base = useMemo(() => {
    if (arg === 'sale') return C.products.filter((p) => p.compareAt)
    if (arg === 'new') return C.byTag('new')
    if (arg === 'search') return search(C.products, ui.query || '', C.name, (p) => C.catName(C.catOf(p)))
    if (!arg) return C.products
    return C.inCat(arg)
  }, [arg, C, ui.query])
  const top = Math.max(...base.map((p) => p.price), 1000)
  const allSizes = [...new Set(base.flatMap((p) => p.sizes))]
  // Colour families come from every variant of every product in view.
  const allColors = useMemo(() => {
    const m = new Map()
    base.forEach((p) => variantsOf(p).forEach((v) => { const k = family(v.name); if (!m.has(k)) m.set(k, { name: k, hex: SWATCH[k] || v.hex, n: 0 }); m.get(k).n++ }))
    return [...m.values()].sort((a, b) => b.n - a.n)
  }, [base])
  // the variant that matches the active colour + size filters (shown on the card)
  const match = (p) => variantsOf(p).find((v) => (!colors.length || colors.includes(family(v.name))) && (!sizes.length || sizes.some((s) => (v.stock?.[s] ?? 0) > 0)))
  const list = useMemo(() => {
    let l = base.filter((p) => (!max || p.price <= max) && ((!colors.length && !sizes.length) || match(p)))
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    if (sort === 'rating') l = [...l].sort((a, b) => C.rating(b.id).avg - C.rating(a.id).avg)
    if (sort === 'new') l = [...l].sort((a, b) => b.createdAt - a.createdAt)
    return l
  }, [base, max, sizes, colors, sort, C])
  const hasCF = colors.length > 0
  const title = arg === 'sale' ? t('sale') : arg === 'new' ? t('newArrivals') : arg === 'search' ? `“${ui.query}”` : cat ? C.catName(cat) : group ? loc(group.name, ui.lang) : 'Shop all'
  const banner = cat?.cover || group?.cover || (arg === 'sale' ? 'm:d14-1' : arg === 'new' ? 'm:wj03-1' : 'm:d06-1')
  const siblings = group ? C.cats.filter((c) => c.group === group.id) : C.cats
  const active = sizes.length + colors.length + (max ? 1 : 0)
  const toggle = (arr, setArr, v) => setArr(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  const filterUI = (
    <div className="grid gap-7">
      <div>
        <div className="text-sm font-semibold mb-3">{t('size')}</div>
        <div className="flex flex-wrap gap-2">{allSizes.map((s) => <button key={s} className="chip" aria-pressed={sizes.includes(s)} onClick={() => toggle(sizes, setSizes, s)}>{s}</button>)}</div>
      </div>
      <div>
        <div className="text-sm font-semibold mb-3">{t('colour')}</div>
        <div className="flex flex-wrap gap-2">{allColors.map((c) => (
          <button key={c.name} onClick={() => toggle(colors, setColors, c.name)} aria-pressed={colors.includes(c.name)} title={c.name}
            className={`flex items-center gap-2 h-9 ps-1.5 pe-3 rounded-full border text-[13px] ${colors.includes(c.name) ? 'border-ink bg-card' : 'border-line'}`}>
            <span className="h-6 w-6 rounded-full border border-black/15" style={{ background: c.hex }} />{c.name}<span className="text-muted text-[11px]">{c.n}</span>
          </button>
        ))}</div>
      </div>
      <label className="block">
        <div className="text-sm font-semibold mb-1">Price up to <span className="price text-accent">{max ? money(max) : 'any'}</span></div>
        <input type="range" min={1000} max={top} step={250} value={max || top} onChange={(e) => setMax(+e.target.value >= top ? 0 : +e.target.value)} className="w-full accent-[var(--accent)] h-8" />
      </label>
      {active > 0 && <button className="text-sm underline text-start" onClick={() => { setSizes([]); setColors([]); setMax(0) }}>Clear all filters</button>}
    </div>
  )

  return (
    <div>
      <section className="relative h-[34vh] min-h-[240px] max-h-[380px] overflow-hidden">
        <ProductImage k={banner} alt="" eager className="[&_img]:kenburns [&_img]:object-[50%_30%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="relative h-full max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col justify-end pb-7 text-white">
          <div className="text-sm text-white/75 flex gap-1.5">
            <button className="link-u" onClick={() => go('home')}>Home</button>/<button className="link-u" onClick={() => go('shop')}>{t('shop')}</button>
            {group && cat && <>/<button className="link-u" onClick={() => go('shop', group.id)}>{loc(group.name, ui.lang)}</button></>}
          </div>
          <h1 className="font-display text-4xl sm:text-6xl leading-none mt-2 rise">{title}</h1>
          <div className="text-sm text-white/75 mt-2">{list.length} {t('results')}</div>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex gap-2 py-4 overflow-x-auto no-scrollbar">
          {group && <button className="chip" aria-pressed={arg === group.id} onClick={() => go('shop', group.id)}>All {group.name.en}</button>}
          {siblings.map((c) => <button key={c.id} className="chip" aria-pressed={arg === c.id} onClick={() => go('shop', c.id)}>{C.catName(c)}</button>)}
        </div>
        <div className="flex items-center justify-between gap-3 py-3 border-y border-line sticky top-[68px] z-20 bg-bg/95 backdrop-blur">
          <button className="btn btn-ghost !min-h-10 text-sm" onClick={() => setFilters(true)}><SlidersHorizontal size={16} />{t('filters')}{active ? ` (${active})` : ''}</button>
          <div className="hidden md:flex items-center gap-2 flex-1 overflow-x-auto no-scrollbar">
            {[...sizes.map((s) => ['size', s]), ...colors.map((c) => ['col', c])].map(([k, v]) => <button key={k + v} className="chip !min-h-8 text-[13px]" onClick={() => (k === 'size' ? toggle(sizes, setSizes, v) : toggle(colors, setColors, v))}>{v}<X size={12} /></button>)}
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex border border-line rounded-full p-0.5">
              <button className={`h-8 w-8 grid place-items-center rounded-full ${!dense ? 'bg-ink text-bg' : ''}`} onClick={() => setDense(false)} aria-label="Large grid"><Grid2x2 size={15} /></button>
              <button className={`h-8 w-8 grid place-items-center rounded-full ${dense ? 'bg-ink text-bg' : ''}`} onClick={() => setDense(true)} aria-label="Compact grid"><Grid3x3 size={15} /></button>
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="field !w-auto !min-h-10 text-sm" aria-label={t('sortBy')}>
              <option value="featured">{t('featured')}</option><option value="new">{t('newArrivals')}</option><option value="low">{t('priceLow')}</option><option value="high">{t('priceHigh')}</option><option value="rating">{t('rating')}</option>
            </select>
          </div>
        </div>
        <div className={`grid grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-10 mt-8 ${dense ? 'md:grid-cols-4 xl:grid-cols-5' : 'md:grid-cols-3 xl:grid-cols-4'}`}>
          {list.slice(0, n).map((p, i) => <ProductCard key={p.id} p={p} name={C.name(p)} cat={C.catName(C.catOf(p))} rating={C.rating(p.id)} look={ui.variant} eager={i < 4} variant={hasCF ? match(p)?.id : undefined} />)}
        </div>
        {!list.length && <div className="text-center py-20"><p className="font-display text-2xl">Nothing matches these filters</p><button className="btn btn-ghost mt-4" onClick={() => { setSizes([]); setColors([]); setMax(0) }}>Clear filters</button></div>}
        {n < list.length && (
          <div className="text-center mt-12">
            <div className="text-sm text-muted mb-3">Showing {n} of {list.length}</div>
            <div className="h-1 w-48 mx-auto rounded-full bg-card overflow-hidden mb-5"><div className="h-full bg-ink" style={{ width: `${(n / list.length) * 100}%` }} /></div>
            <button className="btn btn-primary" onClick={() => setN(n + 12)}>Load more</button>
          </div>
        )}
      </div>
      <Drawer open={filters} onClose={() => setFilters(false)} side="left" title={t('filters')} width="max-w-sm" footer={<button className="btn btn-primary w-full" onClick={() => setFilters(false)}>Show {list.length} {t('results')}</button>}>
        <div className="p-5">{filterUI}</div>
      </Drawer>
    </div>
  )
}
