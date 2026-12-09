import { useEffect, useRef, useState } from 'react'

// Opening screen for the Runway design: shutter-flash preloader → photo curtain + giant wordmark → "enter the show" → columns lift into the site.
const FLASH = ['d09-1', 'wj03-1', 'mt06-1', 'd04-1', 'wt06-1', 'mj06-1', 'd14-1', 'c05-1', 'wt01-1', 'mt08-1']
const COLS = ['d14-1', 'mj06-1', 'd09-1', 'wt06-1']
const src = (k) => `./img/m/${k}.webp`
const ease = 'cubic-bezier(.76,0,.24,1)'
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export const INTRO_KEY = 'zaba.intro.seen'
export function shouldShowIntro() {
  try { return !sessionStorage.getItem(INTRO_KEY) } catch { return true }
}

export default function Intro({ onDone, onReveal }) {
  const rm = useRef(reduced()).current
  const [phase, setPhase] = useState(rm ? 'hold' : 'load') // load → open → hold → exit
  const [pct, setPct] = useState(0)
  const [shot, setShot] = useState(0)
  const [cols, setCols] = useState(() => (innerWidth < 640 ? 2 : innerWidth < 1024 ? 3 : 4))
  const root = useRef(null)
  const par = useRef(null)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  // lock page scroll while the intro is up
  useEffect(() => {
    try { sessionStorage.setItem(INTRO_KEY, '1') } catch {}
    const r = () => setCols(innerWidth < 640 ? 2 : innerWidth < 1024 ? 3 : 4)
    addEventListener('resize', r)
    return () => removeEventListener('resize', r)
  }, [])

  // real preloading drives the counter (min 1.6s so the show is seen, max 3.5s so slow networks aren't held)
  useEffect(() => {
    if (rm) return
    const all = [...new Set([...FLASH, ...COLS])]
    let loaded = 0, raf, t0 = performance.now(), cancelled = false
    all.forEach((k) => { const i = new Image(); i.onload = i.onerror = () => { loaded++ }; i.src = src(k) })
    const tick = (t) => {
      if (cancelled) return
      const el = t - t0
      const time = Math.min(1, el / 1600)
      const real = loaded / all.length
      const p = el > 3500 ? 1 : Math.min(time, Math.max(real, time * 0.85))
      setPct(Math.round(p * 100))
      if (p >= 1 && (real >= 1 || el > 3500)) { setPhase('open'); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelled = true; cancelAnimationFrame(raf) }
  }, [])

  // camera-shutter flashes during load
  useEffect(() => {
    if (phase !== 'load') return
    const id = setInterval(() => setShot((s) => (s + 1) % FLASH.length), 150)
    return () => clearInterval(id)
  }, [phase])

  // open → hold → auto-exit
  useEffect(() => {
    if (phase === 'open') { const t = setTimeout(() => setPhase('hold'), 1500); return () => clearTimeout(t) }
    if (phase === 'hold') { const t = setTimeout(() => setPhase('exit'), rm ? 2500 : 5200); return () => clearTimeout(t) }
    if (phase === 'exit') { const r = setTimeout(() => onReveal?.(), rm ? 0 : 380); const t = setTimeout(onDone, rm ? 350 : 1400); return () => { clearTimeout(r); clearTimeout(t) } }
  }, [phase])

  // scroll / swipe / key / click = enter
  useEffect(() => {
    const enter = () => { if (phaseRef.current === 'hold' || phaseRef.current === 'open') setPhase('exit') }
    const live = () => phaseRef.current !== 'exit'
    const wheel = (e) => { if (!live()) return; e.preventDefault(); if (e.deltaY > 8) enter() }
    let y0 = null
    const ts = (e) => { y0 = e.touches[0].clientY }
    const tm = (e) => { if (!live()) return; e.preventDefault(); if (y0 != null && y0 - e.touches[0].clientY > 30) { y0 = null; enter() } }
    const key = (e) => { if (live() && ['Enter', ' ', 'ArrowDown', 'PageDown', 'Escape'].includes(e.key)) { e.preventDefault(); enter() } }
    addEventListener('wheel', wheel, { passive: false })
    addEventListener('touchstart', ts, { passive: true })
    addEventListener('touchmove', tm, { passive: false })
    addEventListener('keydown', key)
    return () => { removeEventListener('wheel', wheel); removeEventListener('touchstart', ts); removeEventListener('touchmove', tm); removeEventListener('keydown', key) }
  }, [])

  // gentle pointer parallax on the photo curtain (desktop pointers only, rAF-throttled)
  useEffect(() => {
    if (rm || !matchMedia('(hover: hover)').matches) return
    let raf = 0
    const mv = (e) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const x = (e.clientX / innerWidth - 0.5), y = (e.clientY / innerHeight - 0.5)
        if (par.current) par.current.style.transform = `translate3d(${x * -18}px, ${y * -12}px, 0) scale(1.04)`
      })
    }
    addEventListener('pointermove', mv)
    return () => { removeEventListener('pointermove', mv); cancelAnimationFrame(raf) }
  }, [])

  const opened = phase !== 'load'
  const exiting = phase === 'exit'
  const list = COLS.slice(0, cols)
  const mid = (cols - 1) / 2

  return (
    <div ref={root} role="dialog" aria-label="Welcome to Zaba Fashions" aria-modal="true"
      className={`fixed inset-0 z-[200] text-white select-none ${exiting ? 'pointer-events-none' : ''} ${rm && exiting ? 'opacity-0 transition-opacity duration-300' : ''}`}
      style={{ fontStretch: '125%' }}>

      {/* photo curtain: columns open from the centre, then lift away on exit */}
      <div ref={par} className="absolute inset-0 flex will-change-transform" style={{ transition: 'transform .4s ease-out' }}>
        {list.map((k, i) => {
          const d = Math.abs(i - mid)
          return (
            <div key={k} className="relative flex-1 overflow-hidden bg-[#0a0a0b]"
              style={{
                transform: exiting ? 'translate3d(0,-101%,0)' : 'translate3d(0,0,0)',
                willChange: 'transform',
                transition: `transform 1s ${ease} ${0.12 + i * 0.07}s`,
              }}>
              <div className="absolute inset-0"
                style={{
                  clipPath: opened ? 'inset(0% 0% 0% 0%)' : 'inset(50% 0% 50% 0%)',
                  transition: rm ? 'none' : `clip-path 1.1s ${ease} ${d * 0.09}s`,
                }}>
                <div className="absolute inset-0 intro-kb" style={{ animationDelay: `${i * -2}s` }}>
                  <img src={src(k)} alt="" className="w-full h-full object-cover" draggable="false" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/70" />
              </div>
              {i > 0 && <div className="absolute inset-y-0 start-0 w-px bg-white/15" style={{ opacity: opened ? 1 : 0, transition: 'opacity .6s .9s' }} />}
            </div>
          )
        })}
      </div>

      {/* black stage that the curtain opens out of */}
      <div className="absolute inset-0 bg-[#0a0a0b] pointer-events-none" style={{ opacity: opened ? 0 : 1, transition: `opacity .7s ${ease} .25s` }} />

      {/* shutter-flash frame (load phase) */}
      <div className="absolute inset-0 grid place-items-center pointer-events-none"
        style={{ opacity: opened ? 0 : 1, transform: opened ? 'scale(1.6)' : 'scale(1)', transition: `transform 1s ${ease}, opacity .5s ${ease} .15s` }}>
        <div className="relative w-[min(46vw,280px)] aspect-[3/4] overflow-hidden rounded-[6px]" style={{ animation: rm ? 'none' : 'introFrame 1.6s ease-out both' }}>
          {FLASH.map((k, i) => <img key={k} src={src(k)} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: i === shot ? 1 : 0 }} />)}
          <div key={shot} className="absolute inset-0 bg-white intro-flash" />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20"><div className="h-full bg-[var(--accent,#ff4d2e)]" style={{ width: `${pct}%` }} /></div>
        </div>
      </div>

      {/* chrome: brand, skip, counter, credits */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-5 start-5 sm:top-7 sm:start-8 text-[13px] font-black uppercase tracking-[.2em] intro-in" style={{ opacity: exiting ? 0 : 1, transition: 'opacity .3s' }}>
          Zaba<span className="text-[var(--accent,#ff4d2e)]">®</span>
        </div>
        <button onClick={() => setPhase('exit')} className="pointer-events-auto absolute top-4 end-4 sm:top-6 sm:end-7 h-9 px-4 rounded-full border border-white/30 text-[12px] font-semibold uppercase tracking-[.14em] hover:bg-white hover:text-black transition"
          style={{ opacity: exiting ? 0 : 1 }}>Skip</button>

        <div className="absolute bottom-4 start-5 sm:bottom-6 sm:start-8 font-black tabular-nums leading-none text-[clamp(56px,12vw,150px)] tracking-[-.04em]"
          style={{ opacity: opened ? 0 : 1, transform: opened ? 'translateY(30%)' : 'none', transition: `all .6s ${ease}` }}>
          {String(pct).padStart(3, '0')}
        </div>
        <div className="hidden sm:block absolute bottom-6 end-5 sm:bottom-8 sm:end-8 text-end text-[11px] sm:text-[12px] uppercase tracking-[.18em] text-white/70 leading-relaxed"
          style={{ opacity: opened ? 0 : 1, transition: 'opacity .4s' }}>
          Summer ’26 collection<br />Lahore · Karachi · Islamabad
        </div>
      </div>

      {/* wordmark + tagline + call to action */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 pointer-events-none">
        <div className="text-[11px] sm:text-[13px] uppercase tracking-[.35em] text-white/80 overflow-hidden">
          <span className="block" style={{ transform: opened && !exiting ? 'none' : 'translateY(110%)', transition: `transform .8s ${ease} ${exiting ? '0s' : '.55s'}` }}>The new season is here</span>
        </div>
        <h1 className="flex font-black uppercase leading-[.8] tracking-[-.05em] text-[clamp(96px,27vw,440px)] mt-2" aria-label="Zaba">
          {'ZABA'.split('').map((ch, i) => (
            <span key={i} className="block overflow-hidden pb-[.04em]" aria-hidden="true">
              <span className="block"
                style={{
                  transform: !opened ? 'translateY(105%)' : exiting ? 'translateY(-105%)' : 'none',
                  transition: `transform ${exiting ? '.6s' : '1s'} ${ease} ${exiting ? i * 0.04 : 0.35 + i * 0.08}s`,
                }}>{ch}</span>
            </span>
          ))}
        </h1>
        <div className="overflow-hidden mt-3 sm:mt-1">
          <p className="text-[clamp(18px,3vw,34px)] font-black uppercase tracking-[-.01em]"
            style={{ transform: opened && !exiting ? 'none' : 'translateY(110%)', transition: `transform .8s ${ease} ${exiting ? '0s' : '.8s'}` }}>
            Made to be <span className="text-[var(--accent,#ff4d2e)]">seen.</span>
          </p>
        </div>

        <button onClick={() => setPhase('exit')}
          className="pointer-events-auto group mt-8 sm:mt-10 relative h-14 ps-7 pe-2 rounded-full bg-white text-black font-bold text-[15px] inline-flex items-center gap-4 hover:bg-[var(--accent,#ff4d2e)] hover:text-white transition-colors"
          style={{ opacity: phase === 'hold' ? 1 : 0, transform: phase === 'hold' ? 'none' : 'translateY(16px)', transition: `opacity .6s ${ease}, transform .6s ${ease}, background-color .2s, color .2s` }}>
          <span className="absolute inset-0 rounded-full intro-ring" aria-hidden="true" />
          Enter the show
          <span className="w-10 h-10 rounded-full bg-black text-white grid place-items-center group-hover:translate-y-0.5 transition-transform">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M19 12l-7 7-7-7" /></svg>
          </span>
        </button>
      </div>

      {/* running ticker + scroll cue */}
      <div className="absolute inset-x-0 bottom-0 pointer-events-none" style={{ opacity: phase === 'hold' ? 1 : 0, transition: 'opacity .6s' }}>
        <div className="hidden sm:flex justify-center mb-5"><div className="w-px h-12 bg-white/25 overflow-hidden"><div className="w-full h-1/2 bg-white intro-scroll" /></div></div>
        <div className="border-t border-white/20 py-3 overflow-hidden backdrop-blur-sm bg-black/20">
          <div className="flex w-max intro-ticker text-[12px] sm:text-[13px] font-bold uppercase tracking-[.22em]">
            {[0, 1].map((r) => (
              <div key={r} className="flex shrink-0" aria-hidden={r === 1}>
                {['Summer ’26', 'Dresses', 'Denim', 'Tees', 'Sneakers', 'Free delivery over Rs 5,000', 'Cash on delivery', '7-day returns'].map((t) => (
                  <span key={t} className="px-6 inline-flex items-center gap-6">{t}<span className="text-[var(--accent,#ff4d2e)]">✦</span></span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
