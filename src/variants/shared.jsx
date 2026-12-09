import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { ProductImage } from '../components/ui'
import { useCart, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useMoney } from '../lib/money'

export const byImg = (C, k) => C.products.find((p) => p.images[0] === k || p.images[0] === `m:${k}`)

/* Horizontal product rail with arrows, swipe and keyboard */
export function Rail({ items, look, title, action, cardClass = 'w-[46vw] sm:w-[31vw] lg:w-[calc(25%-12px)]' }) {
  const C = useCatalog()
  const ref = useRef(null)
  const by = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8 * (document.dir === 'rtl' ? -1 : 1), behavior: 'smooth' })
  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-end justify-between gap-4 mb-7">
        {title}
        <div className="flex items-center gap-2 shrink-0">
          {action}
          <button onClick={() => by(-1)} className="h-11 w-11 hidden sm:grid place-items-center rounded-full border border-line hover:bg-ink hover:text-bg transition" aria-label="Previous"><ArrowLeft size={18} className="rtl:rotate-180" /></button>
          <button onClick={() => by(1)} className="h-11 w-11 hidden sm:grid place-items-center rounded-full border border-line hover:bg-ink hover:text-bg transition" aria-label="Next"><ArrowRight size={18} className="rtl:rotate-180" /></button>
        </div>
      </div>
      <div ref={ref} tabIndex={0} className="snap-x-row gap-4 px-4 sm:px-6 scroll-px-4 sm:scroll-px-6 max-w-[1400px] mx-auto outline-none"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') by(1); if (e.key === 'ArrowLeft') by(-1) }}>
        {items.map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} cat={C.catName(C.catOf(p))} rating={C.rating(p.id)} look={look} className={cardClass} />)}
      </div>
    </section>
  )
}

/* Autoplaying slideshow: pause on hover, swipe on touch */
export function useSlides(n, ms = 6500) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => { setI((x) => (x + 1) % n); setTick((x) => x + 1) }, ms)
    return () => clearTimeout(t)
  }, [i, paused, n, ms, tick])
  const sx = useRef(0)
  const bind = {
    onMouseEnter: () => setPaused(true), onMouseLeave: () => setPaused(false),
    onTouchStart: (e) => { sx.current = e.touches[0].clientX },
    onTouchEnd: (e) => { const d = e.changedTouches[0].clientX - sx.current; if (Math.abs(d) > 50) { setI((x) => (x + (d < 0 ? 1 : -1) + n) % n); setTick((x) => x + 1) } },
  }
  return { i, setI: (k) => { setI((k + n) % n); setTick((x) => x + 1) }, paused, bind, key: `${i}-${tick}` }
}

/* Countdown to a target time */
export function useCountdown(target) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const s = Math.max(0, Math.floor((target - now) / 1000))
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }
}
export const pad = (n) => String(n).padStart(2, '0')

/* Shop-the-look: hotspots on a photo that open a mini product card */
export function Hotspots({ img, spots, className = '', rounded = '' }) {
  const C = useCatalog()
  const money = useMoney()
  const go = useRoute((s) => s.go)
  const set = useUI((s) => s.set)
  const [open, setOpen] = useState(0)
  return (
    <div className={`relative ${rounded} ${className}`}>
      <div className={`absolute inset-0 overflow-hidden ${rounded}`}><ProductImage k={img} alt="Shop the look" /></div>
      <style>{'@keyframes fadeup{from{opacity:0;transform:translateY(4px)}}'}</style>
      {spots.map(([x, y, id], k) => {
        const p = C.products.find((q) => q.id === id)
        if (!p) return null
        return (
          <div key={k} className="absolute" style={{ left: `${x}%`, top: `${y}%`, zIndex: open === k ? 5 : 1 }}>
            <button onClick={() => setOpen(open === k ? -1 : k)} aria-label={`Show ${C.name(p)}`} aria-expanded={open === k}
              className="relative -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white text-black grid place-items-center shadow-lg">
              <span className="absolute inset-0 rounded-full bg-white/70 animate-ping" /><Plus size={16} className={`relative transition-transform ${open === k ? 'rotate-45' : ''}`} />
            </button>
            {open === k && (
              <div className={`absolute top-6 left-0 -translate-x-1/2 sm:translate-x-0 ${x > 55 ? 'sm:left-auto sm:right-0' : ''} w-[min(15rem,78vw)] bg-bg text-ink rounded-[calc(var(--r)+8px)] shadow-2xl p-2.5 flex gap-3 animate-[fadeup_.2s]`}>
                <button className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[calc(var(--r)*.6+2px)] bg-card" onClick={() => go('product', p.id)}><ProductImage k={p.images[0]} alt="" /></button>
                <div className="min-w-0 text-sm flex flex-col">
                  <button className="font-medium leading-snug text-start line-clamp-2" onClick={() => go('product', p.id)}>{C.name(p)}</button>
                  <span className="price font-semibold mt-0.5">{money(p.price)}</span>
                  <button className="mt-auto text-xs underline text-start" onClick={() => set({ quick: p.id })}>Quick add</button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* One tap adds a whole outfit (a mid size of each) */
export function useAddLook() {
  const add = useCart((s) => s.add)
  const C = useCatalog()
  return (ids) => {
    let n = 0
    ids.forEach((id) => {
      const p = C.products.find((x) => x.id === id)
      if (!p) return
      const inStock = p.sizes.filter((s) => (p.stock?.[s] ?? 1) > 0)
      const size = inStock[Math.floor(inStock.length / 2)]
      if (size) { add(p.id, size); n++ }
    })
    useUI.getState().toast(`${n} pieces added — change sizes anytime in your bag`)
  }
}

/* Subtle parallax: shifts an element as it crosses the viewport (desktop only, off for reduced motion) */
export function useParallax(speed = 0.12) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || innerWidth < 768) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const mid = r.top + r.height / 2 - innerHeight / 2
        el.style.transform = `translate3d(0, ${(-mid * speed).toFixed(1)}px, 0)`
      })
    }
    on(); addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [speed])
  return ref
}

/* Image reveal wrapper: curtain-lift + settle when scrolled into view */
export function RevealImg({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return setOn(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal-img ${on ? 'on' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

/* Reveal-on-scroll wrapper */
export function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return setOn(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`${className} transition-all duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] ${on ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}
