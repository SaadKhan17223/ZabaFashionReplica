import { useEffect, useRef, useState } from 'react'
import { X, Star } from 'lucide-react'
import { blobUrl } from '../lib/idb'
import { useUI } from '../lib/store'

/* Image keys: "m:<file>" model photo (img/m), "<file>" studio cut-out (img/p), "#detail" = close-up. */
export function parseKey(k = '') {
  const detail = k.endsWith('#detail')
  const base = detail ? k.slice(0, -7) : k
  const m = base.startsWith('m:')
  const name = m ? base.slice(2) : base
  const photo = m && !name.startsWith('g-') // g-* are transparent studio renders
  return { detail, base, m, name, photo }
}
export function imgSrc(key, size = 800) {
  if (!key) return ''
  if (key.startsWith('data:') || key.startsWith('blob:')) return key
  const { m, name } = parseKey(key)
  return m ? `./img/m/${name}.webp` : `./img/p/${name}-${size}.webp`
}
export function PImg({ k, alt = '', className = '', sizes = '(max-width: 640px) 50vw, 25vw', eager = false, style, onLoad }) {
  const [src, setSrc] = useState(k?.startsWith('idb:') ? '' : imgSrc(k, 400))
  const [ok, setOk] = useState(false)
  const [err, setErr] = useState(false)
  useEffect(() => {
    let live = true
    if (k?.startsWith('idb:')) blobUrl(k.slice(4)).then((u) => live && setSrc(u || ''))
    else setSrc(imgSrc(k, 400))
    setErr(false)
    return () => { live = false }
  }, [k])
  const pk = parseKey(k || '')
  const srcSet = k && !pk.m && !k.startsWith('idb:') && !k.startsWith('data:') ? `${imgSrc(k, 400)} 320w, ${imgSrc(k, 800)} 640w` : undefined
  if (err) return <span role="img" aria-label={alt || 'Image unavailable'} className={`${className} grid place-items-center bg-card text-muted text-xs`} style={style}>Image unavailable</span>
  return (
    <img src={src || undefined} srcSet={srcSet} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
      fetchpriority={eager ? 'high' : 'auto'} onLoad={() => { setOk(true); onLoad?.() }} onError={() => { setErr(true); onLoad?.() }} draggable={false}
      className={`${className} transition-opacity duration-500 ${ok ? 'opacity-100' : 'opacity-0'}`} style={style} />
  )
}
/* Fills its box: photos cover the frame, packshots sit centred on a soft studio backdrop. */
export function ProductImage({ k, alt = '', eager = false, className = '', zoom = 1, sizes }) {
  const { detail, photo } = parseKey(k || '')
  const [loaded, setLoaded] = useState(false)
  const scale = (detail ? (photo ? 1.9 : 2.2) : 1) * zoom
  const origin = detail ? (photo ? '50% 34%' : '50% 55%') : '50% 50%'
  return (
    <div className={`absolute inset-0 overflow-hidden ${loaded ? '' : 'skeleton'} ${photo ? '' : 'bg-[radial-gradient(120%_90%_at_50%_35%,var(--bg),var(--card))]'} ${className}`}>
      <PImg k={k?.replace('#detail', '')} alt={alt} eager={eager} sizes={sizes} onLoad={() => setLoaded(true)}
        className={`absolute h-full w-full transition-transform duration-700 ease-out ${photo ? 'inset-0 object-cover' : 'inset-0 object-contain p-[10%] product-shadow'}`}
        style={{ transform: `scale(${scale})`, transformOrigin: origin }} />
    </div>
  )
}

export function Logo({ className = '', mono = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Zaba Fashions">
      <svg viewBox="0 0 36 36" className="h-[1.6em] w-[1.6em]" aria-hidden>
        <path d="M7 8h22L9 28h22" fill="none" stroke={mono ? 'currentColor' : '#c9a24a'} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="leading-none">
        <span className="wordmark block text-[1.15em] tracking-[.32em]">ZABA</span>
        <span className="block text-[.42em] tracking-[.48em] text-gold mt-0.5">FASHIONS</span>
      </span>
    </span>
  )
}

