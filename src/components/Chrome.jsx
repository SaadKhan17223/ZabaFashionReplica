import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, ShoppingBag, User, Heart, Menu, Sun, Moon, Globe, X, ArrowRight, Phone, Mail, MapPin, Truck, RotateCcw, ShieldCheck, Banknote, Layers, Home as HomeIcon, LayoutGrid, ChevronRight, Clock } from 'lucide-react'
import { Drawer, Logo, ProductImage } from './ui'
import { useAuth, useCart, useDB, useRoute, useUI } from '../lib/store'
import { useCatalog, search } from '../lib/catalog'
import { useMoney, CURRENCIES } from '../lib/money'
import { useT, LANGS, loc } from '../lib/i18n'
import { BRAND, SHOW_SWITCHER, VARIANTS } from '../lib/config'

const Instagram = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
const Facebook = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14 2c-3.2 0-4 2.4-4 4v2.5H7.5V12H10v10h4V12h2.7l.4-3.5H14z" /></svg>
const TikTok = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .8.1V9.1a6.3 6.3 0 1 0 5.5 6.3V8.6a7.7 7.7 0 0 0 4.4 1.4V6.6a4.4 4.4 0 0 1-4.4-4.6z" /></svg>

export function useCartCount() { return useCart((s) => s.lines.reduce((a, l) => a + l.qty, 0)) }

