import { useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, ArrowLeft } from 'lucide-react'
import ProductCard from '../../components/ProductCard'
import { ProductImage, Stars } from '../../components/ui'
import { Rail, useSlides, Hotspots, useAddLook, byImg, Reveal, RevealImg, useParallax } from '../shared'
import { useDB, useRoute } from '../../lib/store'
import { useCatalog } from '../../lib/catalog'
import { useMoney } from '../../lib/money'

const SLIDES = [
  { imgs: ['m:d04-1', 'm:d10-1'], eyebrow: 'The Summer Edit · 2026', title: ['Golden hour,', 'all day.'], sub: 'Fluid dresses and easy linens cut for long, warm days.', cta: ['Shop dresses', 'dresses'], label: 'Women' },
  { imgs: ['m:wj03-1', 'm:wj10-2'], eyebrow: 'The Denim Studio', title: ['Wide legs.', 'Bold moves.'], sub: 'New-season denim in washed black, ink and vintage blue.', cta: ['Shop denim', 'denim-w'], label: 'Denim' },
  { imgs: ['m:mt06-1', 'm:mj06-1'], eyebrow: 'Men’s Essentials', title: ['Built to be', 'worn daily.'], sub: 'Heavyweight tees and tapered denim that get better with wear.', cta: ['Shop men', 'men'], label: 'Men' },
]

