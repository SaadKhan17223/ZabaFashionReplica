import { useRef } from 'react'
import { ArrowRight, Sparkles, Box, Plus } from 'lucide-react'
import ProductCard from '../../components/ProductCard'
import { PImg, Reveal, Stars } from '../../components/ui'
import { Hero3D, Rail, useAddLook, byImg, useScrollProgress } from '../shared'
import { useDB, useRoute, useUI } from '../../lib/store'
import { useCatalog } from '../../lib/catalog'
import { useMoney } from '../../lib/money'
import { useT } from '../../lib/i18n'

const LOOKS = [
  { n: '01', title: 'Noir Evening', note: 'Strappy heels, a sculpted black dress and dark shades for after-dark plans.', items: ['dress-26', 'shoes-6', 'r-sunglasses'], tone: '#1a1714' },
  { n: '02', title: 'Scarlet Hour', note: 'A scarlet peacoat over patent pumps — the colour of confidence.', items: ['outwear-19', 'shoes-11', 'skirt-11'], tone: '#2a1212' },
  { n: '03', title: 'Weekend Ease', note: 'Indigo denim, cloud-white sneakers and a soft cap. Easy, not careless.', items: ['shirt-11', 'shoes-19', 'hat-10'], tone: '#121a24' },
  { n: '04', title: 'Garden Party', note: 'Palm print, mint sandals and a wide brim for long afternoons.', items: ['dress-33', 'shoes-15', 'hat-33'], tone: '#14201a' },
]