export function Prefs({ compact = false, light = false }) {
  const ui = useUI()
  const b = light ? 'border-white/30' : 'border-line'
  return (
    <div className={`flex items-center ${compact ? 'gap-1' : 'gap-2'}`}>
      <label className="relative inline-flex items-center">
        <Globe size={14} className="absolute start-2.5 pointer-events-none opacity-70" />
        <select aria-label="Language" value={ui.lang} onChange={(e) => ui.set({ lang: e.target.value })} className={`h-9 ps-7 pe-2 rounded-full bg-transparent border ${b} text-[13px] appearance-none cursor-pointer`}>
          {LANGS.map((l) => <option key={l.id} value={l.id} className="text-black">{l.name}</option>)}
        </select>
      </label>
      <select aria-label="Currency" value={ui.currency} onChange={(e) => ui.set({ currency: e.target.value })} className={`h-9 px-3 rounded-full bg-transparent border ${b} text-[13px] appearance-none cursor-pointer`}>
        {CURRENCIES.map((c) => <option key={c.id} value={c.id} className="text-black">{c.id}</option>)}
      </select>
      <button aria-label={ui.theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'} onClick={() => ui.set({ theme: ui.theme === 'dark' ? 'light' : 'dark' })} className={`h-9 w-9 grid place-items-center rounded-full border ${b}`}>
        {ui.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </div>
  )
}

/* Rotating announcement bar */
export function Announcement() {
  const a = useDB((s) => s.settings.announcement)
  const lang = useUI((s) => s.lang)
  const go = useRoute((s) => s.go)
  const msgs = [loc(a, lang), 'Free delivery on orders over Rs 5,000', 'Cash on delivery nationwide · 7-day easy returns', 'New: the Summer Edit has landed']
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % msgs.length), 3800); return () => clearInterval(t) }, [msgs.length])
  return (
    <div className="bg-ink text-bg text-[12.5px] h-9 relative overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 h-full flex items-center justify-between gap-4">
        <span className="hidden md:inline opacity-70">{BRAND.phone}</span>
        <button onClick={() => go('shop', 'sale')} className="relative flex-1 h-full overflow-hidden" aria-live="polite">
          {msgs.map((m, k) => (
            <span key={k} className={`absolute inset-0 grid place-items-center transition-all duration-500 ${k === i ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>{m}</span>
          ))}
        </button>
        <span className="hidden md:inline"><button className="opacity-70 hover:opacity-100" onClick={() => go('track')}>Track order</button></span>
      </div>
    </div>
  )
}

function useHeaderScroll() {
  const [s, setS] = useState({ scrolled: false, hidden: false })
  useEffect(() => {
    let last = scrollY, raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = scrollY, d = y - last
        if (Math.abs(d) < 6) return
        setS({ scrolled: y > 30, hidden: y > 420 && d > 0 })
        last = y
      })
    }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return s
}

/* Header — same features on every design, different look */
export function Header() {
  const t = useT()
  const ui = useUI()
  const go = useRoute((s) => s.go)
  const route = useRoute((s) => s.name)
  const user = useAuth((s) => s.user)
  const wish = useAuth((s) => s.wish.length)
  const count = useCartCount()
  const C = useCatalog()
  const { scrolled, hidden } = useHeaderScroll()
  const [mega, setMega] = useState(null)
  const timer = useRef(null)
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ui.open('search') } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
  useEffect(() => setMega(null), [route])
  useEffect(() => { const h = () => { clearTimeout(timer.current); setMega(null) }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h) }, [])
  const v = ui.variant
  const over = route === 'home' && !scrolled && !mega && v === 'atelier'
  const openMega = (id) => { clearTimeout(timer.current); setMega(id) }
  const closeMega = () => { timer.current = setTimeout(() => setMega(null), 140) }

  const navItem = (label, onClick, id, accent) => (
    <button key={label} onMouseEnter={() => (id ? openMega(id) : closeMega())} onFocus={() => id && openMega(id)} onClick={onClick}
      className={`relative h-full px-3.5 text-[14px] font-medium ${v === 'atelier' ? 'uppercase tracking-[.16em] text-[11.5px]' : ''} ${accent ? 'text-accent' : ''} after:absolute after:start-3.5 after:end-3.5 after:bottom-0 after:h-[2px] after:bg-current after:scale-x-0 hover:after:scale-x-100 after:transition-transform ${mega === id && id ? 'after:scale-x-100' : ''}`}>
      {label}
    </button>
  )
  const nav = (
    <nav className="hidden lg:flex items-stretch h-full" aria-label="Main" onMouseLeave={closeMega}>
      {navItem(t('newIn'), () => go('shop', 'new'))}
      {C.groups.map((g) => navItem(loc(g.name, ui.lang), () => go('shop', g.id), g.id))}
      {navItem(t('sale'), () => go('shop', 'sale'), null, true)}
    </nav>
  )
  const icons = (
    <div className="flex items-center">
      <button onClick={() => ui.open('search')} className="h-11 w-11 grid place-items-center rounded-full hover:bg-ink/5" aria-label={t('search')}><Search size={20} /></button>
      <button onClick={() => (user ? go('account') : ui.open('auth', { authMode: 'signin' }))} className="h-11 w-11 hidden sm:grid place-items-center rounded-full hover:bg-ink/5" aria-label={t('account')}><User size={20} /></button>
      <button onClick={() => go('wishlist')} className="relative h-11 w-11 hidden sm:grid place-items-center rounded-full hover:bg-ink/5" aria-label={`${t('wishlist')} (${wish})`}>
        <Heart size={20} />{wish > 0 && <span className="absolute top-1.5 end-1 h-4 min-w-4 px-1 rounded-full bg-ink text-bg text-[10px] font-bold grid place-items-center">{wish}</span>}
      </button>
      <button data-basket-target onClick={() => ui.open('cart')} className="relative h-11 w-11 grid place-items-center rounded-full hover:bg-ink/5" aria-label={`${t('basket')} (${count})`}>
        <ShoppingBag size={20} />{count > 0 && <span className="absolute top-1 end-0.5 h-5 min-w-5 px-1 rounded-full bg-accent text-accent-ink text-[11px] font-bold grid place-items-center">{count}</span>}
      </button>
    </div>
  )
  const megaGroup = C.groups.find((g) => g.id === mega)
  const megaCats = C.cats.filter((c) => c.group === mega)
  const feat = mega ? C.inCat(mega).filter((p) => p.tags.includes('trending')).slice(0, 2) : []
  return (
    <header className={`sticky top-0 z-50 transition-[transform,background-color,color] duration-300 ${hidden && !mega ? '-translate-y-full' : ''} ${over ? 'bg-transparent text-white' : 'bg-bg/90 backdrop-blur-xl text-ink border-b border-line'}`}>
      <div className={`relative max-w-[1400px] mx-auto px-4 sm:px-6 ${v === 'atelier' ? 'h-[72px] grid grid-cols-[1fr_auto_1fr]' : 'h-[68px] flex'} items-center gap-4`}>
        {v === 'atelier' ? (
          <>
            <div className="flex items-center h-full"><button className="lg:hidden h-11 w-11 grid place-items-center -ms-2" onClick={() => ui.open('menu')} aria-label="Menu"><Menu size={22} /></button>{nav}</div>
            <button onClick={() => go('home')} className="text-[22px]" aria-label="Zaba Fashions home"><Logo mono={over} /></button>
            <div className="flex justify-end items-center gap-2"><div className="hidden xl:block"><Prefs compact light={over} /></div>{icons}</div>
          </>
        ) : (
          <>
            <button className="lg:hidden h-11 w-11 grid place-items-center -ms-2" onClick={() => ui.open('menu')} aria-label="Menu"><Menu size={22} /></button>
            <button onClick={() => go('home')} className="text-[20px]" aria-label="Zaba Fashions home"><Logo /></button>
            {v === 'bazaar' ? (
              <button onClick={() => ui.open('search')} className="hidden md:flex flex-1 max-w-md mx-auto items-center gap-2 h-11 px-4 rounded-full bg-card text-muted text-sm hover:ring-1 hover:ring-line"><Search size={16} />Search dresses, denim, heels…</button>
            ) : <div className="flex-1 flex justify-center h-full">{nav}</div>}
            {v === 'bazaar' && <div className="flex-1 md:hidden" />}
            <div className="hidden xl:block"><Prefs compact /></div>
            {icons}
          </>
        )}
      </div>
      {v === 'bazaar' && <div className="hidden lg:block border-t border-line h-12"><div className="max-w-[1400px] mx-auto px-6 flex justify-center h-full">{nav}</div></div>}
      {megaGroup && (
        <div className="absolute inset-x-0 top-full bg-bg text-ink border-y border-line shadow-2xl animate-[fade_.2s]" onMouseEnter={() => openMega(mega)} onMouseLeave={closeMega}>
          <style>{'@keyframes fade{from{opacity:0}}'}</style>
          <div className="max-w-[1400px] mx-auto px-6 py-8 grid grid-cols-[200px_1fr_1.3fr] gap-10">
            <div>
              <div className="text-xs uppercase tracking-[.2em] text-muted">Shop</div>
              <ul className="mt-3 grid gap-2.5">
                <li><button className="font-display text-xl link-u" onClick={() => go('shop', mega)}>All {megaGroup.name.en}</button></li>
                {megaCats.map((c) => <li key={c.id}><button className="text-[15px] link-u" onClick={() => go('shop', c.id)}>{C.catName(c)}</button></li>)}
                <li><button className="text-[15px] text-accent link-u" onClick={() => go('shop', 'sale')}>Sale</button></li>
              </ul>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {megaCats.slice(0, 3).map((c) => (
                <button key={c.id} onClick={() => go('shop', c.id)} className="group text-start">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--r)] bg-card"><ProductImage k={c.cover} alt="" className="[&_img]:group-hover:scale-105" /></div>
                  <div className="text-sm mt-2 font-medium">{C.catName(c)}</div>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {feat.map((p) => (
                <button key={p.id} onClick={() => go('product', p.id)} className="group relative aspect-[4/5] overflow-hidden rounded-[var(--r)] bg-card text-start">
                  <ProductImage k={p.images[0]} alt="" className="[&_img]:group-hover:scale-105" />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 to-transparent text-white"><div className="text-[11px] uppercase tracking-wider opacity-80">Trending</div><div className="text-sm font-medium">{C.name(p)}</div></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

/* Bottom tab bar on phones — one tap to the things people use most */
export function MobileTabBar() {
  const go = useRoute((s) => s.go)
  const route = useRoute((s) => s.name)
  const ui = useUI()
  const count = useCartCount()
  const wish = useAuth((s) => s.wish.length)
  if (route === 'checkout') return null
  const items = [['home', 'Home', HomeIcon, () => go('home')], ['shop', 'Shop', LayoutGrid, () => go('shop')], ['search', 'Search', Search, () => ui.open('search')], ['wishlist', 'Saved', Heart, () => go('wishlist'), wish], ['cart', 'Bag', ShoppingBag, () => ui.open('cart'), count]]
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-[53] bg-bg/95 backdrop-blur-xl border-t border-line pb-[env(safe-area-inset-bottom)]" aria-label="Quick">
      <div className="grid grid-cols-5 h-16">
        {items.map(([id, label, I, fn, n]) => (
          <button key={id} onClick={fn} {...(id === 'cart' ? { 'data-basket-target': true } : {})} className={`relative flex flex-col items-center justify-center gap-1 text-[11px] ${route === id ? 'text-ink font-semibold' : 'text-muted'}`}>
            <span className="relative"><I size={21} />{n > 0 && <span className="absolute -top-1.5 -end-2.5 h-4 min-w-4 px-1 rounded-full bg-accent text-accent-ink text-[10px] font-bold grid place-items-center">{n}</span>}</span>{label}
          </button>
        ))}
      </div>
    </nav>
  )
}

export function MobileMenu() {
  const t = useT()
  const ui = useUI()
  const go = useRoute((s) => s.go)
  const user = useAuth((s) => s.user)
  const C = useCatalog()
  const [g, setG] = useState(null)
  const nav = (r, a) => { ui.close(); go(r, a) }
  return (
    <Drawer open={ui.panel === 'menu'} onClose={ui.close} side="left" title={<Logo />} width="max-w-[360px]">
      <div className="p-4 grid gap-4">
        <div className="grid grid-cols-2 gap-2">
          {C.groups.map((x) => (
            <button key={x.id} onClick={() => setG(g === x.id ? null : x.id)} className={`relative aspect-[4/3] overflow-hidden rounded-[calc(var(--r)+4px)] text-start ${g === x.id ? 'ring-2 ring-ink' : ''}`}>
              <ProductImage k={x.cover} alt="" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <span className="absolute bottom-2 start-3 text-white font-semibold">{loc(x.name, ui.lang)}</span>
            </button>
          ))}
        </div>
        {g && (
          <ul className="grid rounded-[calc(var(--r)+4px)] border border-line divide-y divide-line">
            <li><button className="w-full flex justify-between items-center p-3.5 font-semibold" onClick={() => nav('shop', g)}>Shop all<ChevronRight size={16} className="rtl:rotate-180" /></button></li>
            {C.cats.filter((c) => c.group === g).map((c) => <li key={c.id}><button className="w-full flex justify-between items-center p-3.5" onClick={() => nav('shop', c.id)}>{C.catName(c)}<ChevronRight size={16} className="rtl:rotate-180 text-muted" /></button></li>)}
          </ul>
        )}
        <div className="grid">
          {[[t('newIn'), () => nav('shop', 'new')], [t('sale'), () => nav('shop', 'sale'), true], [t('track'), () => nav('track')], [user ? t('account') : `${t('signIn')} / ${t('signUp')}`, () => (user ? nav('account') : ui.open('auth', { authMode: 'signin' }))], ['Help & FAQs', () => nav('faq')], ['Contact us', () => nav('contact')]].map(([l, fn, a]) => (
            <button key={l} onClick={fn} className={`text-start min-h-12 border-b border-line ${a ? 'text-accent font-semibold' : ''}`}>{l}</button>
          ))}
        </div>
        <Prefs />
      </div>
    </Drawer>
  )
}

/* Visual search overlay: live results with photos, trending and recent searches */
export function SearchPalette() {
  const t = useT()
  const ui = useUI()
  const go = useRoute((s) => s.go)
  const money = useMoney()
  const C = useCatalog()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const [recent, setRecent] = useState(() => { try { return JSON.parse(localStorage.getItem('zaba.searches') || '[]') } catch { return [] } })
  const input = useRef(null)
  const res = useMemo(() => search(C.products, q, C.name, (p) => C.catName(C.catOf(p))).slice(0, 8), [q, C])
  useEffect(() => { if (ui.panel === 'search') { setQ(''); setTimeout(() => input.current?.focus(), 30) } }, [ui.panel])
  useEffect(() => setI(0), [q])
  if (ui.panel !== 'search') return null
  const remember = (s) => { const r = [s, ...recent.filter((x) => x !== s)].slice(0, 5); setRecent(r); try { localStorage.setItem('zaba.searches', JSON.stringify(r)) } catch { /* */ } }
  const pick = (p) => { if (q) remember(q); ui.set({ panel: null }); go('product', p.id) }
  const trending = C.byTag('trending').slice(0, 4)
  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={t('search')}>
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={ui.close} />
      <div className="relative bg-bg text-ink shadow-2xl animate-[drop_.3s_cubic-bezier(.2,.8,.2,1)] max-h-[92vh] overflow-y-auto">
        <style>{'@keyframes drop{from{transform:translateY(-30px);opacity:0}}'}</style>
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 h-20 border-b border-line">
            <Search size={22} className="text-muted" />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="What are you looking for?" className="flex-1 h-full bg-transparent outline-none focus-visible:outline-none text-xl sm:text-2xl font-display"
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(res.length - 1, i + 1)) }
                if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(0, i - 1)) }
                if (e.key === 'Enter' && res[i]) pick(res[i])
                if (e.key === 'Escape') ui.close()
              }} />
            {q && <button onClick={() => setQ('')} className="text-sm text-muted">Clear</button>}
            <button onClick={ui.close} className="h-11 w-11 grid place-items-center rounded-full hover:bg-card" aria-label="Close"><X size={20} /></button>
          </div>
          {!q ? (
            <div className="py-6 grid md:grid-cols-[1fr_2fr] gap-8">
              <div className="grid gap-6 content-start">
                {recent.length > 0 && <div><div className="text-xs uppercase tracking-wider text-muted mb-2">Recent</div><div className="flex flex-wrap gap-2">{recent.map((s) => <button key={s} className="chip" onClick={() => setQ(s)}><Clock size={13} />{s}</button>)}</div></div>}
                <div><div className="text-xs uppercase tracking-wider text-muted mb-2">Popular searches</div><div className="flex flex-wrap gap-2">{['maxi dress', 'black', 'denim shorts', 'heels', 'oversized tee', 'beanie', 'aviators'].map((s) => <button key={s} className="chip" onClick={() => setQ(s)}>{s}</button>)}</div></div>
                <div><div className="text-xs uppercase tracking-wider text-muted mb-2">Categories</div><div className="flex flex-wrap gap-2">{C.cats.map((c) => <button key={c.id} className="chip" onClick={() => { ui.close(); go('shop', c.id) }}>{C.catName(c)}</button>)}</div></div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-muted mb-2">Trending now</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {trending.map((p) => (
                    <button key={p.id} onClick={() => pick(p)} className="group text-start">
                      <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--r)] bg-card"><ProductImage k={p.images[0]} alt="" className="[&_img]:group-hover:scale-105" /></div>
                      <div className="text-sm mt-2 line-clamp-1">{C.name(p)}</div><div className="text-sm price font-semibold">{money(p.price)}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6">
              <div className="text-sm text-muted mb-3">{res.length ? `${res.length} results for “${q}”` : `No results for “${q}”. Try “dress”, “denim” or “heels”.`}</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="listbox">
                {res.map((p, k) => (
                  <button key={p.id} role="option" aria-selected={k === i} onMouseEnter={() => setI(k)} onClick={() => pick(p)} className={`group text-start rounded-[calc(var(--r)+4px)] p-1.5 ${k === i ? 'bg-card' : ''}`}>
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--r)] bg-card"><ProductImage k={p.images[0]} alt="" /></div>
                    <div className="text-sm mt-2 line-clamp-1">{C.name(p)}</div>
                    <div className="text-xs text-muted">{C.catName(C.catOf(p))}</div>
                    <div className="text-sm price font-semibold">{money(p.price)}</div>
                  </button>
                ))}
              </div>
              {res.length > 0 && <button className="btn btn-ghost mt-5" onClick={() => { remember(q); ui.set({ panel: null, query: q }); go('shop', 'search') }}>See all results <ArrowRight size={16} className="rtl:rotate-180" /></button>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function Footer() {
  const t = useT()
  const go = useRoute((s) => s.go)
  const ui = useUI()
  const C = useCatalog()
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const year = new Date().getFullYear()
  const v = ui.variant
  const col = (title, items) => (
    <div>
      <div className="text-[13px] font-semibold tracking-wide mb-4">{title}</div>
      <ul className="grid gap-2.5 text-[14px] opacity-75">{items.map(([l, fn]) => <li key={l}><button className="link-u text-start" onClick={fn}>{l}</button></li>)}</ul>
    </div>
  )
  return (
    <footer className={`mt-20 pb-16 lg:pb-0 ${v === 'bazaar' ? 'bg-[#2a1d15] text-[#f7ecdf]' : 'bg-[#0f0e0d] text-[#f2eee8]'}`}>
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
          {[[Truck, 'Free delivery', 'On orders over Rs 5,000'], [Banknote, 'Cash on delivery', 'Pay when it arrives'], [RotateCcw, 'Easy returns', '7-day exchange & returns'], [ShieldCheck, 'Secure checkout', 'Your data is protected']].map(([I, h, s]) => (
            <div key={h} className="flex items-center gap-3"><span className="h-11 w-11 shrink-0 rounded-full bg-white/10 grid place-items-center"><I size={19} className="text-[#cfa957]" /></span><div><div className="font-semibold">{h}</div><div className="opacity-60 text-xs">{s}</div></div></div>
          ))}
        </div>
      </div>
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <div className="text-2xl"><Logo /></div>
          <p className="opacity-70 mt-4 max-w-sm text-[15px] leading-relaxed">Shoes, clothing and accessories from Karachi — designed for everyday confidence and delivered across Pakistan.</p>
          <div className="mt-6 text-sm font-semibold">Join the list — get 15% off your first order</div>
          {done ? <p className="mt-3 text-sm text-[#cfa957]">You’re in. Check your inbox for WELCOME15.</p> : (
            <form className="flex gap-2 mt-3 max-w-sm" onSubmit={(e) => { e.preventDefault(); if (/\S+@\S+\.\S+/.test(email)) { setDone(true); setEmail('') } else ui.toast('Enter a valid email address', 'err') }}>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Your email address" aria-label="Email address"
                className="flex-1 min-w-0 h-12 px-4 rounded-full bg-white/10 border border-white/15 placeholder:text-white/45 text-[16px] outline-none focus:border-[#cfa957]" />
              <button className="h-12 px-5 rounded-full bg-[#cfa957] text-[#120f0a] font-semibold hover:brightness-110">Subscribe</button>
            </form>
          )}
          <div className="flex gap-2 mt-6">
            {[[BRAND.instagram, 'Instagram', Instagram], [BRAND.facebook, 'Facebook', Facebook], ['https://www.tiktok.com', 'TikTok', TikTok]].map(([h, l, I]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer" className="h-11 w-11 grid place-items-center rounded-full border border-white/20 hover:border-[#cfa957] hover:text-[#cfa957] transition" aria-label={l}><I /></a>
            ))}
          </div>
        </div>
        {col('Shop', [[t('newIn'), () => go('shop', 'new')], ...C.groups.map((g) => [loc(g.name, ui.lang), () => go('shop', g.id)]), [t('sale'), () => go('shop', 'sale')]])}
        {col('Customer care', [['Track your order', () => go('track')], ['Shipping & delivery', () => go('policy', 'shipping')], ['Returns & exchange', () => go('policy', 'returns')], ['Size guide', () => go('faq', 'sizes')], ['FAQs', () => go('faq')], ['My account', () => go('account')]])}
        <div>
          <div className="text-[13px] font-semibold tracking-wide mb-4">Get in touch</div>
          <ul className="grid gap-3 text-[14px] opacity-80">
            <li className="flex gap-2.5"><Phone size={16} className="mt-0.5 shrink-0" />{BRAND.phone}</li>
            <li className="flex gap-2.5"><Mail size={16} className="mt-0.5 shrink-0" /><span className="break-all">{BRAND.email}</span></li>
            <li className="flex gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0" />{BRAND.city}</li>
            <li className="flex gap-2.5"><Clock size={16} className="mt-0.5 shrink-0" />Mon–Sat, 10am–8pm</li>
          </ul>
          <div className="flex flex-wrap gap-2 mt-5">
            <button className="text-[13px] px-4 h-10 rounded-full border border-white/20 hover:border-white" onClick={() => go('contact')}>Contact us</button>
            <button className="text-[13px] px-4 h-10 rounded-full border border-white/20 hover:border-white" onClick={() => go('about')}>About Zaba</button>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 py-5 flex flex-wrap gap-x-6 gap-y-3 items-center justify-between text-[13px]">
          <span className="opacity-70">Copyright © {year} Bidec Solutions Private Limited. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Payment methods">
            {['COD', 'VISA', 'Mastercard', 'JazzCash', 'Easypaisa'].map((p) => <span key={p} className="px-2.5 h-7 grid place-items-center rounded bg-white/10 text-[11px] font-semibold tracking-wide opacity-80">{p}</span>)}
          </div>
          <div className="flex gap-4 opacity-70">
            <button className="link-u" onClick={() => go('policy', 'privacy')}>Privacy</button>
            <button className="link-u" onClick={() => go('policy', 'terms')}>Terms</button>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* Client demo only (main branch): compare the three designs live. */
export function VariantSwitcher() {
  const ui = useUI()
  const [open, setOpen] = useState(false)
  if (!SHOW_SWITCHER) return null
  return (
    <div className="fixed z-[56] bottom-20 lg:bottom-5 start-4">
      {open && (
        <div className="mb-2 p-2 rounded-2xl bg-bg text-ink border border-line shadow-2xl grid gap-1 w-56">
          <div className="px-2 pt-1 pb-2 text-xs text-muted">Design concept</div>
          {VARIANTS.map((x) => (
            <button key={x.id} onClick={() => { ui.set({ variant: x.id }); setOpen(false); window.scrollTo({ top: 0 }) }} aria-pressed={ui.variant === x.id}
              className={`text-start px-3 py-2 rounded-xl ${ui.variant === x.id ? 'bg-ink text-bg' : 'hover:bg-card'}`}>
              <div className="text-sm font-semibold">{x.name}</div><div className="text-xs opacity-70">{x.note}</div>
            </button>
          ))}
          <button onClick={() => { ui.set({ variant: 'runway' }); location.hash = ''; setOpen(false); setTimeout(() => dispatchEvent(new Event('zaba:intro')), 50) }}
            className="text-start px-3 py-2 rounded-xl hover:bg-card border-t border-line mt-1 text-sm font-semibold">▶ Replay opening screen</button>
        </div>
      )}
      <button onClick={() => setOpen(!open)} className="h-11 px-4 rounded-full bg-ink text-bg shadow-xl text-sm font-semibold inline-flex items-center gap-2" aria-expanded={open}>
        <Layers size={16} />{VARIANTS.find((x) => x.id === ui.variant)?.name}
      </button>
    </div>
  )
}