export default function Home() {
  const go = useRoute((s) => s.go)
  const money = useMoney()
  const C = useCatalog()
  const reviews = useDB((s) => s.reviews)
  const addLook = useAddLook()
  const S = useSlides(SLIDES.length)
  const [tab, setTab] = useState('all')
  const fresh = useMemo(() => C.byTag('new').filter((p) => tab === 'all' || C.groupOf(p) === tab).slice(0, 8), [C, tab])
  const look = { tee: byImg(C, 'wt04-1'), shorts: byImg(C, 'wj01-1'), slides: byImg(C, 'shoes-47'), shades: byImg(C, 'g-sun-1') }
  const lookList = Object.values(look).filter(Boolean)
  const lookTotal = lookList.reduce((a, p) => a + p.price, 0)
  const strip = useRef(null)
  const avg = reviews.reduce((a, r) => a + r.rating, 0) / Math.max(1, reviews.length)
  const s = SLIDES[S.i]
  const pxA = useParallax(0.08)
  const pxB = useParallax(-0.1)

  return (
    <div>
      {/* HERO — campaign slideshow */}
      <section className="relative -mt-[72px] h-[100svh] min-h-[600px] max-h-[980px] overflow-hidden bg-black text-white" {...S.bind} aria-roledescription="carousel">
        {SLIDES.map((sl, k) => (
          <div key={k} className={`absolute inset-0 transition-opacity duration-[1200ms] ${k === S.i ? 'opacity-100' : 'opacity-0'}`} aria-hidden={k !== S.i}>
            <div className="absolute inset-0 grid md:grid-cols-2">
              {sl.imgs.map((im, j) => (
                <div key={im} className={`relative overflow-hidden ${j ? 'hidden md:block' : ''}`}>
                  <ProductImage k={im} alt="" eager={k === 0} className={k === S.i ? '[&_img]:kenburns' : ''} />
                </div>
              ))}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/35" />
          </div>
        ))}
        <div className="relative h-full max-w-[1400px] mx-auto px-5 sm:px-8 flex flex-col justify-end pb-28 sm:pb-32">
          <div key={S.key} className="max-w-2xl">
            <div className="text-[11px] sm:text-xs tracking-[.32em] uppercase text-[#e9cf93] rise">{s.eyebrow}</div>
            <h1 className="font-display text-[clamp(52px,9vw,128px)] leading-[.92] mt-4 rise" style={{ animationDelay: '.08s' }}>{s.title[0]}<br /><em className="font-normal">{s.title[1]}</em></h1>
            <p className="text-white/80 text-[17px] mt-5 max-w-md rise" style={{ animationDelay: '.16s' }}>{s.sub}</p>
            <div className="flex flex-wrap gap-3 mt-8 rise" style={{ animationDelay: '.24s' }}>
              <button className="min-h-[52px] px-8 bg-white text-black font-semibold tracking-wide inline-flex items-center gap-2 hover:bg-[#e9cf93] transition" onClick={() => go('shop', s.cta[1])}>{s.cta[0]} <ArrowRight size={18} className="rtl:rotate-180" /></button>
              <button className="min-h-[52px] px-7 border border-white/50 hover:bg-white/10 font-medium transition" onClick={() => go('shop', 'new')}>New arrivals</button>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 inset-x-0">
          <style>{'@keyframes prog{from{width:0}to{width:100%}}'}</style>
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 grid grid-cols-3 gap-3 sm:gap-6 pb-7">
            {SLIDES.map((sl, k) => (
              <button key={k} onClick={() => S.setI(k)} className="text-start group" aria-label={`Slide ${k + 1}: ${sl.label}`} aria-current={k === S.i}>
                <div className="h-[2px] bg-white/25 overflow-hidden"><div key={k === S.i ? S.key : 'x'} className={`h-full bg-white ${k === S.i ? (S.paused ? 'w-full' : 'animate-[prog_6.5s_linear_forwards]') : 'w-0'}`} /></div>
                <div className={`mt-2.5 text-[11px] sm:text-xs tracking-[.2em] uppercase transition ${k === S.i ? 'text-white' : 'text-white/55 group-hover:text-white/85'}`}>0{k + 1} · {sl.label}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="border-b border-line overflow-hidden py-5 bg-bg">
        <div className="marquee whitespace-nowrap font-display italic text-[clamp(26px,3.6vw,46px)]">
          {[0, 1].flatMap((r) => ['Dresses', 'Denim', 'Heels', 'Essential tees', 'Beanies', 'Sunglasses', 'Loafers', 'Sneakers'].map((w) => (
            <span key={`${r}${w}`} className="px-7 inline-flex items-center gap-7">{w}<span className="text-accent not-italic text-xl">✦</span></span>
          )))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-20 pb-6">
        <Reveal className="flex items-end justify-between gap-4 mb-8">
          <div><div className="text-[11px] tracking-[.3em] uppercase text-accent">Discover</div><h2 className="font-display text-4xl sm:text-6xl mt-3">Shop by category</h2></div>
          <button className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold tracking-wide uppercase link-u" onClick={() => go('shop')}>View all <ArrowRight size={15} className="rtl:rotate-180" /></button>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-3 sm:gap-4 md:h-[min(78vw,760px)]">
          {[['women', 'm:d09-1', 'md:row-span-2 md:col-span-2'], ['men', 'm:mt08-1', ''], ['shoes', 'm:g-shoe-midnight-1', ''], ['accessories', 'm:c07-1', 'md:col-span-2']].map(([g, img, span], k) => {
            const grp = C.groups.find((x) => x.id === g)
            return (
              <Reveal key={g} delay={k * 80} className={`${span} ${k === 0 ? 'col-span-2 aspect-[4/5] md:aspect-auto' : 'aspect-[3/4] md:aspect-auto'}`}>
                <button onClick={() => go('shop', g)} className="group relative h-full w-full overflow-hidden text-start bg-card">
                  <ProductImage k={img} alt="" className="[&_img]:duration-[1.2s] [&_img]:group-hover:scale-[1.06]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between text-white">
                    <div><div className="font-display text-3xl sm:text-5xl">{grp?.name.en}</div><div className="text-sm text-white/80 mt-1">{C.inCat(g).length} styles</div></div>
                    <span className="h-12 w-12 rounded-full border border-white/60 grid place-items-center group-hover:bg-white group-hover:text-black transition"><ArrowUpRight size={20} className="rtl:-scale-x-100" /></span>
                  </div>
                </button>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* NEW ARRIVALS with tabs */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-20">
        <div className="text-center">
          <div className="text-[11px] tracking-[.3em] uppercase text-accent">Just landed</div>
          <h2 className="font-display text-4xl sm:text-6xl mt-3">New arrivals</h2>
          <div className="flex justify-center gap-1 mt-7 flex-wrap" role="tablist">
            {[['all', 'All'], ...C.groups.map((g) => [g.id, g.name.en])].map(([id, l]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`h-10 px-5 text-[12px] tracking-[.16em] uppercase border transition ${tab === id ? 'bg-ink text-bg border-ink' : 'border-transparent hover:border-line'}`}>{l}</button>
            ))}
          </div>
        </div>
        <style>{'@keyframes fadein{from{opacity:0;transform:translateY(12px)}}'}</style>
        <div key={tab} className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 mt-10 animate-[fadein_.5s_ease]">
          {fresh.map((p, i) => <ProductCard key={p.id} p={p} name={C.name(p)} cat={C.catName(C.catOf(p))} rating={C.rating(p.id)} look="atelier" eager={i < 4} />)}
        </div>
        <div className="text-center mt-12"><button className="btn btn-ghost !px-10 tracking-[.16em] uppercase text-[12px]" onClick={() => go('shop', 'new')}>Shop all new in</button></div>
      </section>

      {/* SHOP THE LOOK */}
      <section className="bg-bg2">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-20 grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-16 items-center">
          <Hotspots img="m:wt04-1" className="aspect-[4/5] w-full" spots={[[52, 38, look.tee?.id], [46, 74, look.shorts?.id]]} />
          <Reveal>
            <div className="text-[11px] tracking-[.3em] uppercase text-accent">Shop the look</div>
            <h2 className="font-display text-4xl sm:text-6xl mt-3 leading-[1]">Weekend,<br /><em>effortlessly.</em></h2>
            <p className="text-muted mt-5 max-w-md">Tap the dots on the photo to shop each piece — or take the whole look home in one tap.</p>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {lookList.map((p) => (
                <li key={p.id} className="flex items-center gap-4 py-3">
                  <button className="relative h-20 w-16 shrink-0 overflow-hidden bg-card" onClick={() => go('product', p.id)}><ProductImage k={p.images[0]} alt="" /></button>
                  <button className="flex-1 text-start" onClick={() => go('product', p.id)}><div className="font-display text-lg leading-tight">{C.name(p)}</div><div className="text-xs text-muted mt-0.5">{C.catName(C.catOf(p))}</div></button>
                  <span className="price font-semibold">{money(p.price)}</span>
                </li>
              ))}
            </ul>
            <button className="btn btn-primary mt-7 !min-h-13 !px-8" onClick={() => addLook(lookList.map((p) => p.id))}>Add the full look · <span className="price">{money(lookTotal)}</span></button>
          </Reveal>
        </div>
      </section>

      {/* DENIM FEATURE */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-24 grid md:grid-cols-12 gap-6 items-center">
        <Reveal className="md:col-span-5 md:order-2">
          <div className="text-[11px] tracking-[.3em] uppercase text-accent">The Denim Studio</div>
          <h2 className="font-display text-4xl sm:text-6xl mt-3 leading-[1]">Fits that<br />move with you.</h2>
          <p className="text-muted mt-5 max-w-sm">Barrel, wide-leg, boyfriend or skinny — premium cotton denim in seven washes, from Rs 3,290.</p>
          <div className="flex flex-wrap gap-2 mt-7">{['Wide-leg', 'Barrel', 'Boyfriend', 'Shorts'].map((x) => <button key={x} className="chip" onClick={() => go('shop', 'denim-w')}>{x}</button>)}</div>
          <button className="btn btn-primary mt-8 !px-8" onClick={() => go('shop', 'denim-w')}>Explore denim <ArrowRight size={16} className="rtl:rotate-180" /></button>
        </Reveal>
        <div className="md:col-span-7 relative h-[520px] sm:h-[640px]">
          <div ref={pxA} className="absolute start-0 top-0 w-[62%] h-[88%]"><RevealImg className="absolute inset-0 overflow-hidden"><ProductImage k="m:wj10-1" alt="Barrel-leg jeans" /></RevealImg></div>
          <div ref={pxB} className="absolute end-0 bottom-0 w-[46%] h-[66%] border-[10px] border-bg shadow-2xl bg-bg"><RevealImg delay={200} className="absolute inset-0 overflow-hidden"><ProductImage k="m:wj07-2" alt="Boyfriend jeans" /></RevealImg></div>
        </div>
      </section>

      <Rail items={C.byTag('trending')} look="atelier" title={<div><div className="text-[11px] tracking-[.3em] uppercase text-accent">Most loved</div><h2 className="font-display text-4xl sm:text-5xl mt-3">Best sellers</h2></div>} />

      {/* LOOKBOOK STRIP */}
      <section className="py-16 bg-[#121110] text-[#f2eee8] overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-end justify-between mb-8">
          <div><div className="text-[11px] tracking-[.3em] uppercase text-[#e9cf93]">#WearingZaba</div><h2 className="font-display text-4xl sm:text-5xl mt-3">The summer lookbook</h2></div>
          <div className="flex gap-2">
            <button onClick={() => strip.current?.scrollBy({ left: -400, behavior: 'smooth' })} className="h-11 w-11 grid place-items-center rounded-full border border-white/30 hover:bg-white hover:text-black transition" aria-label="Previous"><ArrowLeft size={18} className="rtl:rotate-180" /></button>
            <button onClick={() => strip.current?.scrollBy({ left: 400, behavior: 'smooth' })} className="h-11 w-11 grid place-items-center rounded-full border border-white/30 hover:bg-white hover:text-black transition" aria-label="Next"><ArrowRight size={18} className="rtl:rotate-180" /></button>
          </div>
        </div>
        <div ref={strip} className="snap-x-row gap-3 px-4 sm:px-6">
          {['wt06-1', 'd06-1', 'mt01-1', 'wj11-1', 'd14-1', 'c05-1', 'mj03-1', 'wt12-1', 'd17-1'].map((k) => {
            const p = byImg(C, k)
            return (
              <button key={k} onClick={() => p && go('product', p.id)} className="group relative w-[62vw] sm:w-[300px] aspect-[3/4] overflow-hidden text-start">
                <ProductImage k={`m:${k}`} alt={p ? C.name(p) : ''} className="[&_img]:group-hover:scale-105" />
                {p && <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 to-transparent text-white sm:translate-y-2 sm:opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition"><div className="text-sm">{C.name(p)}</div><div className="price text-sm text-[#e9cf93]">{money(p.price)}</div></div>}
              </button>
            )
          })}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-24">
        <div className="grid lg:grid-cols-[1fr_2.2fr] gap-12 items-start">
          <Reveal>
            <div className="text-[11px] tracking-[.3em] uppercase text-accent">Reviews</div>
            <div className="font-display text-7xl mt-3">{avg.toFixed(1)}</div>
            <Stars value={avg} size={18} />
            <p className="text-muted mt-3">Rated by {reviews.length} customers across Pakistan.</p>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-8">
            {reviews.filter((r) => r.rating === 5 && r.body.length > 60).slice(0, 3).map((r, k) => {
              const p = C.products.find((x) => x.id === r.productId)
              return (
                <Reveal key={r.id} delay={k * 90}>
                  <figure className="border-t-2 border-ink pt-5">
                    <Stars value={5} size={13} />
                    <blockquote className="font-display text-xl leading-snug mt-3">“{r.body}”</blockquote>
                    <figcaption className="flex items-center gap-3 mt-5">
                      {p && <span className="relative h-12 w-10 overflow-hidden bg-card shrink-0"><ProductImage k={p.images[0]} alt="" /></span>}
                      <span className="text-sm"><b>{r.author}</b><br /><span className="text-muted">{p && C.name(p)}</span></span>
                    </figcaption>
                  </figure>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
