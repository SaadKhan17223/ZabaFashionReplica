import { useEffect, useState } from 'react'
import { ArrowUpRight, Sparkles, Plus, Box, ScanLine, Zap } from 'lucide-react'
import ProductCard, { flyToBasket } from '../../components/ProductCard'
import { PImg, Reveal } from '../../components/ui'
import { Hero3D, Rail, byImg } from '../shared'
import { useCart, useRoute, useUI } from '../../lib/store'
import { useCatalog } from '../../lib/catalog'
import { useMoney } from '../../lib/money'
import { useT } from '../../lib/i18n'

function Countdown() {
  const target = (() => { const d = new Date(); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); d.setHours(20, 0, 0, 0); return d })()
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i) }, [])
  const s = Math.max(0, Math.floor((target - now) / 1000))
  const parts = [[Math.floor(s / 86400), 'd'], [Math.floor(s / 3600) % 24, 'h'], [Math.floor(s / 60) % 60, 'm'], [s % 60, 's']]
  return <div className="flex gap-2">{parts.map(([v, l]) => <div key={l} className="w-16 sm:w-20 py-3 rounded-2xl bg-white/10 text-center"><div className="text-3xl sm:text-4xl font-black tabular-nums" style={{ fontStretch: '75%' }}>{String(v).padStart(2, '0')}</div><div className="text-[11px] opacity-60 uppercase">{l}</div></div>)}</div>
}

