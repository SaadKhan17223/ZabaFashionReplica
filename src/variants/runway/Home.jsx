import { useMemo, useState } from 'react'
import { ArrowUpRight, Zap, Search } from 'lucide-react'
import ProductCard from '../../components/ProductCard'
import { ProductImage } from '../../components/ui'
import { Rail, byImg, useCountdown, pad, Reveal, RevealImg } from '../shared'
import { useRoute, useUI } from '../../lib/store'
import { useCatalog } from '../../lib/catalog'
import { useMoney } from '../../lib/money'

const RUNWAY = ['d09-1', 'mt06-1', 'wj03-1', 'd04-1', 'wt06-1', 'mj06-1', 'd14-1', 'c05-1', 'wt01-1', 'mt08-1', 'wj10-1', 'd06-1']
const VIBES = [
  { id: 'beach', label: 'Beach day', cats: ['dresses', 'sandals', 'eyewear', 'denim-w'] },
  { id: 'city', label: 'City weekend', cats: ['tops', 'tees-m', 'denim-m', 'sneakers'] },
  { id: 'night', label: 'Night out', cats: ['heels', 'dresses', 'watches', 'boots'] },
  { id: 'cosy', label: 'Cosy season', cats: ['beanies', 'boots', 'flats', 'denim-w'] },
]

