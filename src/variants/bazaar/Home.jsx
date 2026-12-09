import { useMemo, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Copy, Check, Truck, MessageCircle, Flame, Star, Banknote, RotateCcw } from 'lucide-react'
import ProductCard from '../../components/ProductCard'
import { ProductImage, Stars } from '../../components/ui'
import { useSlides, useCountdown, pad, byImg, Reveal, RevealImg } from '../shared'
import { useDB, useRoute, useUI } from '../../lib/store'
import { useCatalog } from '../../lib/catalog'
import { useMoney } from '../../lib/money'

const SLIDES = [
  { imgs: ['m:d09-1', 'm:d16-1', 'm:d06-1'], bg: '#c2502e', kicker: 'Summer Edit', title: 'Sun-kissed dresses', sub: 'Breezy midis and maxis — up to 30% off this week.', cta: ['Shop dresses', 'dresses'] },
  { imgs: ['m:wj07-1', 'm:wj03-2', 'm:wj01-1'], bg: '#233a5e', kicker: 'Denim Days', title: 'Find your fit', sub: 'Wide-leg, boyfriend, barrel and shorts from Rs 3,290.', cta: ['Shop denim', 'denim-w'] },
  { imgs: ['m:mt01-1', 'm:mt06-2', 'm:mj03-1'], bg: '#2f5b46', kicker: 'For him', title: 'Everyday essentials', sub: 'Heavyweight tees and easy denim built to last.', cta: ['Shop men', 'men'] },
]

