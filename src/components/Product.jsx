import { useEffect, useMemo, useRef, useState } from 'react'
import { Heart, Minus, Plus, Truck, RotateCcw, ShieldCheck, Ruler, ChevronDown, ChevronLeft, ChevronRight, Share2, Check, MapPin, X } from 'lucide-react'
import { Drawer, Modal, ProductImage, Stars, parseKey, imgSrc } from './ui'
import Reviews from './Reviews'
import ProductCard, { flyToBasket } from './ProductCard'
import { useAuth, useCart, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'
import { useT, loc } from '../lib/i18n'

/* ---------------- Gallery: swipe on phones, thumbnails + hover zoom on desktop, fullscreen viewer ---------------- */
export function Gallery({ images, alt, compact = false }) {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(null)
  const [full, setFull] = useState(false)
  const track = useRef(null)
  useEffect(() => { setI(0); track.current?.scrollTo({ left: 0 }) }, [images])
  const goTo = (n) => {
    const k = (n + images.length) % images.length
    setI(k)
    const el = track.current?.children[k]
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' })
  }
  const onScroll = () => {
    const el = track.current; if (!el) return
    const k = Math.round(Math.abs(el.scrollLeft) / el.clientWidth)
    if (k !== i) setI(k)
  }
  const onMove = (e) => {
    if (e.pointerType !== 'mouse' || compact) return
    const r = e.currentTarget.getBoundingClientRect()
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }
  const label = (k, n) => (parseKey(k).detail ? 'Detail' : ['Front', 'Side', 'Back', 'Styled'][n] || `View ${n + 1}`)
  return (
    <div className={`grid gap-3 ${compact ? '' : 'md:grid-cols-[76px_1fr]'}`}>
      {!compact && images.length > 1 && (
        <div className="hidden md:flex flex-col gap-2 order-first">
          {images.map((k, n) => (
            <button key={k + n} onClick={() => goTo(n)} aria-label={label(k, n)} aria-current={n === i}
              className={`relative aspect-[3/4] overflow-hidden rounded-[calc(var(--r)*.5)] border-2 transition ${n === i ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100'}`}>
              <ProductImage k={k} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="relative">
        <div ref={track} onScroll={onScroll} className="snap-x-row rounded-[var(--r)] overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {images.map((k, n) => (
            <div key={k + n} className="relative w-full aspect-[3/4] bg-card cursor-zoom-in" onPointerMove={n === i ? onMove : undefined} onPointerLeave={() => setZoom(null)} onClick={() => !compact && setFull(true)}>
              <ProductImage k={k} alt={`${alt} — ${label(k, n)}`} eager={n === 0} sizes="(max-width:768px) 100vw, 50vw" />
              {zoom && n === i && (
                <div className="absolute inset-0 pointer-events-none hidden md:block bg-no-repeat bg-card"
                  style={{ backgroundImage: `url(${imgSrc(k.replace('#detail', ''), 800)})`, backgroundSize: parseKey(k).photo ? '230%' : '160%', backgroundPosition: `${zoom.x}% ${zoom.y}%` }} />
              )}
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button onClick={() => goTo(i - 1)} className="absolute start-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-bg/85 backdrop-blur grid place-items-center shadow" aria-label="Previous image"><ChevronLeft size={18} className="rtl:rotate-180" /></button>
            <button onClick={() => goTo(i + 1)} className="absolute end-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-bg/85 backdrop-blur grid place-items-center shadow" aria-label="Next image"><ChevronRight size={18} className="rtl:rotate-180" /></button>
            <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
              {images.map((_, n) => <button key={n} onClick={() => goTo(n)} aria-label={`Image ${n + 1}`} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-6 bg-white' : 'w-1.5 bg-white/60'} shadow`} />)}
            </div>
            <div className="absolute top-3 end-3 text-[11px] px-2 py-1 rounded-full bg-black/45 text-white">{label(images[i], i)} · {i + 1}/{images.length}</div>
          </>
        )}
      </div>
      {full && (
        <div className="fixed inset-0 z-[90] bg-black/95 flex flex-col" role="dialog" aria-label="Image viewer" onClick={() => setFull(false)}>
          <div className="flex justify-end p-3"><button className="h-11 w-11 grid place-items-center rounded-full text-white hover:bg-white/10" aria-label="Close"><X size={22} /></button></div>
          <div className="flex-1 relative" onClick={(e) => e.stopPropagation()}>
            <div className="absolute inset-0 mx-auto max-w-[min(100%,calc((100vh-140px)*.75))]"><ProductImage k={images[i]} alt={alt} /></div>
            <button onClick={() => goTo(i - 1)} className="absolute start-3 top-1/2 h-12 w-12 rounded-full bg-white/10 text-white grid place-items-center" aria-label="Previous"><ChevronLeft className="rtl:rotate-180" /></button>
            <button onClick={() => goTo(i + 1)} className="absolute end-3 top-1/2 h-12 w-12 rounded-full bg-white/10 text-white grid place-items-center" aria-label="Next"><ChevronRight className="rtl:rotate-180" /></button>
          </div>
          <div className="flex justify-center gap-2 p-4" onClick={(e) => e.stopPropagation()}>
            {images.map((k, n) => <button key={n} onClick={() => setI(n)} className={`relative h-16 w-12 overflow-hidden rounded border-2 ${n === i ? 'border-white' : 'border-transparent opacity-60'}`}><ProductImage k={k} alt="" /></button>)}
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------------- Size guide ---------------- */
const GUIDES = {
  shoes: { head: ['EU', 'UK', 'US', 'Foot length (cm)'], rows: [['36', '3', '5.5', '23.0'], ['37', '4', '6.5', '23.7'], ['38', '5', '7.5', '24.4'], ['39', '6', '8.5', '25.0'], ['40', '7', '9.5', '25.7'], ['41', '8', '10.5', '26.4']] },
  women: { head: ['Size', 'Bust (in)', 'Waist (in)', 'Hips (in)'], rows: [['XS', '31–32', '24–25', '34–35'], ['S', '33–34', '26–27', '36–37'], ['M', '35–36', '28–29', '38–39'], ['L', '37–39', '30–32', '40–42'], ['XL', '40–42', '33–35', '43–45']] },
  men: { head: ['Size', 'Chest (in)', 'Waist (in)', 'Length (in)'], rows: [['S', '36–38', '28–30', '27'], ['M', '39–41', '31–33', '28'], ['L', '42–44', '34–36', '29'], ['XL', '45–47', '37–39', '30'], ['XXL', '48–50', '40–42', '31']] },
}
export function SizeGuide({ open, onClose, group }) {
  const [tab, setTab] = useState(group === 'shoes' ? 'shoes' : group === 'men' ? 'men' : 'women')
  useEffect(() => { setTab(group === 'shoes' ? 'shoes' : group === 'men' ? 'men' : 'women') }, [group])
  const g = GUIDES[tab]
  return (
    <Drawer open={open} onClose={onClose} title="Size guide" width="max-w-lg">
      <div className="p-5">
        <div className="flex gap-2">{Object.keys(GUIDES).map((k) => <button key={k} className="chip capitalize" aria-pressed={tab === k} onClick={() => setTab(k)}>{k}</button>)}</div>
        <table className="w-full text-sm mt-5 border-collapse">
          <thead><tr>{g.head.map((h) => <th key={h} className="text-start p-2.5 border-b border-line text-muted font-medium">{h}</th>)}</tr></thead>
          <tbody>{g.rows.map((r) => <tr key={r[0]} className="odd:bg-card/50">{r.map((c, i) => <td key={i} className={`p-2.5 border-b border-line ${i ? 'tabular-nums' : 'font-semibold'}`}>{c}</td>)}</tr>)}</tbody>
        </table>
        <div className="mt-6 grid gap-3 text-sm text-muted">
          <p><b className="text-ink">How to measure.</b> {tab === 'shoes' ? 'Stand on paper, mark heel and longest toe, and measure the distance. Between sizes? Go half a size up.' : 'Measure around the fullest part of the bust/chest, the natural waist and the widest part of the hips, keeping the tape level.'}</p>
          <p>Still unsure? Message us on WhatsApp and we’ll help you pick the right size.</p>
        </div>
      </div>
    </Drawer>
  )
}

function Accordion({ title, children, open: o = false }) {
  const [open, setOpen] = useState(o)
  return (
    <div className="border-b border-line">
      <button className="w-full flex items-center justify-between py-4 text-start font-medium" onClick={() => setOpen(!open)} aria-expanded={open}>
        {title}<ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] pb-4' : 'grid-rows-[0fr]'}`}><div className="overflow-hidden text-[15px] text-muted leading-relaxed">{children}</div></div>
    </div>
  )
}

const ETA = { Karachi: 1, Lahore: 2, Islamabad: 2, Rawalpindi: 2, Faisalabad: 3, Multan: 3, Peshawar: 3, Quetta: 4, Hyderabad: 2 }
function eta(city) {
  const d = new Date(); let n = ETA[city] || 4
  while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) n-- }
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })
}

/* ---------------- Buy box (shared by page + quick view) ---------------- */
function BuyBox({ p, compact, onDone }) {
  const t = useT()
  const money = useMoney()
  const C = useCatalog()
  const lang = useUI((s) => s.lang)
  const add = useCart((s) => s.add)
  const go = useRoute((s) => s.go)
  const wish = useAuth((s) => s.wish.includes(p.id))
  const toggleWish = useAuth((s) => s.toggleWish)
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : null)
  const [qty, setQty] = useState(1)
  const [guide, setGuide] = useState(false)
  const [city, setCity] = useState('Karachi')
  const [shake, setShake] = useState(false)
  const [added, setAdded] = useState(false)
  const cat = C.catOf(p)
  const r = C.rating(p.id)
  const left = size ? p.stock?.[size] ?? 9 : C.stockOf(p)
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0
  const sameCat = C.products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 5)

  const addIt = (buy) => {
    if (!size) { setShake(true); setTimeout(() => setShake(false), 500); useUI.getState().toast(`Please select a ${t('size').toLowerCase()}`, 'err'); return }
    add(p.id, size, qty)
    flyToBasket(document.querySelector('[data-main-img] img'))
    setAdded(true); setTimeout(() => setAdded(false), 1800)
    if (buy) { onDone?.(); go('checkout') }
  }
  return (
    <div>
      <div className="flex items-center gap-2 text-xs text-muted">
        <button className="link-u" onClick={() => { onDone?.(); go('shop', cat?.group) }}>{C.groups.find((g) => g.id === cat?.group)?.name.en}</button>/
        <button className="link-u" onClick={() => { onDone?.(); go('shop', cat?.id) }}>{C.catName(cat)}</button>
      </div>
      <h1 className={`font-display leading-[1.05] mt-2 text-balance ${compact ? 'text-3xl' : 'text-3xl sm:text-[42px]'}`}>{C.name(p)}</h1>
      <div className="flex items-center gap-3 mt-3 flex-wrap">
        <span className="price text-2xl font-semibold">{money(p.price)}</span>
        {p.compareAt && <><span className="price text-muted line-through">{money(p.compareAt)}</span><span className="text-xs font-bold px-2 py-1 bg-accent text-accent-ink rounded-full">Save {off}%</span></>}
        <button className="ms-auto flex items-center gap-1.5 text-sm text-muted" onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}><Stars value={r.avg} size={14} />{r.count}</button>
      </div>
      <p className="text-xs text-muted mt-1">or 3 interest-free payments of <span className="price">{money(Math.round(p.price / 3))}</span></p>

      <div className="mt-6">
        <div className="text-sm"><span className="text-muted">{t('colour')}:</span> <b>{p.colors?.[0]?.name}</b></div>
        <div className="flex gap-2 mt-2">
          <span className="h-9 w-9 rounded-full ring-2 ring-ink ring-offset-2 ring-offset-bg" style={{ background: p.colors?.[0]?.hex }} />
          {sameCat.slice(0, 4).map((x) => <button key={x.id} title={`${C.name(x)} — ${x.colors?.[0]?.name}`} onClick={() => { onDone?.(); go('product', x.id) }} className="h-9 w-9 rounded-full border border-line hover:scale-110 transition" style={{ background: x.colors?.[0]?.hex }} aria-label={C.name(x)} />)}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <span className="text-sm"><span className="text-muted">{t('size')}:</span> <b>{size || '—'}</b></span>
          {p.sizes.length > 1 && <button className="text-sm inline-flex items-center gap-1.5 link-u" onClick={() => setGuide(true)}><Ruler size={15} />Size guide</button>}
        </div>
        <div className={`flex flex-wrap gap-2 mt-2 ${shake ? 'animate-[shake_.4s]' : ''}`}>
          <style>{'@keyframes shake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}'}</style>
          {p.sizes.map((s) => {
            const stock = p.stock?.[s] ?? 1
            return (
              <button key={s} disabled={!stock} aria-pressed={size === s} onClick={() => setSize(s)}
                className={`relative min-w-[52px] h-12 px-3 rounded-[calc(var(--r)*.5+2px)] border text-sm font-medium transition ${size === s ? 'bg-ink text-bg border-ink' : 'border-line hover:border-ink'} disabled:text-muted disabled:cursor-not-allowed disabled:bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),var(--line),transparent_calc(50%+1px))]`}>
                {s}{stock > 0 && stock < 3 && <span className="absolute -top-1.5 -end-1.5 h-3 w-3 rounded-full bg-accent" title="Only a few left" />}
              </button>
            )
          })}
        </div>
        <div className={`text-sm mt-2 flex items-center gap-2 ${left === 0 ? 'text-red-600' : left < 4 ? 'text-accent' : 'text-emerald-600 dark:text-emerald-400'}`}>
          <span className={`h-2 w-2 rounded-full ${left === 0 ? 'bg-red-600' : left < 4 ? 'bg-accent animate-pulse' : 'bg-emerald-500'}`} />
          {left === 0 ? t('outStock') : left < 4 ? `Hurry — only ${left} left` : 'In stock, ready to ship'}
        </div>
      </div>

      <div className="flex gap-2 mt-6">
        <div className="flex items-center border border-line rounded-[var(--r)] h-13">
          <button className="h-12 w-11 grid place-items-center" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Minus size={16} /></button>
          <span className="w-6 text-center tabular-nums">{qty}</span>
          <button className="h-12 w-11 grid place-items-center" onClick={() => setQty(Math.min(9, qty + 1))} aria-label="Increase"><Plus size={16} /></button>
        </div>
        <button className="btn btn-primary flex-1 !min-h-12 relative overflow-hidden" disabled={left === 0} onClick={() => addIt(false)}>
          {added ? <><Check size={18} />Added to bag</> : t('addToBasket')}
        </button>
        <button className="h-12 w-12 grid place-items-center border border-line rounded-[var(--r)] hover:border-ink" onClick={() => toggleWish(p.id)} aria-pressed={wish} aria-label={t('wishlist')}>
          <Heart size={18} fill={wish ? 'currentColor' : 'none'} className={wish ? 'text-accent' : ''} />
        </button>
      </div>
      <button className="btn btn-accent w-full mt-2 !min-h-12" disabled={left === 0} onClick={() => addIt(true)}>{t('buyNow')}</button>

      <div className="mt-6 rounded-[calc(var(--r)+6px)] bg-card p-4 grid gap-3 text-sm">
        <div className="flex items-start gap-3"><Truck size={18} className="shrink-0 mt-0.5 text-accent" />
          <div>Order today, arrives by <b>{eta(city)}</b> in{' '}
            <label className="inline-flex items-center gap-1"><MapPin size={13} /><select value={city} onChange={(e) => setCity(e.target.value)} className="bg-transparent underline cursor-pointer">{Object.keys(ETA).map((c) => <option key={c}>{c}</option>)}</select></label>
            <div className="text-muted text-xs mt-0.5">Free delivery over Rs 5,000 · Cash on delivery</div></div></div>
        <div className="flex items-center gap-3"><RotateCcw size={18} className="shrink-0 text-accent" />7-day easy returns & exchanges</div>
        <div className="flex items-center gap-3"><ShieldCheck size={18} className="shrink-0 text-accent" />100% original · secure checkout</div>
      </div>

      {!compact && (
        <div className="mt-4">
          <Accordion title={t('details')} open><p>{loc(p.desc, lang)}</p><ul className="list-disc ps-5 mt-2"><li>SKU: {p.sku}</li><li>Colour: {p.colors?.[0]?.name}</li></ul></Accordion>
          <Accordion title="Fabric & care"><p>{p.fabric}.</p><p className="mt-1">Machine wash cold, inside out. Do not tumble dry. Iron on low.</p></Accordion>
          <Accordion title="Delivery & returns"><p>Karachi next day; other cities 2–4 working days. Free delivery on orders over Rs 5,000, otherwise Rs 250. Returns and exchanges within 7 days, unworn with tags.</p></Accordion>
        </div>
      )}
      <SizeGuide open={guide} onClose={() => setGuide(false)} group={cat?.group} />
    </div>
  )
}

/* ---------------- Full product page ---------------- */
export function ProductPage() {
  const id = useRoute((s) => s.arg)
  const go = useRoute((s) => s.go)
  const variant = useUI((s) => s.variant)
  const C = useCatalog()
  const seen = useAuth((s) => s.seen)
  const recent = useAuth((s) => s.recent)
  const p = C.all.find((x) => x.id === id)
  useEffect(() => { if (p) seen(p.id) }, [p?.id])
  const look = useMemo(() => {
    if (!p) return []
    const g = C.groupOf(p)
    const want = g === 'women' ? ['heels', 'eyewear', 'beanies'] : g === 'men' ? ['sneakers', 'watches', 'beanies'] : ['dresses', 'tops', 'eyewear']
    return want.map((c) => C.products.find((x) => x.category === c && x.id !== p.id)).filter(Boolean)
  }, [p, C])
  const similar = p ? C.products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 8) : []
  const recentP = recent.filter((x) => x !== id).map((x) => C.all.find((y) => y.id === x)).filter(Boolean).slice(0, 6)
  const share = async () => {
    const url = `${location.href.split('#')[0]}#product-${p.id}`
    try { await navigator.clipboard.writeText(url); useUI.getState().toast('Link copied') } catch { useUI.getState().toast(url) }
  }
  if (!p) return <div className="max-w-lg mx-auto px-5 py-24 text-center"><h1 className="font-display text-3xl">Product not found</h1><button className="btn btn-primary mt-6" onClick={() => go('shop')}>Continue shopping</button></div>
  const rail = (title, list) => list.length > 0 && (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
      <h2 className="font-display text-2xl sm:text-3xl mb-6">{title}</h2>
      <div className="snap-x-row gap-4">{list.map((x) => <ProductCard key={x.id} p={x} name={C.name(x)} cat={C.catName(C.catOf(x))} rating={C.rating(x.id)} look={variant} className="w-[44vw] sm:w-[30vw] lg:w-[calc(25%-12px)]" />)}</div>
    </section>
  )
  return (
    <div>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-4 sm:pt-8 grid lg:grid-cols-[1.25fr_1fr] gap-8 lg:gap-14 items-start">
        <div data-main-img className="lg:sticky lg:top-24"><Gallery images={p.images} alt={C.name(p)} /></div>
        <div>
          <BuyBox p={p} />
          <button onClick={share} className="mt-4 text-sm inline-flex items-center gap-1.5 text-muted hover:text-ink"><Share2 size={15} />Share this product</button>
        </div>
      </div>
      {look.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14">
          <div className="rounded-[calc(var(--r)+10px)] bg-card p-5 sm:p-8 grid md:grid-cols-[1fr_2fr] gap-6 items-center">
            <div><div className="text-xs uppercase tracking-[.2em] text-accent">Complete the look</div><h2 className="font-display text-3xl mt-2">Style it with</h2><p className="text-muted mt-2">Hand-picked by our stylists to go with the {C.name(p)}.</p></div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">{look.map((x) => <ProductCard key={x.id} p={x} name={C.name(x)} rating={C.rating(x.id)} look={variant} />)}</div>
          </div>
        </section>
      )}
      <section id="reviews" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 scroll-mt-24">
        <h2 className="font-display text-2xl sm:text-3xl mb-6">Customer reviews</h2>
        <Reviews productId={p.id} />
      </section>
      {rail('You may also like', similar)}
      {rail('Recently viewed', recentP)}
    </div>
  )
}

/* ---------------- Quick view (from product cards) ---------------- */
export default function QuickView() {
  const id = useUI((s) => s.quick)
  const set = useUI((s) => s.set)
  const go = useRoute((s) => s.go)
  const C = useCatalog()
  const p = C.all.find((x) => x.id === id)
  if (!p) return null
  const close = () => set({ quick: null })
  return (
    <Modal open onClose={close} label={C.name(p)} className="max-w-5xl">
      <div className="grid md:grid-cols-2 gap-6 p-4 sm:p-6">
        <div data-main-img><Gallery images={p.images} alt={C.name(p)} compact /></div>
        <div className="md:max-h-[80vh] md:overflow-y-auto md:pe-2">
          <BuyBox p={p} compact onDone={close} />
          <button className="btn btn-ghost w-full mt-3" onClick={() => { close(); go('product', p.id) }}>View full details</button>
        </div>
      </div>
    </Modal>
  )
}
