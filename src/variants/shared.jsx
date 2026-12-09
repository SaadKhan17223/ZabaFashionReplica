import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { PImg } from '../components/ui'
import { useCart, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { hasWebGL, idle, LOW_END } from '../lib/perf'

const Viewer3D = lazy(() => import('../components/three/Viewer3D'))

/* Shows the product photo instantly, swaps in live 3D once the page is idle. */
export function Hero3D({ product, className = '', interactive = false, camZ }) {
  const C = useCatalog()
  const [on, setOn] = useState(false)
  useEffect(() => { if (hasWebGL()) idle(() => setOn(true)) }, [])
  if (!product) return null
  return (
    <div className={/\b(absolute|fixed)\b/.test(className) ? className : `relative ${className}`}>
      {!on && <PImg k={product.images[0]} eager alt={C.name(product)} sizes="50vw" className="absolute inset-[12%] h-[76%] w-[76%] object-contain product-shadow" />}
      {on && (
        <Suspense fallback={<PImg k={product.images[0]} eager className="absolute inset-[12%] h-[76%] w-[76%] object-contain" />}>
          <Viewer3D key={product.id} product={product} group={C.groupOf(product)} className="absolute inset-0" interactive={interactive} camZ={camZ} />
        </Suspense>
      )}
    </div>
  )
}

export function Rail({ items, look, title, action }) {
  const C = useCatalog()
  const ref = useRef(null)
  const by = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8 * (document.dir === 'rtl' ? -1 : 1), behavior: 'smooth' })
  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-end justify-between gap-4 mb-6">
        {title}
        <div className="flex items-center gap-2">
          {action}
          <button onClick={() => by(-1)} className="h-11 w-11 hidden sm:grid place-items-center rounded-full border border-line" aria-label="Previous"><ArrowLeft size={18} className="rtl:rotate-180" /></button>
          <button onClick={() => by(1)} className="h-11 w-11 hidden sm:grid place-items-center rounded-full border border-line" aria-label="Next"><ArrowRight size={18} className="rtl:rotate-180" /></button>
        </div>
      </div>
      <div ref={ref} className="snap-x-row gap-4 px-4 sm:px-6 scroll-px-4 sm:scroll-px-6 max-w-[1400px] mx-auto"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') by(1); if (e.key === 'ArrowLeft') by(-1) }}>
        {items.map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} cat={C.catName(C.catOf(p))} rating={C.rating(p.id)} look={look} className="w-[46vw] sm:w-[30vw] lg:w-[23%]" />)}
      </div>
    </section>
  )
}

/* "Shop the look": one tap adds the whole outfit (first in-stock size of each). */
export function useAddLook() {
  const add = useCart((s) => s.add)
  const C = useCatalog()
  return (ids) => {
    let n = 0
    ids.forEach((id) => {
      const p = C.products.find((x) => x.id === id || x.images[0] === id)
      const size = p?.sizes.find((s) => (p.stock?.[s] ?? 1) > 0)
      if (p && size) { add(p.id, p.sizes.length > 2 ? p.sizes[Math.min(2, p.sizes.length - 1)] : size); n++ }
    })
    useUI.getState().toast(`${n} pieces added to your basket`)
  }
}
export const byImg = (C, k) => C.products.find((p) => p.images[0] === k)

/* Scroll progress (0..1) of an element through the viewport — drives the sticky horizontal lookbook. */
export function useScrollProgress(ref) {
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = ref.current; if (!el) return
        const r = el.getBoundingClientRect()
        const total = r.height - innerHeight
        setP(Math.min(1, Math.max(0, -r.top / Math.max(1, total))))
      })
    }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return p
}
export { LOW_END }