export default function Home() {
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const money = useMoney()
  const C = useCatalog()
  const reviews = useDB((s) => s.reviews)
  const S = useSlides(SLIDES.length, 6000)
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState('new')
  const midnight = useMemo(() => { const d = new Date(); d.setHours(23, 59, 59, 0); return d }, [])
  const cd = useCountdown(midnight)
  const sale = C.products.filter((p) => p.compareAt).slice(0, 10)
  const tabs = { new: ['New arrivals', C.byTag('new')], best: ['Best sellers', C.byTag('trending')], under: ['Under Rs 3,000', C.products.filter((p) => p.price < 3000)] }
  const top = reviews.filter((r) => r.rating === 5 && r.body.length > 50).slice(0, 6)
  const copy = async () => { try { await navigator.clipboard.writeText('ZABA20') } catch { /* preview */ } setCopied(true); ui.toast('Code ZABA20 copied — 20% off at checkout'); setTimeout(() => setCopied(false), 2000) }

  return (
    <div>
      {/* HERO CAROUSEL + PROMO CARDS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-5 grid lg:grid-cols-[1fr_330px] gap-4">
        <div className="relative rounded-[28px] overflow-hidden min-h-[520px] sm:min-h-[560px]" {...S.bind}>
          {SLIDES.map((s, k) => (
            <div key={k} className={`absolute inset-0 transition-all duration-700 ${k === S.i ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02] pointer-events-none'}`} style={{ background: s.bg }} aria-hidden={k !== S.i}>
              <div className="absolute inset-0 grid grid-cols-[1fr_1fr] sm:grid-cols-[1.35fr_1fr_1fr]">
                <div className="hidden sm:block" />
                {s.imgs.slice(0, 2).map((im, j) => (
                  <div key={im} className={`relative overflow-hidden ${j === 0 ? 'mt-10 mb-0 rounded-t-[200px] mx-2' : 'mb-10 rounded-b-[200px] mx-2'}`}>
                    <ProductImage k={im} alt="" eager={k === 0} className={k === S.i ? '[&_img]:kenburns' : ''} />
                  </div>
                ))}
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/10 to-transparent sm:from-transparent" />
            </div>
          ))}
          <div key={S.key} className="relative h-full min-h-[520px] sm:min-h-[560px] flex flex-col justify-end sm:justify-center p-7 sm:p-12 text-white max-w-md sm:max-w-[42%]">
            <span className="self-start text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur rounded-full px-3 py-1.5 rise">{SLIDES[S.i].kicker}</span>
            <h1 className="font-display text-[clamp(42px,4.8vw,72px)] leading-[.95] mt-4 rise" style={{ animationDelay: '.08s' }}>{SLIDES[S.i].title}</h1>
            <p className="text-white/85 mt-4 text-[17px] rise" style={{ animationDelay: '.16s' }}>{SLIDES[S.i].sub}</p>
            <button className="self-start mt-7 h-13 min-h-[52px] px-7 rounded-full bg-white text-[#2a1d15] font-semibold inline-flex items-center gap-2 hover:gap-3 transition-all rise" style={{ animationDelay: '.24s' }} onClick={() => go('shop', SLIDES[S.i].cta[1])}>{SLIDES[S.i].cta[0]} <ArrowRight size={18} className="rtl:rotate-180" /></button>
          </div>
          <div className="absolute bottom-5 end-5 flex items-center gap-2">
            <button onClick={() => S.setI(S.i - 1)} className="h-11 w-11 rounded-full bg-white/90 text-[#2a1d15] grid place-items-center" aria-label="Previous slide"><ChevronLeft size={20} className="rtl:rotate-180" /></button>
            <button onClick={() => S.setI(S.i + 1)} className="h-11 w-11 rounded-full bg-white/90 text-[#2a1d15] grid place-items-center" aria-label="Next slide"><ChevronRight size={20} className="rtl:rotate-180" /></button>
          </div>
          <div className="absolute top-5 end-5 flex gap-1.5">{SLIDES.map((_, k) => <button key={k} onClick={() => S.setI(k)} aria-label={`Slide ${k + 1}`} className={`h-2 rounded-full transition-all ${k === S.i ? 'w-7 bg-white' : 'w-2 bg-white/50'}`} />)}</div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <button onClick={copy} className="relative rounded-[28px] bg-[#f2c14e] text-[#2a1d15] p-6 text-start overflow-hidden hover-lift">
            <div className="text-sm font-semibold">Welcome offer</div>
            <div className="font-display text-6xl leading-none mt-2">20%<span className="text-2xl"> off</span></div>
            <div className="text-sm mt-1 opacity-80">on your first order</div>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-dashed border-[#2a1d15]/50 px-4 h-11 font-bold tracking-widest">ZABA20 {copied ? <Check size={16} /> : <Copy size={15} />}</div>
            <div className="absolute -end-8 -bottom-8 h-32 w-32 rounded-full border-[16px] border-[#2a1d15]/10" />
          </button>
          <button onClick={() => go('shop', 'shoes')} className="group relative rounded-[28px] overflow-hidden min-h-[240px] text-start bg-card">
            <ProductImage k="shoes-11" alt="" className="[&_img]:group-hover:scale-110 [&_img]:group-hover:-rotate-6" />
            <div className="absolute top-0 inset-x-0 p-6"><div className="text-xs font-bold uppercase tracking-wider text-accent">Zaba signature</div><div className="font-display text-3xl leading-tight mt-1">The shoe edit</div></div>
            <span className="absolute bottom-5 start-6 inline-flex items-center gap-2 text-sm font-semibold">Shop heels & flats <ArrowRight size={16} className="rtl:rotate-180 group-hover:translate-x-1 transition" /></span>
          </button>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 mt-4">
        <div className="rounded-[20px] bg-card grid grid-cols-2 md:grid-cols-4 gap-4 p-4 text-sm">
          {[[Truck, 'Free delivery over Rs 5,000'], [Banknote, 'Cash on delivery'], [RotateCcw, '7-day easy returns'], [Star, '4.8 from 300+ reviews']].map(([I, l]) => <div key={l} className="flex items-center gap-2.5"><I size={18} className="text-accent shrink-0" />{l}</div>)}
        </div>
      </section>

      {/* STORY CIRCLES */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-12">
        <h2 className="font-display text-3xl sm:text-4xl mb-6">Shop by category</h2>
        <div className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar pb-2">
          {C.cats.map((c) => (
            <button key={c.id} onClick={() => go('shop', c.id)} className="group shrink-0 w-[84px] sm:w-28 text-center">
              <div className="aspect-square rounded-full p-[3px] bg-[conic-gradient(from_200deg,#c2502e,#f2c14e,#233a5e,#c2502e)]">
                <div className="h-full w-full rounded-full bg-bg p-[3px]"><div className="relative h-full w-full rounded-full overflow-hidden bg-card"><ProductImage k={c.cover} alt="" className="[&_img]:group-hover:scale-110" /></div></div>
              </div>
              <div className="text-[13px] sm:text-sm mt-2 leading-tight font-medium">{C.catName(c)}</div>
            </button>
          ))}
        </div>
      </section>

      {/* FLASH SALE */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-14">
        <div className="rounded-[28px] bg-[#2a1d15] text-[#f7ecdf] p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3"><span className="h-12 w-12 rounded-full bg-accent grid place-items-center"><Flame size={22} /></span><div><h2 className="font-display text-3xl sm:text-4xl">Flash sale</h2><div className="text-sm opacity-70">Prices drop back at midnight</div></div></div>
            <div className="flex items-center gap-2">{[[cd.h, 'hrs'], [cd.m, 'min'], [cd.s, 'sec']].map(([v, l], k) => (
              <span key={l} className="flex items-center gap-2"><span className="w-16 py-2 rounded-xl bg-white/10 text-center"><span className="block text-2xl font-bold tabular-nums">{pad(v)}</span><span className="block text-[10px] uppercase opacity-60">{l}</span></span>{k < 2 && <span className="text-xl opacity-50">:</span>}</span>
            ))}</div>
          </div>
          <div className="snap-x-row gap-3">
            {sale.map((p, k) => {
              const sold = 40 + ((k * 17) % 50)
              const off = Math.round((1 - p.price / p.compareAt) * 100)
              return (
                <button key={p.id} onClick={() => go('product', p.id)} className="w-[44vw] sm:w-[220px] text-start group">
                  <div className="relative aspect-[3/4] rounded-[18px] overflow-hidden bg-card"><ProductImage k={p.images[0]} alt="" className="[&_img]:group-hover:scale-105" /><span className="absolute top-2 start-2 text-xs font-bold bg-accent text-white rounded-full px-2 py-1">−{off}%</span></div>
                  <div className="text-sm mt-2 line-clamp-1">{C.name(p)}</div>
                  <div className="flex items-baseline gap-2"><span className="price font-bold text-[#f2c14e]">{money(p.price)}</span><span className="price text-xs line-through opacity-50">{money(p.compareAt)}</span></div>
                  <div className="h-1.5 rounded-full bg-white/15 mt-2 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-[#f2c14e] to-accent" style={{ width: `${sold}%` }} /></div>
                  <div className="text-[11px] opacity-60 mt-1">{sold}% claimed</div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* TABBED PRODUCTS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="flex gap-1 p-1 rounded-full bg-card" role="tablist">
            {Object.entries(tabs).map(([id, [l]]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`h-11 px-5 rounded-full text-sm font-semibold transition ${tab === id ? 'bg-ink text-bg shadow' : 'text-muted hover:text-ink'}`}>{l}</button>)}
          </div>
          <button className="text-sm font-semibold inline-flex items-center gap-1.5 link-u" onClick={() => go('shop', tab === 'new' ? 'new' : '')}>View all <ArrowRight size={15} className="rtl:rotate-180" /></button>
        </div>
        <style>{'@keyframes fadein{from{opacity:0;transform:translateY(12px)}}'}</style>
        <div key={tab} className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-9 animate-[fadein_.45s_ease]">
          {tabs[tab][1].slice(0, 8).map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} rating={C.rating(p.id)} look="bazaar" />)}
        </div>
      </section>

      {/* CURATED EDITS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-4">
        {[['m:d14-1', 'Beach days', 'Slip dresses, sandals & shades', 'dresses'], ['m:wj11-1', 'Denim edit', 'Seven fits, endless outfits', 'denim-w'], ['m:c08-1', 'Knit & cosy', 'Beanies for cooler evenings', 'beanies']].map(([img, h, sub, to], k) => (
          <Reveal key={h} delay={k * 90}>
            <button onClick={() => go('shop', to)} className="group relative w-full aspect-[4/5] rounded-[28px] overflow-hidden text-start">
              <RevealImg delay={k * 120} className="absolute inset-0"><ProductImage k={img} alt="" className="[&_img]:duration-700 [&_img]:group-hover:scale-105" /></RevealImg>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white"><div className="font-display text-3xl">{h}</div><div className="text-white/80 text-sm mt-1">{sub}</div>
                <span className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white text-[#2a1d15] text-sm font-semibold group-hover:gap-3 transition-all">Explore <ArrowRight size={15} className="rtl:rotate-180" /></span></div>
            </button>
          </Reveal>
        ))}
      </section>

      {/* UGC MASONRY */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-8"><div className="text-sm font-semibold text-accent">#WearingZaba</div><h2 className="font-display text-3xl sm:text-5xl mt-2">Styled by you</h2><p className="text-muted mt-2">Tag @zaba.fashions to be featured. Tap any photo to shop it.</p></div>
        <div className="columns-2 md:columns-4 gap-3 [&>*]:mb-3">
          {['wt10-1', 'd17-1', 'mj01-1', 'wt09-1', 'c10-1', 'd01-1', 'mt05-1', 'wj04-1'].map((k, n) => {
            const p = byImg(C, k)
            return (
              <button key={k} onClick={() => p && go('product', p.id)} className={`group relative block w-full overflow-hidden rounded-[20px] ${n % 3 === 0 ? 'aspect-[3/4]' : n % 3 === 1 ? 'aspect-[4/5]' : 'aspect-square'}`}>
                <ProductImage k={`m:${k}`} alt={p ? C.name(p) : ''} className="[&_img]:group-hover:scale-105" />
                {p && <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition grid place-items-center text-white text-center p-4"><div><div className="text-sm font-semibold">{C.name(p)}</div><div className="price text-sm mt-1">{money(p.price)}</div><div className="mt-3 inline-flex h-9 px-4 rounded-full bg-white text-black text-xs font-semibold items-center">Shop this look</div></div></div>}
              </button>
            )
          })}
        </div>
      </section>

      {/* REVIEWS */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center gap-3 mb-6"><h2 className="font-display text-3xl sm:text-4xl">What customers say</h2><span className="flex items-center gap-1 text-sm font-semibold"><Star size={16} className="text-[#f2c14e]" fill="currentColor" />4.8</span></div>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 snap-x-row gap-4">
        {top.map((r) => {
          const p = C.products.find((x) => x.id === r.productId)
          return (
            <figure key={r.id} className="w-[80vw] sm:w-[360px] rounded-[24px] bg-card p-6 flex flex-col">
              <Stars value={r.rating} size={15} />
              <blockquote className="mt-3 text-[16px] leading-relaxed flex-1">“{r.body}”</blockquote>
              <figcaption className="flex items-center gap-3 mt-5 pt-4 border-t border-line">
                <span className="h-10 w-10 rounded-full bg-accent text-accent-ink grid place-items-center font-bold">{r.author[0]}</span>
                <span className="text-sm min-w-0"><b>{r.author}</b> <span className="text-emerald-600 text-xs">✓ Verified</span><br /><span className="text-muted line-clamp-1">{p && C.name(p)}</span></span>
              </figcaption>
            </figure>
          )
        })}
      </div>

      {/* WHATSAPP BAND */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-16">
        <div className="rounded-[28px] bg-[#0d3b2e] text-[#e9f7ef] p-7 sm:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center relative overflow-hidden">
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl">Order help on WhatsApp, any time.</h2>
            <p className="opacity-75 mt-2 max-w-xl">Send your order ID to track it, or ask about sizes and delivery — replies in English and Urdu.</p>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <button className="btn !rounded-full bg-[#25d366] text-[#0d3b2e] !px-6" onClick={() => ui.open('chat')}><MessageCircle size={17} />Chat now</button>
            <button className="btn !rounded-full border border-white/25 !px-6" onClick={() => go('track')}><Truck size={17} />Track order</button>
          </div>
        </div>
      </section>
    </div>
  )
}
