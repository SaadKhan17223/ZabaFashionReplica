import { memo, useEffect, useRef, useState } from 'react'
import { Heart, Plus, Eye, X } from 'lucide-react'
import { ProductImage, Stars } from './ui'
import { useAuth, useCart, useRoute, useUI } from '../lib/store'
import { useMoney } from '../lib/money'
import { useT } from '../lib/i18n'
import { variantsOf, getVariant, productArg } from '../lib/variants'

/* Flies a copy of the product image into the visible bag icon. */
export function flyToBasket(fromEl) {
  const to = [...document.querySelectorAll('[data-basket-target]')].find((el) => el.offsetParent !== null)
  if (!fromEl || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect()
  if (!a.width) return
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

function ProductCard({ p, cat, rating, name, look = 'atelier', eager = false, className = '', ratio = 'aspect-[3/4]', variant: initialVariant }) {
  const t = useT()
  const money = useMoney()
  const set = useUI((s) => s.set)
  const go = useRoute((s) => s.go)
  const add = useCart((s) => s.add)
  const wish = useAuth((s) => s.wish.includes(p.id))
  const toggleWish = useAuth((s) => s.toggleWish)
  const [vid, setVid] = useState(initialVariant || null)
  const [picking, setPicking] = useState(false)
  const [pop, setPop] = useState(false)
  const box = useRef(null)
  useEffect(() => setVid(initialVariant || null), [initialVariant])
  const variants = variantsOf(p)
  const v = getVariant(p, vid)
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0
  const sizes = p.sizes.filter((s) => (v.stock?.[s] ?? 0) > 0)
  const soldOut = sizes.length === 0
  const second = v.images[1]
  const open = () => go('product', productArg(p.id, vid && v.id))

  const quickAdd = (size) => {
    add(p.id, size, 1, v.id)
    flyToBasket(box.current?.querySelector('img'))
    setPicking(false)
  }
  const heart = () => { toggleWish(p.id); setPop(true); setTimeout(() => setPop(false), 450); useUI.getState().toast(wish ? 'Removed from wishlist' : 'Saved to wishlist') }
  const r = look === 'bazaar' ? 'rounded-[20px]' : look === 'runway' ? 'rounded-[16px]' : ''
  const shown = variants.slice(0, 5)

  return (
    <article className={`group relative ${className}`}>
      <div ref={box} className={`relative ${ratio} overflow-hidden ${r} bg-card`}>
        <button className="absolute inset-0 w-full" onClick={open} aria-label={`${name}, ${v.name}`}>
          <ProductImage key={v.id} k={v.images[0]} alt={`${name} in ${v.name}`} eager={eager} className={`animate-[cardfade_.4s_ease] transition-opacity duration-500 ${second ? 'md:group-hover:opacity-0' : ''} ${soldOut ? 'opacity-60' : ''}`} />
          {second && <ProductImage key={`${v.id}-2`} k={second} alt="" className="opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />}
        </button>
        <div className="absolute top-2.5 start-2.5 flex flex-col gap-1.5 items-start pointer-events-none max-w-[60%]">
          {soldOut ? <span className={`px-2 py-1 text-[10px] sm:text-[11px] font-bold bg-ink text-bg ${look === 'atelier' ? '' : 'rounded-full'}`}>Sold out</span>
            : off > 0 && <span className={`px-2 py-1 text-[10px] sm:text-[11px] font-bold bg-accent text-accent-ink ${look === 'atelier' ? '' : 'rounded-full'}`}>−{off}%</span>}
          {p.tags?.includes('new') && <span className={`px-2 py-1 text-[10px] sm:text-[11px] font-semibold bg-bg/95 text-ink ${look === 'atelier' ? 'tracking-[.14em] uppercase' : 'rounded-full'}`}>New</span>}
        </div>
        <button onClick={heart} aria-pressed={wish} aria-label={wish ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-1.5 end-1.5 h-10 w-10 grid place-items-center rounded-full bg-bg/80 backdrop-blur text-ink hover:bg-bg transition">
          <Heart size={17} className={`${wish ? 'text-accent' : ''} ${pop ? 'heart-pop' : ''}`} fill={wish ? 'currentColor' : 'none'} />
        </button>

        {/* Quick add: hover on desktop, + button on touch */}
        <div className={`absolute inset-x-1.5 sm:inset-x-2 bottom-1.5 sm:bottom-2 transition-all duration-300 ${picking ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:pointer-events-auto'}`}>
          <div className={`bg-bg/95 backdrop-blur p-2 shadow-xl text-ink ${look === 'atelier' ? '' : 'rounded-[14px]'}`}>
            {soldOut ? <div className="text-center text-sm py-2">{v.name} is sold out</div> : p.sizes.length > 1 ? (
              <>
                <div className="flex items-center justify-between gap-2 px-1 pb-1.5">
                  <span className="text-[11px] text-muted truncate">Add {v.name} · size</span>
                  <span className="flex items-center gap-1 shrink-0">
                    <button onClick={() => set({ quick: p.id, quickVariant: v.id })} className="text-[11px] hidden md:inline-flex items-center gap-1 underline"><Eye size={12} />Quick view</button>
                    <button onClick={() => setPicking(false)} className="md:hidden h-7 w-7 grid place-items-center rounded-full hover:bg-card" aria-label="Close size picker"><X size={14} /></button>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {p.sizes.map((s) => {
                    const ok = (v.stock?.[s] ?? 0) > 0
                    return <button key={s} disabled={!ok} onClick={() => quickAdd(s)} className="min-w-9 h-9 px-2 text-[13px] font-medium border border-line rounded-md hover:bg-ink hover:text-bg hover:border-ink transition disabled:opacity-35 disabled:line-through disabled:hover:bg-transparent disabled:hover:text-ink">{s}</button>
                  })}
                </div>
              </>
            ) : <button onClick={() => quickAdd(sizes[0])} className="btn btn-primary w-full !min-h-10 text-sm">{t('addToBasket')}</button>}
          </div>
        </div>
        {!soldOut && (
          <button onClick={() => setPicking(true)} aria-label={`${t('addToBasket')}: ${name}`} aria-expanded={picking}
            className={`md:hidden absolute bottom-2 end-2 h-10 w-10 grid place-items-center rounded-full bg-bg text-ink shadow-lg transition ${picking ? 'opacity-0 pointer-events-none' : ''}`}>
            <Plus size={18} />
          </button>
        )}
      </div>

      <div className="pt-3">
        {look === 'atelier' && cat && <div className="text-[10px] tracking-[.2em] uppercase text-muted mb-1 truncate">{cat}</div>}
        <h3 className={`leading-snug ${look === 'atelier' ? 'font-display text-[15px] sm:text-[17px]' : look === 'bazaar' ? 'font-medium text-[14px] sm:text-[15px]' : 'font-semibold text-[14px] sm:text-[15px]'}`}>
          <button onClick={open} className="text-start link-u line-clamp-2">{name}</button>
        </h3>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-1">
          <span className={`price ${look === 'runway' ? 'font-bold' : 'font-semibold'}`}>{money(p.price)}</span>
          {p.compareAt && <span className="price text-[13px] text-muted line-through">{money(p.compareAt)}</span>}
          {rating?.count > 0 && <span className="hidden sm:flex ms-auto items-center gap-1 text-xs text-muted"><Stars value={rating.avg} size={11} />{rating.count}</span>}
        </div>
        {variants.length > 1 && (
          <div className="flex items-center gap-1.5 mt-2" role="radiogroup" aria-label="Colours">
            {shown.map((x) => (
              <button key={x.id} role="radio" aria-checked={v.id === x.id} aria-label={x.name} title={x.name}
                onMouseEnter={(e) => { if (matchMedia('(hover:hover)').matches) setVid(x.id) }} onClick={() => setVid(x.id)}
                className={`h-[22px] w-[22px] sm:h-5 sm:w-5 rounded-full border border-black/15 transition ${v.id === x.id ? 'ring-2 ring-ink ring-offset-2 ring-offset-bg' : 'hover:scale-110'}`} style={{ background: x.hex }} />
            ))}
            {variants.length > shown.length && <button onClick={open} className="text-[11px] text-muted ms-0.5">+{variants.length - shown.length}</button>}
            <span className="text-[11px] text-muted ms-1 truncate hidden sm:inline">{v.name}</span>
          </div>
        )}
      </div>
    </article>
  )
}

export default memo(ProductCard)
