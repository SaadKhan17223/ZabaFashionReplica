import { useRef, useState } from 'react'
import { Heart, Plus, Eye } from 'lucide-react'
import { ProductImage, Stars } from './ui'
import { useAuth, useCart, useRoute, useUI } from '../lib/store'
import { useMoney } from '../lib/money'
import { useT } from '../lib/i18n'

/* Flies a copy of the product image into the bag icon. */
export function flyToBasket(fromEl) {
  const to = [...document.querySelectorAll('[data-basket-target]')].find((el) => el.offsetParent !== null)
  if (!fromEl || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect()
  const ghost = fromEl.cloneNode(true)
  Object.assign(ghost.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: 95, pointerEvents: 'none', objectFit: 'cover', opacity: 1, borderRadius: '12px', transform: 'none' })
  document.body.appendChild(ghost)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2)
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.4 - 60}px) scale(.42)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.06)`, opacity: 0.3 },
  ], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => {
    ghost.remove()
    to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 320 })
  }
}

export default function ProductCard({ p, cat, rating, name, look = 'atelier', eager = false, className = '', ratio = 'aspect-[3/4]' }) {
  const t = useT()
  const money = useMoney()
  const set = useUI((s) => s.set)
  const go = useRoute((s) => s.go)
  const add = useCart((s) => s.add)
  const wish = useAuth((s) => s.wish.includes(p.id))
  const toggleWish = useAuth((s) => s.toggleWish)
  const [picking, setPicking] = useState(false)
  const [pop, setPop] = useState(false)
  const box = useRef(null)
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0
  const sizes = p.sizes.filter((s) => (p.stock?.[s] ?? 1) > 0)
  const second = p.images[1]

  const quickAdd = (size) => {
    add(p.id, size)
    flyToBasket(box.current?.querySelector('img'))
    setPicking(false)
  }
  const heart = () => { toggleWish(p.id); setPop(true); setTimeout(() => setPop(false), 450); if (!wish) useUI.getState().toast('Saved to wishlist') }
  const r = look === 'bazaar' ? 'rounded-[20px]' : look === 'runway' ? 'rounded-[16px]' : ''

  return (
    <article className={`group relative ${className}`}>
      <div ref={box} className={`relative ${ratio} overflow-hidden ${r} bg-card`}>
        <button className="absolute inset-0 w-full" onClick={() => go('product', p.id)} aria-label={name}>
          <ProductImage k={p.images[0]} alt={name} eager={eager} className={`transition-opacity duration-500 ${second ? 'md:group-hover:opacity-0' : ''} [&_img]:md:group-hover:scale-[1.04]`} />
          {second && <ProductImage k={second} alt="" className="opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />}
        </button>
        <div className="absolute top-3 start-3 flex flex-col gap-1.5 items-start pointer-events-none">
          {off > 0 && <span className={`px-2 py-1 text-[11px] font-bold bg-accent text-accent-ink ${look === 'atelier' ? '' : 'rounded-full'}`}>−{off}%</span>}
          {p.tags?.includes('new') && <span className={`px-2 py-1 text-[11px] font-semibold bg-bg/95 text-ink ${look === 'atelier' ? 'tracking-[.14em] uppercase text-[10px]' : 'rounded-full'}`}>New</span>}
        </div>
        <button onClick={heart} aria-pressed={wish} aria-label={wish ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2 end-2 h-10 w-10 grid place-items-center rounded-full bg-bg/80 backdrop-blur text-ink hover:bg-bg transition">
          <Heart size={17} className={`${wish ? 'text-accent' : ''} ${pop ? 'heart-pop' : ''}`} fill={wish ? 'currentColor' : 'none'} />
        </button>
        {/* desktop: hover reveals quick actions; mobile: + button */}
        <div className={`absolute inset-x-2 bottom-2 transition-all duration-300 ${picking ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:pointer-events-auto'}`}>
          <div className={`bg-bg/95 backdrop-blur p-2 shadow-xl text-ink ${look === 'atelier' ? '' : 'rounded-[14px]'}`}>
            {sizes.length > 1 ? (
              <>
                <div className="flex items-center justify-between px-1 pb-1.5"><span className="text-[11px] text-muted">Quick add · select size</span>
                  <button onClick={() => set({ quick: p.id })} className="text-[11px] inline-flex items-center gap-1 underline"><Eye size={12} />Quick view</button></div>
                <div className="flex flex-wrap gap-1">{sizes.map((s) => <button key={s} onClick={() => quickAdd(s)} className="min-w-9 h-9 px-2 text-[13px] font-medium border border-line hover:bg-ink hover:text-bg hover:border-ink transition rounded-md">{s}</button>)}</div>
              </>
            ) : sizes.length === 1 ? (
              <button onClick={() => quickAdd(sizes[0])} className="btn btn-primary w-full !min-h-10 text-sm">{t('addToBasket')}</button>
            ) : <div className="text-center text-sm py-2">{t('outStock')}</div>}
          </div>
        </div>
        <button onClick={() => setPicking((v) => !v)} aria-label={t('addToBasket')} aria-expanded={picking}
          className={`md:hidden absolute bottom-2 end-2 h-10 w-10 grid place-items-center rounded-full bg-bg text-ink shadow-lg transition ${picking ? 'opacity-0 pointer-events-none' : ''}`}>
          <Plus size={18} />
        </button>
        {p.images.length > 1 && <div className="absolute bottom-3 start-3 hidden md:flex gap-1 opacity-100 group-hover:opacity-0 transition">{p.images.slice(0, 4).map((_, i) => <span key={i} className={`h-1 rounded-full bg-white/90 shadow ${i === 0 ? 'w-4' : 'w-1.5 opacity-70'}`} />)}</div>}
      </div>
      <div className="pt-3">
        {look === 'atelier' && cat && <div className="text-[10px] tracking-[.2em] uppercase text-muted mb-1">{cat}</div>}
        <div className="flex items-start justify-between gap-3">
          <h3 className={`leading-snug min-w-0 ${look === 'atelier' ? 'font-display text-[17px]' : look === 'bazaar' ? 'font-medium text-[15px]' : 'font-semibold text-[15px]'}`}>
            <button onClick={() => go('product', p.id)} className="text-start link-u">{name}</button>
          </h3>
          {p.colors?.[0] && <span className="mt-1 h-3.5 w-3.5 rounded-full border border-line shrink-0" style={{ background: p.colors[0].hex }} title={p.colors[0].name} />}
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className={`price ${look === 'runway' ? 'font-bold' : 'font-semibold'}`}>{money(p.price)}</span>
          {p.compareAt && <span className="price text-sm text-muted line-through">{money(p.compareAt)}</span>}
          {rating?.count > 0 && <span className="ms-auto flex items-center gap-1 text-xs text-muted"><Stars value={rating.avg} size={11} />{rating.count}</span>}
        </div>
      </div>
    </article>
  )
}