export default function Home() {
  const t = useT()
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const money = useMoney()
  const add = useCart((s) => s.add)
  const C = useCatalog()
  const stage = ['r-shoe', 'r-watch', 'r-sunglasses', 'shoes-2'].map((k) => byImg(C, k)).filter(Boolean)
  const [i, setI] = useState(0)
  const cur = stage[i]
  const [size, setSize] = useState(null)
  useEffect(() => setSize(null), [i])
  const counts = Object.fromEntries(C.cats.map((c) => [c.id, C.inCat(c.id).length]))
  const quickAdd = () => {
    const s = size || cur.sizes.find((x) => (cur.stock?.[x] ?? 1) > 0)
    if (cur.sizes.length > 1 && !size) { ui.toast('Pick a size first', 'err'); return }
    add(cur.id, s); flyToBasket(document.querySelector('#stage-img img'))
  }

  return (
    <div>
      {/* HERO STAGE */}
      <section className="relative overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
          <h1 className="font-black uppercase leading-[.82] tracking-[-.03em] text-[clamp(64px,15vw,230px)] select-none" style={{ fontStretch: '125%' }}>
            <span className="block">Made to</span>
            <span className="block text-accent">be seen<span className="text-ink">.</span></span>
          </h1>
        </div>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 grid lg:grid-cols-[1fr_1.5fr_1fr] gap-6 items-center -mt-6 sm:-mt-16 lg:-mt-28 relative">
          <div className="order-2 lg:order-1 lg:pt-40">
            <p className="text-[17px] text-muted max-w-xs">Every piece on a 3D stage. Spin it, try it on with AI, add it without leaving the page.</p>
            <div className="flex gap-2 mt-6">
              <button className="btn btn-primary !rounded-full" onClick={() => go('shop')}>{t('shop')} <ArrowUpRight size={17} /></button>
              <button className="btn btn-ghost !rounded-full" onClick={() => ui.open('search')}>⌘K {t('search')}</button>
            </div>
          </div>
          <div className="order-1 lg:order-2 relative aspect-square">
            <div className="absolute inset-x-[10%] bottom-[8%] h-[18%] rounded-[50%] bg-gradient-to-b from-line to-transparent" />
            <div id="stage-img" className="absolute inset-0"><Hero3D key={cur?.id} product={cur} className="absolute inset-0" interactive camZ={3.4} /></div>
            <div className="absolute top-3 start-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-ink text-bg inline-flex items-center gap-1"><Box size={12} />{cur?.model ? 'Original 3D' : '3D from photos'}</div>
          </div>
          <div className="order-3 lg:pt-40">
            {cur && (
              <div className="rounded-[22px] border border-line p-5 bg-bg/80 backdrop-blur">
                <div className="text-xs text-muted">{C.catName(C.catOf(cur))}</div>
                <div className="text-2xl font-extrabold leading-tight mt-1" style={{ fontStretch: '90%' }}>{C.name(cur)}</div>
                <div className="price text-lg mt-1">{money(cur.price)} {cur.compareAt && <span className="text-muted line-through text-sm ms-1">{money(cur.compareAt)}</span>}</div>
                {cur.sizes.length > 1 && <div className="flex flex-wrap gap-1.5 mt-4">{cur.sizes.map((s) => <button key={s} className="chip !min-h-9 !px-3" aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>)}</div>}
                <div className="flex gap-2 mt-4">
                  <button className="btn btn-accent flex-1 !rounded-full" onClick={quickAdd}><Plus size={16} />{t('addToBasket')}</button>
                  <button className="btn btn-ghost !rounded-full !px-3" onClick={() => ui.set({ tryOn: cur.id })} aria-label={t('tryOn')}><Sparkles size={17} /></button>
                </div>
              </div>
            )}
            <div className="flex gap-2 mt-4" role="tablist" aria-label="Featured products">
              {stage.map((p, k) => (
                <button key={p.id} role="tab" aria-selected={k === i} onClick={() => setI(k)} className={`h-16 w-16 rounded-2xl p-1.5 border transition ${k === i ? 'border-ink bg-card' : 'border-line opacity-60 hover:opacity-100'}`}>
                  <PImg k={p.images[0]} alt={C.name(p)} className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE OF CATEGORIES */}
      <div className="border-y border-line mt-12 overflow-hidden py-4">
        <div className="marquee whitespace-nowrap">
          {[...C.cats, ...C.cats].map((c, k) => (
            <button key={k} onClick={() => go('shop', c.id)} className="inline-flex items-center gap-4 px-6 text-[clamp(28px,4vw,56px)] font-black uppercase hover:text-accent" style={{ fontStretch: '115%' }}>
              {C.catName(c)}<span className="text-accent">✦</span>
            </button>
          ))}
        </div>
      </div>

      {/* BENTO CATEGORIES */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[170px] sm:auto-rows-[220px] gap-3">
          {C.cats.slice(0, 8).map((c, k) => {
            const big = k === 0 || k === 5
            return (
              <button key={c.id} onClick={() => go('shop', c.id)} className={`group relative rounded-[22px] bg-card overflow-hidden text-start p-4 ${big ? 'row-span-2' : ''} ${k === 5 ? 'md:col-span-2' : ''}`}>
                <PImg k={c.cover} alt="" className={`absolute object-contain product-shadow transition-transform duration-500 group-hover:scale-110 ${big ? 'inset-[14%] h-[72%] w-[72%]' : 'end-2 bottom-2 h-[78%] w-[60%]'}`} />
                <div className="relative">
                  <div className="text-lg sm:text-xl font-extrabold leading-tight" style={{ fontStretch: '90%' }}>{C.catName(c)}</div>
                  <div className="text-xs text-muted">{counts[c.id]} styles</div>
                </div>
                <span className="absolute bottom-3 start-3 h-9 w-9 rounded-full bg-bg grid place-items-center group-hover:bg-accent group-hover:text-accent-ink transition"><ArrowUpRight size={16} /></span>
              </button>
            )
          })}
        </div>
      </section>

      <Rail items={C.byTag('trending')} look="runway" title={<h2 className="text-4xl sm:text-5xl font-black uppercase" style={{ fontStretch: '110%' }}>{t('trending')}</h2>} />

      {/* DROP COUNTDOWN */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-[28px] bg-ink text-bg p-6 sm:p-12 grid md:grid-cols-[1.2fr_1fr] gap-8 items-center overflow-hidden relative">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase text-accent"><Zap size={14} />Next drop</div>
            <h2 className="text-4xl sm:text-6xl font-black uppercase leading-[.9] mt-3" style={{ fontStretch: '115%' }}>The Night<br />Collection</h2>
            <p className="opacity-70 mt-4 max-w-md">Heels, ankle boots and evening dresses. Members get first access on WhatsApp.</p>
            <div className="mt-6"><Countdown /></div>
            <button className="btn btn-accent !rounded-full mt-6" onClick={() => ui.open('auth', { authMode: 'signup' })}>Get early access</button>
          </div>
          <div className="relative h-72 sm:h-96">
            {['shoes-43', 'dress-46', 'shoes-21'].map((k, n) => (
              <PImg key={k} k={k} alt="" className="absolute object-contain product-shadow" style={{ insetInlineStart: `${[0, 30, 58][n]}%`, top: `${[20, 0, 30][n]}%`, width: `${[44, 46, 40][n]}%`, height: `${[70, 100, 60][n]}%` }} />
            ))}
          </div>
        </div>
      </section>

      {/* TRY-ON */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-3 gap-3">
        {[[ScanLine, 'Body-aware', 'The AI finds your wrist, feet, face and shoulders in a photo or live camera.'], [Box, 'Rotate your look', 'Your try-on becomes 3D: drag to see the side and back.'], [Sparkles, 'Private by design', 'Runs in your browser. Your photo never leaves your phone.']].map(([I, h, p]) => (
          <Reveal key={h} className="rounded-[22px] border border-line p-6">
            <I size={26} className="text-accent" />
            <div className="text-2xl font-extrabold mt-4" style={{ fontStretch: '90%' }}>{h}</div>
            <p className="text-muted mt-2">{p}</p>
          </Reveal>
        ))}
        <button onClick={() => ui.set({ tryOn: byImg(C, 'r-sunglasses')?.id })} className="md:col-span-3 btn btn-primary !rounded-full !min-h-14 text-base"><Sparkles size={18} />Try the Horizon Shades on now</button>
      </section>

      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-4xl sm:text-5xl font-black uppercase" style={{ fontStretch: '110%' }}>{t('newIn')}</h2>
          <button className="btn btn-ghost !rounded-full" onClick={() => go('shop', 'new')}>{t('seeAll')} <ArrowUpRight size={16} /></button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {C.byTag('new').slice(0, 8).map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} rating={C.rating(p.id)} look="runway" />)}
        </div>
      </section>
    </div>
  )
}