export function Stars({ value = 0, size = 14, onChange, label }) {
  return (
    <span className="inline-flex items-center gap-0.5" role={onChange ? 'radiogroup' : 'img'} aria-label={label || `${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1))
        const s = (
          <span className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="absolute inset-0 text-line" fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} className="text-gold" fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        )
        return onChange ? (
          <button key={i} type="button" role="radio" aria-checked={Math.round(value) === i} aria-label={`${i} star`} onClick={() => onChange(i)} className="p-1">{s}</button>
        ) : <span key={i}>{s}</span>
      })}
    </span>
  )
}

/* Side drawer / bottom sheet with focus return and Esc to close. */
export function Drawer({ open, onClose, side = 'right', title, children, width = 'max-w-md', footer }) {
  const ref = useRef(null)
  const dir = useUI((s) => s.lang) === 'en' ? 'ltr' : 'rtl'
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    setTimeout(() => ref.current?.focus(), 30)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open, onClose])
  if (!open) return null
  const realSide = side === 'bottom' ? 'bottom' : (side === 'right') === (dir === 'ltr') ? 'right' : 'left'
  const pos = realSide === 'bottom' ? 'inset-x-0 bottom-0 max-h-[92vh] rounded-t-[calc(var(--r)*1.5+12px)]'
    : `${realSide === 'right' ? 'right-0' : 'left-0'} inset-y-0 w-full ${width}`
  const anim = realSide === 'bottom' ? 'animate-[up_.32s_cubic-bezier(.2,.8,.2,1)]' : realSide === 'right' ? 'animate-[inr_.32s_cubic-bezier(.2,.8,.2,1)]' : 'animate-[inl_.32s_cubic-bezier(.2,.8,.2,1)]'
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
      <style>{'@keyframes inr{from{transform:translateX(100%)}}@keyframes inl{from{transform:translateX(-100%)}}@keyframes up{from{transform:translateY(100%)}}@keyframes fade{from{opacity:0}}'}</style>
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] animate-[fade_.25s]" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className={`absolute ${pos} ${anim} bg-bg text-ink flex flex-col shadow-2xl outline-none`}>
        {title !== undefined && (
          <div className="flex items-center justify-between gap-3 px-5 h-16 border-b border-line shrink-0">
            <div className="font-display text-xl truncate">{title}</div>
            <button onClick={onClose} className="h-11 w-11 -me-2 grid place-items-center rounded-full hover:bg-card" aria-label="Close"><X size={20} /></button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="border-t border-line p-4 shrink-0">{footer}</div>}
      </div>
    </div>
  )
}

export function Modal({ open, onClose, children, label, className = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end sm:place-items-center sm:p-6" role="dialog" aria-modal="true" aria-label={label}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative w-full ${className} bg-bg text-ink rounded-t-3xl sm:rounded-[calc(var(--r)+10px)] shadow-2xl max-h-[94vh] overflow-y-auto`}>
        <button onClick={onClose} className="absolute top-3 end-3 z-10 h-11 w-11 grid place-items-center rounded-full bg-bg/80 hover:bg-card" aria-label="Close"><X size={20} /></button>
        {children}
      </div>
    </div>
  )
}

export function Toasts() {
  const toasts = useUI((s) => s.toasts)
  return (
    <div className="fixed z-[90] top-20 inset-x-0 flex flex-col items-center gap-2 pointer-events-none px-4" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto px-4 py-3 rounded-full shadow-xl text-sm font-medium animate-[fade_.2s] ${t.kind === 'err' ? 'bg-red-600 text-white' : 'bg-ink text-bg'}`}>{t.msg}</div>
      ))}
    </div>
  )
}

export function Spinner({ className = '' }) {
  return <span className={`inline-block h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin ${className}`} aria-label="Loading" />
}

/* Reveal on scroll — one IntersectionObserver per element, no library. */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return setOn(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`${className} transition-all duration-700 ease-out ${on ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}