export default function Home() {
  const t = useT()
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const money = useMoney()
  const C = useCatalog()
  const reviews = useDB((s) => s.reviews)
  const addLook = useAddLook()
  const hero = byImg(C, 'r-shoe')
  const watch = byImg(C, 'r-watch')
  const trending = C.byTag('trending')
  const fresh = C.byTag('new').slice(0, 8)
  const look = useRef(null)
  const prog = useScrollProgress(look)
  const avg = reviews.reduce((a, r) => a + r.rating, 0) / Math.max(1, reviews.length)

  return (
    <div>
      {/* HERO */}
      <section className="relative -mt-[72px] pt-[72px] min-h-[100svh] bg-[#0f0e0c] text-[#f1ece4] overflow-hidden grain">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(60% 50% at 68% 52%, rgba(201,162,74,.28), transparent 70%)' }} />
        <div className="relative max-w-[1400px] mx-auto px-5 sm:px-6 grid lg:grid-cols-[1.05fr_1fr] gap-4 items-center min-h-[calc(100svh-72px)] pb-10">
          <div className="pt-8 lg:pt-0">
            <Reveal><div className="text-[12px] tracking-[.32em] uppercase text-[#c9a24a]">Autumn · Winter ’26</div></Reveal>
            <Reveal delay={80}><h1 className="font-display text-[clamp(56px,10vw,148px)] leading-[.9] mt-5 -ms-1">{t('heroA').split(' ').slice(0, -1).join(' ')} <em className="text-[#c9a24a] font-normal">{t('heroA').split(' ').slice(-1)}</em></h1></Reveal>
            <Reveal delay={160}><p className="text-[17px] text-[#f1ece4]/70 max-w-md mt-6">Shoes, clothing and accessories you can turn in 3D and try on with AI before they reach your door.</p></Reveal>
            <Reveal delay={240} className="flex flex-wrap gap-3 mt-9">
              <button className="btn !min-h-13 !px-7 bg-[#c9a24a] text-[#0f0e0c]" onClick={() => go('shop', 'new')}>{t('newIn')} <ArrowRight size={18} className="rtl:rotate-180" /></button>
              {hero && <button className="btn !min-h-13 !px-6 border border-white/25 hover:border-white" onClick={() => ui.set({ tryOn: hero.id })}><Sparkles size={17} />{t('tryOn')}</button>}
            </Reveal>
            <Reveal delay={320} className="flex items-center gap-6 mt-12 text-sm text-[#f1ece4]/60">
              <span className="flex items-center gap-2"><Stars value={avg} size={13} />{avg.toFixed(1)} from {reviews.length}+ reviews</span>
              <span className="hidden sm:inline">Cash on delivery nationwide</span>
            </Reveal>
          </div>
          <div className="relative aspect-square w-full max-w-[640px] mx-auto">
            <div className="absolute inset-[14%] rounded-full border border-[#c9a24a]/30" />
            <div className="absolute inset-[24%] rounded-full border border-[#c9a24a]/15" />
            <Hero3D product={hero} className="absolute inset-0" camZ={3.3} />
            {hero && (
              <button onClick={() => ui.set({ quick: hero.id })} className="absolute bottom-[8%] start-1/2 -translate-x-1/2 rtl:translate-x-1/2 flex items-center gap-3 ps-4 pe-2 py-2 rounded-full bg-white/8 backdrop-blur border border-white/15 hover:bg-white/15 whitespace-nowrap">
                <span className="text-sm">{C.name(hero)}</span><span className="price text-sm text-[#c9a24a]">{money(hero.price)}</span>
                <span className="h-9 w-9 rounded-full bg-[#c9a24a] text-[#0f0e0c] grid place-items-center"><Plus size={16} /></span>
              </button>
            )}
            <div className="absolute top-[10%] end-[4%] text-[11px] tracking-[.2em] uppercase text-[#f1ece4]/50 flex items-center gap-1.5"><Box size={13} />Live 3D</div>
          </div>
        </div>
      </section>

      {/* CATEGORY RIBBON */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-6 pt-20 pb-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl sm:text-5xl">{t('shopByCategory')}</h2>
          <button className="text-sm underline underline-offset-4" onClick={() => go('shop')}>{t('seeAll')}</button>
        </div>
      </section>
      <div className="snap-x-row gap-3 px-5 sm:px-6 max-w-[1400px] mx-auto pb-4">
        {C.cats.map((c, i) => (
          <button key={c.id} onClick={() => go('shop', c.id)} className="group relative w-[62vw] sm:w-[30vw] lg:w-[19%] aspect-[3/4] bg-card overflow-hidden text-start">
            <PImg k={c.cover} alt="" className="absolute inset-[14%] h-[72%] w-[72%] object-contain product-shadow transition-transform duration-700 group-hover:scale-110 group-hover:-rotate-3" />
            <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between">
              <span className="font-display text-2xl leading-none">{C.catName(c)}</span>
              <span className="text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
            </div>
          </button>
        ))}
      </div>

      {/* THE EDIT */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-6 py-20 grid lg:grid-cols-[1fr_1.4fr] gap-10 items-start">
        <Reveal className="lg:sticky lg:top-28">
          <div className="text-[12px] tracking-[.32em] uppercase text-accent">The edit</div>
          <h2 className="font-display text-5xl sm:text-6xl leading-[.95] mt-4">{t('trending')}</h2>
          <p className="text-muted mt-5 max-w-sm text-[17px]">What Karachi, Lahore and Islamabad are adding to their baskets this week.</p>
          <button className="btn btn-primary mt-8" onClick={() => go('shop')}>{t('shop')} <ArrowRight size={16} className="rtl:rotate-180" /></button>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10">
          {trending.slice(0, 6).map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 90} className={i % 2 ? 'mt-16' : ''}>
              <ProductCard p={p} name={C.name(p)} cat={C.catName(C.catOf(p))} rating={C.rating(p.id)} look="atelier" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* HORIZONTAL LOOKBOOK (sticky, scroll-driven) */}
      <section ref={look} className="relative" style={{ height: `${LOOKS.length * 85}vh` }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#0f0e0c] text-[#f1ece4]">
          <div className="absolute top-8 inset-x-0 max-w-[1400px] mx-auto px-5 sm:px-6 flex justify-between items-center z-10">
            <h2 className="font-display text-3xl sm:text-4xl">{t('lookbook')}</h2>
            <div className="w-32 h-px bg-white/20"><div className="h-px bg-[#c9a24a]" style={{ width: `${prog * 100}%` }} /></div>
          </div>
          <div className="flex h-full will-change-transform" style={{ width: `${LOOKS.length * 100}vw`, transform: `translate3d(${(document.dir === 'rtl' ? 1 : -1) * prog * (LOOKS.length - 1) * 100}vw,0,0)` }}>
            {LOOKS.map((l) => {
              const items = l.items.map((k) => byImg(C, k)).filter(Boolean)
              const total = items.reduce((a, p) => a + p.price, 0)
              return (
                <div key={l.n} className="w-screen h-full flex items-center" style={{ background: `radial-gradient(70% 60% at 65% 55%, ${l.tone}, #0f0e0c)` }}>
                  <div className="max-w-[1400px] w-full mx-auto px-5 sm:px-6 grid md:grid-cols-[1fr_1.3fr] gap-6 items-center pt-16">
                    <div>
                      <div className="font-display text-[clamp(80px,14vw,200px)] leading-none text-[#c9a24a]/25">{l.n}</div>
                      <h3 className="font-display text-4xl sm:text-6xl -mt-6 sm:-mt-10">{l.title}</h3>
                      <p className="text-[#f1ece4]/65 mt-4 max-w-sm">{l.note}</p>
                      <div className="flex flex-wrap items-center gap-4 mt-7">
                        <button className="btn bg-[#c9a24a] text-[#0f0e0c]" onClick={() => addLook(l.items)}>Add the look · <span className="price">{money(total)}</span></button>
                      </div>
                    </div>
                    <div className="relative h-[46vh] sm:h-[60vh]">
                      {items.map((p, i) => (
                        <button key={p.id} onClick={() => ui.set({ quick: p.id })} className="absolute group" aria-label={C.name(p)}
                          style={{ insetInlineStart: `${[8, 46, 62][i]}%`, top: `${[4, 34, 2][i]}%`, width: `${[46, 36, 30][i]}%`, height: `${[92, 62, 40][i]}%` }}>
                          <PImg k={p.images[0]} alt={C.name(p)} className="h-full w-full object-contain product-shadow transition-transform duration-500 group-hover:scale-105" />
                          <span className="absolute bottom-0 start-0 text-[11px] px-2 py-1 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition whitespace-nowrap">{C.name(p)} · {money(p.price)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3D + TRY-ON FEATURE */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-6 py-24 grid lg:grid-cols-2 gap-10 items-center">
        <div className="relative aspect-square bg-card order-2 lg:order-1">
          <Hero3D product={watch} className="absolute inset-0" interactive camZ={3.6} />
          <div className="absolute bottom-4 inset-x-0 text-center text-xs text-muted">{t('rotateHint')}</div>
        </div>
        <Reveal className="order-1 lg:order-2">
          <div className="text-[12px] tracking-[.32em] uppercase text-accent">New · AI try-on</div>
          <h2 className="font-display text-5xl sm:text-6xl leading-[.95] mt-4">See it on you<br />before it ships.</h2>
          <ul className="mt-8 grid gap-4 text-[16px] max-w-md">
            <li className="flex gap-4"><span className="font-display text-2xl text-accent w-8">i.</span>Turn every product in 3D — even ones made from photos.</li>
            <li className="flex gap-4"><span className="font-display text-2xl text-accent w-8">ii.</span>Upload a photo: the AI finds your wrist, feet or shoulders and fits the piece.</li>
            <li className="flex gap-4"><span className="font-display text-2xl text-accent w-8">iii.</span>Rotate your try-on to see the side and back. Your photo never leaves your phone.</li>
          </ul>
          {watch && <button className="btn btn-primary mt-9" onClick={() => ui.set({ tryOn: watch.id })}><Sparkles size={16} />Try the {C.name(watch)}</button>}
        </Reveal>
      </section>

      <Rail items={fresh} look="atelier" title={<h2 className="font-display text-4xl sm:text-5xl">{t('newArrivals')}</h2>} action={<button className="text-sm underline underline-offset-4 me-2" onClick={() => go('shop', 'new')}>{t('seeAll')}</button>} />

      {/* REVIEWS */}
      <section className="max-w-[1400px] mx-auto px-5 sm:px-6 py-20 border-t border-line">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-10">
          <div>
            <div className="font-display text-7xl">{avg.toFixed(1)}</div>
            <Stars value={avg} size={18} />
            <p className="text-muted mt-2">From {reviews.length} reviews across the catalogue.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {reviews.filter((r) => r.rating === 5).slice(0, 3).map((r) => {
              const p = C.products.find((x) => x.id === r.productId)
              return (
                <figure key={r.id} className="border-t border-ink pt-4">
                  <blockquote className="font-display text-xl leading-snug">“{r.body}”</blockquote>
                  <figcaption className="text-sm text-muted mt-3">{r.author} · {p && C.name(p)}</figcaption>
                </figure>
              )
            })}
          </div>
        </div>
        <p className="text-xs text-muted mt-6">Sample reviews for this demo.</p>
      </section>
    </div>
  )
}