export default function Home() {
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const money = useMoney()
  const C = useCatalog()
  const [vibe, setVibe] = useState('beach')
  const vibeList = useMemo(() => {
    const v = VIBES.find((x) => x.id === vibe)
    return v.cats.flatMap((c) => C.products.filter((p) => p.category === c).slice(0, 2)).slice(0, 8)
  }, [vibe, C])
  const drop = useMemo(() => { const d = new Date(); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); d.setHours(20, 0, 0, 0); return d }, [])
  const cd = useCountdown(drop)

  return (
    <div>
      {/* HERO: kinetic type + live runway */}
      <section className="relative overflow-hidden pt-8 sm:pt-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 grid lg:grid-cols-[1fr_auto] gap-6 items-end">
          <h1 className="font-black uppercase leading-[.82] tracking-[-.035em] text-[clamp(60px,13.5vw,210px)]" style={{ fontStretch: '125%' }}>
            <span className="block rise">Made to</span>
            <span className="block text-accent rise" style={{ animationDelay: '.1s' }}>be seen<span className="text-ink">.</span></span>
          </h1>
          <div className="lg:max-w-xs pb-3 rise" style={{ animationDelay: '.2s' }}>
            <p className="text-[17px] text-muted">The Summer ’26 collection — dresses, denim, tees and shoes, delivered across Pakistan.</p>
            <div className="flex gap-2 mt-5">
              <button className="btn btn-primary !rounded-full !px-6" onClick={() => go('shop', 'new')}>Shop new in <ArrowUpRight size={17} /></button>
              <button className="btn btn-ghost !rounded-full" onClick={() => ui.open('search')}><Search size={16} />Search</button>
            </div>
          </div>
        </div>
        <div className="mt-8 sm:mt-10 overflow-hidden">
          <div className="scroll-strip gap-3 sm:gap-4 ps-4">
            {[...RUNWAY, ...RUNWAY].map((k, n) => {
              const p = byImg(C, k)
              return (
                <button key={n} onClick={() => p && go('product', p.id)} className="group relative w-[46vw] sm:w-[260px] lg:w-[300px] aspect-[3/4] rounded-[18px] overflow-hidden text-start" tabIndex={n >= RUNWAY.length ? -1 : 0}>
                  <ProductImage k={`m:${k}`} alt={p ? C.name(p) : ''} eager={n < 4} className="[&_img]:group-hover:scale-105" />
                  {p && (
                    <div className="absolute inset-x-2 bottom-2 rounded-[12px] bg-white/90 dark:bg-black/70 backdrop-blur px-3 py-2 flex items-center justify-between gap-2 sm:translate-y-3 sm:opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition">
                      <span className="text-[13px] font-semibold line-clamp-1">{C.name(p)}</span><span className="price text-[13px] font-bold text-accent">{money(p.price)}</span>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* CATEGORY MARQUEE */}
      <div className="border-y border-line mt-12 overflow-hidden py-4">
        <div className="marquee whitespace-nowrap">
          {[...C.cats, ...C.cats].map((c, k) => (
            <button key={k} onClick={() => go('shop', c.id)} className="inline-flex items-center gap-5 px-5 text-[clamp(28px,4vw,56px)] font-black uppercase hover:text-accent transition-colors" style={{ fontStretch: '115%' }}>
              {C.catName(c)}<span className="text-accent">✦</span>
            </button>
          ))}
        </div>
      </div>

      {/* BENTO CATEGORIES */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-end justify-between mb-6"><h2 className="text-4xl sm:text-5xl font-black uppercase" style={{ fontStretch: '110%' }}>Shop the edit</h2>
          <button className="btn btn-ghost !rounded-full" onClick={() => go('shop')}>All products <ArrowUpRight size={16} /></button></div>
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[200px] sm:auto-rows-[250px] gap-3">
          {[['dresses', 'm:d09-1', 'row-span-2'], ['denim-w', 'm:wj07-1', ''], ['tees-m', 'm:mt01-1', ''], ['heels', 'shoes-6', ''], ['beanies', 'm:c07-1', 'row-span-2'], ['tops', 'm:wt12-1', 'col-span-2 md:col-span-1'], ['denim-m', 'm:mj06-1', 'md:col-span-2'], ['sneakers', 'm:g-shoe-midnight-1', '']].map(([id, img, span]) => {
            const c = C.cats.find((x) => x.id === id)
            return (
              <button key={id} onClick={() => go('shop', id)} className={`group relative rounded-[22px] overflow-hidden text-start bg-card ${span}`}>
                <ProductImage k={img} alt="" className="[&_img]:duration-700 [&_img]:group-hover:scale-[1.07]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between text-white">
                  <div><div className="text-lg sm:text-2xl font-extrabold leading-tight" style={{ fontStretch: '95%' }}>{C.catName(c)}</div><div className="text-xs text-white/80">{C.inCat(id).length} styles</div></div>
                  <span className="h-10 w-10 rounded-full bg-white text-black grid place-items-center group-hover:bg-accent group-hover:text-white transition"><ArrowUpRight size={17} /></span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <Rail items={C.byTag('trending')} look="runway" title={<h2 className="text-4xl sm:text-5xl font-black uppercase" style={{ fontStretch: '110%' }}>Trending now</h2>} />

      {/* SHOP BY VIBE */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <h2 className="text-4xl sm:text-5xl font-black uppercase" style={{ fontStretch: '110%' }}>Shop by vibe</h2>
          <div className="flex gap-2 overflow-x-auto no-scrollbar" role="tablist">
            {VIBES.map((v) => <button key={v.id} role="tab" aria-selected={vibe === v.id} onClick={() => setVibe(v.id)} className={`h-11 px-5 rounded-full text-sm font-semibold whitespace-nowrap transition ${vibe === v.id ? 'bg-accent text-accent-ink' : 'bg-card hover:bg-line'}`}>{v.label}</button>)}
          </div>
        </div>
        <style>{'@keyframes fadein{from{opacity:0;transform:translateY(12px)}}'}</style>
        <div key={vibe} className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 animate-[fadein_.45s_ease]">
          {vibeList.map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} rating={C.rating(p.id)} look="runway" />)}
        </div>
      </section>

      {/* DROP COUNTDOWN */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-[28px] bg-[#0b0b0c] text-white overflow-hidden grid md:grid-cols-[1.1fr_1fr]">
          <div className="p-7 sm:p-12 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase text-accent"><Zap size={14} />Next drop · Friday 8pm</div>
            <h2 className="text-4xl sm:text-6xl font-black uppercase leading-[.9] mt-3" style={{ fontStretch: '115%' }}>The Night<br />Collection</h2>
            <p className="text-white/65 mt-4 max-w-md">Evening dresses, ankle boots and statement heels. Members get first access.</p>
            <div className="flex gap-2 mt-7">{[[cd.d, 'days'], [cd.h, 'hrs'], [cd.m, 'min'], [cd.s, 'sec']].map(([v, l]) => (
              <div key={l} className="w-[68px] sm:w-20 py-3 rounded-2xl bg-white/10 text-center"><div className="text-3xl sm:text-4xl font-black tabular-nums" style={{ fontStretch: '75%' }}>{pad(v)}</div><div className="text-[11px] text-white/55 uppercase">{l}</div></div>
            ))}</div>
            <button className="btn btn-accent !rounded-full mt-7 self-start !px-7" onClick={() => ui.open('auth', { authMode: 'signup' })}>Get early access</button>
          </div>
          <div className="grid grid-cols-2 gap-1 min-h-[360px]">
            <div className="relative"><ProductImage k="m:d02-1" alt="" /></div>
            <div className="grid grid-rows-2 gap-1"><div className="relative"><ProductImage k="m:d13-1" alt="" /></div><div className="relative bg-[#1a1a1c]"><ProductImage k="shoes-43" alt="" className="!bg-[#1a1a1c]" /></div></div>
          </div>
        </div>
      </section>

      {/* SPLIT FEATURE */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-2 gap-3">
        {[['m:mt08-2', 'Men', 'Heavyweight tees from Rs 1,990', 'men'], ['m:wj11-2', 'Denim', 'Seven fits. One perfect pair.', 'denim-w']].map(([img, h, sub, to]) => (
          <Reveal key={h}>
            <button onClick={() => go('shop', to)} className="group relative w-full aspect-[4/5] sm:aspect-[5/6] rounded-[24px] overflow-hidden text-start">
              <RevealImg className="absolute inset-0"><ProductImage k={img} alt="" className="[&_img]:duration-700 [&_img]:group-hover:scale-105" /></RevealImg>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-9 text-white">
                <div className="text-5xl sm:text-7xl font-black uppercase leading-none" style={{ fontStretch: '120%' }}>{h}</div>
                <div className="flex items-center justify-between mt-3"><span className="text-white/80">{sub}</span><span className="h-12 w-12 rounded-full bg-accent grid place-items-center group-hover:scale-110 transition"><ArrowUpRight size={20} /></span></div>
              </div>
            </button>
          </Reveal>
        ))}
      </section>

      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-4xl sm:text-5xl font-black uppercase" style={{ fontStretch: '110%' }}>New in</h2>
          <button className="btn btn-ghost !rounded-full" onClick={() => go('shop', 'new')}>See all <ArrowUpRight size={16} /></button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {C.byTag('new').slice(0, 8).map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} rating={C.rating(p.id)} look="runway" />)}
        </div>
      </section>
    </div>
  )
}
