import { useRef, useState } from 'react'
import { Heart, Plus, Box, Sparkles } from 'lucide-react'
import { PImg, Stars } from './ui'
import { useAuth, useCart, useUI } from '../lib/store'
import { useMoney } from '../lib/money'
import { useT } from '../lib/i18n'
import { LOW_END } from '../lib/perf'

/* Flies a copy of the product image into the basket button. */
export function flyToBasket(fromEl) {
  const to = document.querySelector('[data-basket-target]')
  if (!fromEl || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect()
  const ghost = fromEl.cloneNode(true)
  Object.assign(ghost.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: 95, pointerEvents: 'none', objectFit: 'contain', opacity: 1 })
  document.body.appendChild(ghost)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2)
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.6}px, ${dy - 80}px) scale(.45)`, opacity: 1, offset: 0.6 },
    { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0.2 },
  ], { duration: 720, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => {
    ghost.remove()
    to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 320 })
  }
}

export default function ProductCard({ p, cat, rating, name, look = 'atelier', eager = false, className = '' }) {
  const t = useT()
  const money = useMoney()
  const open = useUI((s) => s.set)
  const add = useCart((s) => s.add)
  const wish = useAuth((s) => s.wish.includes(p.id))
  const toggleWish = useAuth((s) => s.toggleWish)
  const [picking, setPicking] = useState(false)
  const imgRef = useRef(null)
  const tilt = useRef(null)
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0
  const sizes = p.sizes.filter((s) => (p.stock?.[s] ?? 1) > 0)

  const quickAdd = (size) => {
    add(p.id, size)
    flyToBasket(imgRef.current?.querySelector('img'))
    setPicking(false)
  }
  const onMove = (e) => {
    if (LOW_END || e.pointerType !== 'mouse' || !tilt.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    tilt.current.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translateZ(0) scale(1.04)`
  }
  const onLeave = () => { if (tilt.current) tilt.current.style.transform = '' }

  const radius = look === 'bazaar' ? 'rounded-[26px]' : look === 'runway' ? 'rounded-[18px]' : 'rounded-[2px]'
  return (
    <article className={`group relative ${className}`}>
      <div className={`relative aspect-[4/5] overflow-hidden ${radius} bg-card`} onPointerMove={onMove} onPointerLeave={onLeave}>
        {look === 'bazaar' && <div className="absolute inset-x-6 bottom-5 h-6 rounded-[50%] bg-black/10 blur-md" />}
        <button className="absolute inset-0 w-full" onClick={() => open({ quick: p.id })} aria-label={`${t('quickView')}: ${name}`}>
          <div ref={imgRef} className="absolute inset-[9%] transition-transform duration-300 ease-out will-change-transform">
            <div ref={tilt} className="h-full w-full transition-transform duration-300 ease-out">
              <PImg k={p.images[0]} alt={name} eager={eager} className="h-full w-full object-contain product-shadow" />
            </div>
          </div>
        </button>
        <div className="absolute top-3 start-3 flex flex-col gap-1.5 items-start pointer-events-none">
          {off > 0 && <span className="px-2 py-1 text-[11px] font-bold bg-accent text-accent-ink rounded-full">−{off}%</span>}
          {p.tags?.includes('new') && look !== 'atelier' && <span className="px-2 py-1 text-[11px] font-semibold bg-bg/90 rounded-full">New</span>}
          {p.model && <span className="px-2 py-1 text-[11px] font-semibold bg-bg/90 rounded-full inline-flex items-center gap-1"><Box size={12} />3D</span>}
        </div>
        <button onClick={() => toggleWish(p.id)} aria-pressed={wish} aria-label={t('wishlist')}
          className="absolute top-2 end-2 h-11 w-11 grid place-items-center rounded-full bg-bg/70 backdrop-blur hover:bg-bg">
          <Heart size={18} className={wish ? 'text-accent' : ''} fill={wish ? 'currentColor' : 'none'} />
        </button>
        {/* one-tap add: pick a size right on the card */}
        <div className={`absolute inset-x-2 bottom-2 transition-all duration-300 ${picking ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:pointer-events-auto'}`}>
          {sizes.length > 1 ? (
            <div className="bg-bg/95 backdrop-blur rounded-[calc(var(--r)+4px)] p-2 shadow-lg">
              <div className="text-[11px] text-muted px-1 pb-1">{t('addToBasket')} · {t('size')}</div>
              <div className="flex flex-wrap gap-1">
                {sizes.map((s) => <button key={s} onClick={() => quickAdd(s)} className="min-w-10 h-9 px-2 text-sm rounded-md border border-line hover:bg-ink hover:text-bg">{s}</button>)}
              </div>
            </div>
          ) : sizes.length === 1 ? (
            <button onClick={() => quickAdd(sizes[0])} className="btn btn-primary w-full">{t('addToBasket')}</button>
          ) : <div className="btn w-full bg-bg/90">{t('outStock')}</div>}
        </div>
        <button onClick={() => setPicking((v) => !v)} aria-label={t('addToBasket')} aria-expanded={picking}
          className={`md:hidden absolute bottom-2 end-2 h-11 w-11 grid place-items-center rounded-full bg-ink text-bg shadow-lg transition ${picking ? 'rotate-45 opacity-0 pointer-events-none' : ''}`}>
          <Plus size={20} />
        </button>
      </div>
      <div className={`pt-3 ${look === 'runway' ? 'flex items-start justify-between gap-3' : ''}`}>
        <div className="min-w-0">
          {look === 'atelier' && cat && <div className="text-[11px] tracking-[.18em] uppercase text-muted mb-1">{cat}</div>}
          <h3 className={`leading-snug ${look === 'atelier' ? 'font-display text-[17px]' : look === 'bazaar' ? 'font-display text-[17px]' : 'font-semibold text-[15px]'} line-clamp-2`}>
            <button onClick={() => open({ quick: p.id })} className="text-start hover:underline underline-offset-4">{name}</button>
          </h3>
          {rating?.count > 0 && look !== 'runway' && (
            <div className="flex items-center gap-1.5 mt-1 text-xs text-muted"><Stars value={rating.avg} size={12} /> ({rating.count})</div>
          )}
        </div>
        <div className={`flex items-baseline gap-2 ${look === 'runway' ? 'flex-col items-end gap-0' : 'mt-1'}`}>
          <span className={`price font-semibold ${look === 'runway' ? 'text-[15px]' : ''}`}>{money(p.price)}</span>
          {p.compareAt && <span className="price text-sm text-muted line-through">{money(p.compareAt)}</span>}
        </div>
      </div>
    </article>
  )
}

export function TryOnBadge() {
  return <span className="inline-flex items-center gap-1 text-[11px] font-semibold"><Sparkles size={12} /> AI try-on</span>
}
