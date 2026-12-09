import { ArrowRight, Copy, Sparkles, Truck, MessageCircle, Box } from 'lucide-react'
import ProductCard from '../../components/ProductCard'
import { PImg, Reveal, Stars } from '../../components/ui'
import { Hero3D, Rail, useAddLook, byImg } from '../shared'
import { useDB, useRoute, useUI } from '../../lib/store'
import { useCatalog } from '../../lib/catalog'
import { useMoney } from '../../lib/money'
import { useT } from '../../lib/i18n'

const EDITS = [
  { title: 'Shaadi season', ur: 'شادی کا موسم', items: ['dress-25', 'shoes-6', 'r-watch'], bg: 'var(--accent)' },
  { title: 'Office to iftar', ur: 'دفتر سے افطار تک', items: ['shirt-3', 'skirt-2', 'shoes-28'], bg: 'var(--indigo)' },
]

export default function Home() {
  const t = useT()
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const money = useMoney()
  const C = useCatalog()
  const reviews = useDB((s) => s.reviews)
  const addLook = useAddLook()
  const watch = byImg(C, 'r-watch')
  const avg = reviews.reduce((a, r) => a + r.rating, 0) / Math.max(1, reviews.length)
  const copy = async () => { try { await navigator.clipboard.writeText('ZABA20'); ui.toast('ZABA20 copied') } catch { ui.toast('Use code ZABA20 at checkout') } }

  return (
    <div>
      {/* BENTO HERO */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 grid gap-3 md:grid-cols-4 md:grid-rows-[280px_220px]">
        <div className="md:col-span-2 md:row-span-2 relative rounded-[28px] overflow-hidden ajrak text-[#fff7ec] p-7 sm:p-10 flex flex-col justify-end min-h-[420px]">
          <div className="absolute inset-0 bg-gradient-to-t from-[#3a0d08]/90 via-[#3a0d08]/40 to-transparent" />
          <PImg k="shoes-11" eager alt="" className="absolute top-[5%] end-[3%] w-[50%] h-[46%] object-contain product-shadow -rotate-6" />
          <div className="relative">
            <div className="text-[#f6d8a8] text-lg w-fit" lang="ur" dir="rtl" style={{ fontFamily: '"Noto Naskh Arabic", serif' }}>ہر قدم، ایک کہانی</div>
            <h1 className="font-display text-[clamp(44px,6.5vw,92px)] leading-[.95] mt-2">Every step,<br /><em className="text-[#f6d8a8]">a story.</em></h1>
            <p className="text-[#fff7ec]/80 mt-4 max-w-md">Shoes, clothing and accessories from Karachi — delivered nationwide, cash on delivery.</p>
            <div className="flex flex-wrap gap-2 mt-6">
              <button className="btn !rounded-full bg-[#fff7ec] text-[#3a0d08]" onClick={() => go('shop', 'new')}>{t('newIn')} <ArrowRight size={17} className="rtl:rotate-180" /></button>
              <button className="btn !rounded-full border border-[#fff7ec]/40" onClick={() => go('shop', 'shoes')}>{t('shop')} shoes</button>
            </div>
          </div>
        </div>
        <div className="relative rounded-[28px] bg-[var(--indigo)] text-[#f6ead9] overflow-hidden min-h-[260px]">
          <Hero3D product={watch} className="absolute inset-0" camZ={3.6} />
          <div className="absolute top-4 start-4 text-xs inline-flex items-center gap-1.5 bg-white/10 rounded-full px-2.5 py-1"><Box size={13} />Live 3D</div>
          {watch && <button onClick={() => ui.set({ quick: watch.id })} className="absolute bottom-4 inset-x-4 flex justify-between items-center text-sm bg-black/30 backdrop-blur rounded-full ps-4 pe-1.5 py-1.5"><span className="truncate">{C.name(watch)}</span><span className="h-8 px-3 rounded-full bg-[#f6ead9] text-[var(--indigo)] grid place-items-center price text-xs font-bold">{money(watch.price)}</span></button>}
        </div>
        <button onClick={copy} className="relative rounded-[28px] bg-[#e7b14a] text-[#2a1a05] p-6 text-start overflow-hidden min-h-[200px]">
          <div className="text-sm font-semibold">Limited offer</div>
          <div className="font-display text-6xl leading-none mt-2">20%<span className="text-2xl"> off</span></div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-dashed border-[#2a1a05]/50 px-4 py-2 font-bold tracking-widest">ZABA20 <Copy size={15} /></div>
          <div className="absolute -end-6 -bottom-6 h-28 w-28 rounded-full border-[14px] border-[#2a1a05]/10" />
        </button>
        <button onClick={() => ui.set({ tryOn: byImg(C, 'dress-33')?.id })} className="relative rounded-[28px] bg-card p-6 text-start overflow-hidden min-h-[200px]">
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent"><Sparkles size={15} />AI try-on</div>
          <div className="font-display text-3xl leading-tight mt-2 max-w-[60%]">See the dress on you</div>
          <PImg k="dress-33" alt="" className="absolute end-3 bottom-3 h-[85%] w-[42%] object-contain product-shadow" />
        </button>
        <div className="rounded-[28px] bg-card p-6 flex flex-col justify-between min-h-[200px]">
          <div className="flex items-center gap-2"><Stars value={avg} /><span className="font-semibold">{avg.toFixed(1)}</span></div>
          <p className="font-display text-xl leading-snug">“{reviews.find((r) => r.rating === 5)?.body}”</p>
          <div className="text-sm text-muted">{reviews.length} reviews · sample</div>
        </div>
      </section>

      {/* STORY CIRCLES */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-14">
        <h2 className="font-display text-3xl sm:text-4xl mb-5">{t('shopByCategory')}</h2>
        <div className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar pb-2">
          {C.cats.map((c) => (
            <button key={c.id} onClick={() => go('shop', c.id)} className="group shrink-0 w-24 sm:w-28 text-center">
              <div className="aspect-square rounded-full p-[3px] bg-[conic-gradient(from_200deg,var(--accent),#e7b14a,var(--indigo),var(--accent))]">
                <div className="h-full w-full rounded-full bg-bg p-1"><div className="h-full w-full rounded-full bg-card p-3 overflow-hidden"><PImg k={c.cover} alt="" className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110" /></div></div>
              </div>
              <div className="text-sm mt-2 leading-tight">{C.catName(c)}</div>
            </button>
          ))}
        </div>
      </section>

      <Rail items={C.byTag('trending')} look="bazaar" title={<h2 className="font-display text-3xl sm:text-4xl">{t('trending')}</h2>} />

      {/* CURATED EDITS */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 grid md:grid-cols-2 gap-4">
        {EDITS.map((e) => {
          const items = e.items.map((k) => byImg(C, k)).filter(Boolean)
          return (
            <Reveal key={e.title} className="relative rounded-[28px] overflow-hidden text-[#fff7ec] p-7 min-h-[380px] flex flex-col" style={{ background: e.bg }}>
              <div className="text-[#f6d8a8]" lang="ur" dir="rtl" style={{ fontFamily: '"Noto Naskh Arabic", serif' }}>{e.ur}</div>
              <h3 className="font-display text-4xl mt-1">{e.title}</h3>
              <div className="flex-1 relative mt-4">
                {items.map((p, k) => (
                  <button key={p.id} onClick={() => ui.set({ quick: p.id })} className="absolute" style={{ insetInlineStart: `${k * 32}%`, top: `${[0, 18, 6][k]}%`, width: '38%', height: '82%' }} aria-label={C.name(p)}>
                    <PImg k={p.images[0]} alt={C.name(p)} className="h-full w-full object-contain product-shadow hover:scale-105 transition-transform" />
                  </button>
                ))}
              </div>
              <button className="btn !rounded-full bg-[#fff7ec] text-[#231a14] self-start" onClick={() => addLook(e.items)}>Add all {items.length} · <span className="price">{money(items.reduce((a, p) => a + p.price, 0))}</span></button>
            </Reveal>
          )
        })}
      </section>

      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-3xl sm:text-4xl">{t('newArrivals')}</h2>
          <button className="text-sm underline" onClick={() => go('shop', 'new')}>{t('seeAll')}</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {C.byTag('new').slice(0, 8).map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} rating={C.rating(p.id)} look="bazaar" />)}
        </div>
      </section>

      {/* WHATSAPP BAND */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="rounded-[28px] bg-[#0d3b2e] text-[#e9f7ef] p-7 sm:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl">Order help on WhatsApp, any time.</h2>
            <p className="opacity-75 mt-2 max-w-xl">Send your order ID to track it, ask about sizes or delivery — our assistant replies instantly in English or Urdu.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn !rounded-full bg-[#25d366] text-[#0d3b2e]" onClick={() => ui.open('chat')}><MessageCircle size={17} />Chat now</button>
            <button className="btn !rounded-full border border-white/25" onClick={() => go('track')}><Truck size={17} />{t('track')}</button>
          </div>
        </div>
      </section>
    </div>
  )
}
