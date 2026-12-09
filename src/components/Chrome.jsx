import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, ShoppingBag, User, Heart, Menu, Sun, Moon, Globe, X, ArrowRight, Phone, Mail, MapPin, Truck, RotateCcw, ShieldCheck, Banknote, Command, Layers } from 'lucide-react'
import { Drawer, Logo, PImg } from './ui'
import { cartTotals, useAuth, useCart, useDB, useRoute, useUI } from '../lib/store'
import { useCatalog, search } from '../lib/catalog'
import { useMoney, CURRENCIES } from '../lib/money'
import { useT, LANGS, loc } from '../lib/i18n'
import { BRAND, SHOW_SWITCHER, VARIANTS } from '../lib/config'

const Instagram = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
const Facebook = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14 2c-3.2 0-4 2.4-4 4v2.5H7.5V12H10v10h4V12h2.7l.4-3.5H14z" /></svg>

export function useCartCount() {
  const lines = useCart((s) => s.lines)
  return lines.reduce((a, l) => a + l.qty, 0)
}

export function Prefs({ compact = false }) {
  const ui = useUI()
  return (
    <div className={`flex items-center ${compact ? 'gap-1' : 'gap-2'}`}>
      <label className="relative inline-flex items-center">
        <Globe size={15} className="absolute start-2 pointer-events-none opacity-70" />
        <select aria-label="Language" value={ui.lang} onChange={(e) => ui.set({ lang: e.target.value })} className="h-9 ps-7 pe-2 rounded-full bg-transparent border border-line text-sm appearance-none cursor-pointer">
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      <select aria-label="Currency" value={ui.currency} onChange={(e) => ui.set({ currency: e.target.value })} className="h-9 px-3 rounded-full bg-transparent border border-line text-sm appearance-none cursor-pointer">
        {CURRENCIES.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
      </select>
      <button aria-label={ui.theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'} onClick={() => ui.set({ theme: ui.theme === 'dark' ? 'light' : 'dark' })}
        className="h-9 w-9 grid place-items-center rounded-full border border-line">
        {ui.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </div>
  )
}

export function Announcement() {
  const a = useDB((s) => s.settings.announcement)
  const lang = useUI((s) => s.lang)
  const text = loc(a, lang)
  return (
    <div className="bg-ink text-bg text-xs overflow-hidden h-8 flex items-center" aria-label={text}>
      <div className="marquee whitespace-nowrap" aria-hidden>
        {Array.from({ length: 6 }).map((_, i) => <span key={i} className="px-8">{text}</span>)}
      </div>
    </div>
  )
}

/* Header with three looks; same functions everywhere. */
export function Header() {
  const t = useT()
  const ui = useUI()
  const go = useRoute((s) => s.go)
  const route = useRoute((s) => s.name)
  const user = useAuth((s) => s.user)
  const count = useCartCount()
  const C = useCatalog()
  const [scrolled, setScrolled] = useState(false)
  const [mega, setMega] = useState(null)
  useEffect(() => {
    const on = () => setScrolled(scrollY > 24)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ui.open('search') } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
  const v = ui.variant
  const overHero = route === 'home' && !scrolled && v !== 'bazaar'
  const icons = (
    <div className="flex items-center gap-0.5">
      <button onClick={() => ui.open('search')} className="h-11 px-3 grid grid-flow-col items-center gap-2 rounded-full hover:bg-ink/5" aria-label={t('search')}>
        <Search size={19} />{v === 'runway' && <span className="hidden lg:inline-flex items-center gap-1 text-xs text-muted border border-line rounded px-1.5 py-0.5"><Command size={11} />K</span>}
      </button>
      <button onClick={() => (user ? go('account') : ui.open('auth', { authMode: 'signin' }))} className="h-11 w-11 hidden sm:grid place-items-center rounded-full hover:bg-ink/5" aria-label={t('account')}><User size={19} /></button>
      <button onClick={() => go('account')} className="h-11 w-11 hidden md:grid place-items-center rounded-full hover:bg-ink/5" aria-label={t('wishlist')}><Heart size={19} /></button>
      <button data-basket-target onClick={() => ui.open('cart')} className="relative h-11 w-11 grid place-items-center rounded-full hover:bg-ink/5" aria-label={`${t('basket')} (${count})`}>
        <ShoppingBag size={19} />
        {count > 0 && <span className="absolute top-1 end-0.5 h-5 min-w-5 px-1 rounded-full bg-accent text-accent-ink text-[11px] font-bold grid place-items-center">{count}</span>}
      </button>
    </div>
  )
  const groups = C.groups
  const nav = (
    <nav className="hidden lg:flex items-center gap-1" aria-label="Main" onMouseLeave={() => setMega(null)}>
      {groups.map((g) => (
        <button key={g.id} onMouseEnter={() => setMega(g.id)} onFocus={() => setMega(g.id)} onClick={() => go('shop', g.id)}
          className={`h-11 px-3 text-[15px] ${v === 'atelier' ? 'tracking-[.12em] uppercase text-[12px]' : ''} hover:opacity-70`}>{loc(g.name, ui.lang)}</button>
      ))}
      <button onClick={() => go('shop', 'sale')} className={`h-11 px-3 text-[15px] text-accent ${v === 'atelier' ? 'tracking-[.12em] uppercase text-[12px]' : ''}`}>{t('sale')}</button>
      <button onClick={() => go('track')} className={`h-11 px-3 text-[15px] ${v === 'atelier' ? 'tracking-[.12em] uppercase text-[12px]' : ''} hover:opacity-70`}>{t('track')}</button>
      {mega && (
        <div className="absolute inset-x-0 top-full bg-bg text-ink border-y border-line shadow-xl animate-[fade_.2s]">
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-[220px_1fr] gap-10">
            <div>
              <div className="font-display text-3xl">{loc(groups.find((g) => g.id === mega)?.name, ui.lang)}</div>
              <button onClick={() => { go('shop', mega); setMega(null) }} className="mt-3 text-sm inline-flex items-center gap-1 underline underline-offset-4">{t('seeAll')} <ArrowRight size={14} className="rtl:rotate-180" /></button>
            </div>
            <div className="grid grid-cols-5 gap-4">
              {C.cats.filter((c) => c.group === mega).map((c) => (
                <button key={c.id} onClick={() => { go('shop', c.id); setMega(null) }} className="group text-start">
                  <div className="aspect-square bg-card rounded-[var(--r)] p-4"><PImg k={c.cover} className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-500" /></div>
                  <div className="text-sm mt-2">{C.catName(c)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
  const base = `sticky top-0 z-50 transition-colors duration-300 ${overHero ? 'bg-transparent text-white' : 'bg-bg/85 backdrop-blur-xl text-ink border-b border-line'}`
  return (
    <header className={base} style={overHero && v === 'runway' ? { color: 'var(--ink)' } : undefined}>
      {v === 'atelier' ? (
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 h-[72px] grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-2">
            <button className="lg:hidden h-11 w-11 grid place-items-center -ms-2" onClick={() => ui.open('menu')} aria-label="Menu"><Menu size={22} /></button>
            {nav}
          </div>
          <button onClick={() => go('home')} className="text-[22px]" aria-label="Home"><Logo /></button>
          <div className="flex justify-end items-center gap-2"><div className="hidden xl:block"><Prefs compact /></div>{icons}</div>
        </div>
      ) : v === 'runway' ? (
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <button className="lg:hidden h-11 w-11 grid place-items-center -ms-2" onClick={() => ui.open('menu')} aria-label="Menu"><Menu size={22} /></button>
          <button onClick={() => go('home')} className="text-[19px]" aria-label="Home"><Logo /></button>
          <div className="flex-1 flex justify-center">{nav}</div>
          <div className="hidden xl:block"><Prefs compact /></div>
          {icons}
        </div>
      ) : (
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 h-[76px] flex items-center gap-4">
          <button className="lg:hidden h-11 w-11 grid place-items-center -ms-2" onClick={() => ui.open('menu')} aria-label="Menu"><Menu size={22} /></button>
          <button onClick={() => go('home')} className="text-[21px]" aria-label="Home"><Logo /></button>
          <button onClick={() => ui.open('search')} className="hidden md:flex flex-1 max-w-md mx-auto items-center gap-2 h-11 px-4 rounded-full bg-card text-muted text-sm"><Search size={16} />{t('searchPh')}</button>
          <div className="flex-1 md:flex-none" />
          <div className="hidden xl:block"><Prefs compact /></div>
          {icons}
        </div>
      )}
      {v === 'bazaar' && <div className="hidden lg:block border-t border-line"><div className="relative max-w-[1400px] mx-auto px-6 flex justify-center">{nav}</div></div>}
    </header>
  )
}

export function MobileMenu() {
  const t = useT()
  const ui = useUI()
  const go = useRoute((s) => s.go)
  const user = useAuth((s) => s.user)
  const C = useCatalog()
  const nav = (r, a) => { ui.close(); go(r, a) }
  return (
    <Drawer open={ui.panel === 'menu'} onClose={ui.close} side="left" title={<Logo />} width="max-w-sm">
      <div className="p-5 grid gap-6">
        <Prefs />
        {C.groups.map((g) => (
          <div key={g.id}>
            <button className="font-display text-2xl" onClick={() => nav('shop', g.id)}>{loc(g.name, ui.lang)}</button>
            <div className="flex flex-wrap gap-2 mt-3">{C.cats.filter((c) => c.group === g.id).map((c) => <button key={c.id} className="chip" onClick={() => nav('shop', c.id)}>{C.catName(c)}</button>)}</div>
          </div>
        ))}
        <div className="grid gap-1 border-t border-line pt-4">
          <button className="text-start min-h-11 text-accent font-semibold" onClick={() => nav('shop', 'sale')}>{t('sale')}</button>
          <button className="text-start min-h-11" onClick={() => nav('track')}>{t('track')}</button>
          <button className="text-start min-h-11" onClick={() => (user ? nav('account') : ui.open('auth', { authMode: 'signin' }))}>{user ? t('account') : t('signIn')}</button>
          <button className="text-start min-h-11" onClick={() => nav('admin')}>Admin panel</button>
        </div>
      </div>
    </Drawer>
  )
}

/* ⌘K search: results update as you type, open quick view directly (fewer clicks). */
export function SearchPalette() {
  const t = useT()
  const ui = useUI()
  const go = useRoute((s) => s.go)
  const money = useMoney()
  const C = useCatalog()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef(null)
  const res = useMemo(() => search(C.products, q, C.name, (p) => C.catName(C.catOf(p))).slice(0, 8), [q, C])
  useEffect(() => { if (ui.panel === 'search') { setQ(''); setTimeout(() => input.current?.focus(), 30) } }, [ui.panel])
  useEffect(() => setI(0), [q])
  if (ui.panel !== 'search') return null
  const pick = (p) => { ui.set({ panel: null, quick: p.id }) }
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center p-3 sm:pt-[12vh]" role="dialog" aria-modal="true" aria-label={t('search')}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={ui.close} />
      <div className="relative w-full max-w-2xl bg-bg rounded-[calc(var(--r)+12px)] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-line">
          <Search size={20} className="text-muted" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPh')} className="flex-1 h-16 bg-transparent outline-none text-lg"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(res.length - 1, i + 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(0, i - 1)) }
              if (e.key === 'Enter' && res[i]) pick(res[i])
              if (e.key === 'Escape') ui.close()
            }} />
          <button onClick={ui.close} className="h-10 w-10 grid place-items-center" aria-label="Close"><X size={18} /></button>
        </div>
        {!q && (
          <div className="p-4">
            <div className="text-xs text-muted mb-2">Popular</div>
            <div className="flex flex-wrap gap-2">{['heels', 'black', 'dress', 'sneakers', 'coat', 'sandals'].map((s) => <button key={s} className="chip" onClick={() => setQ(s)}>{s}</button>)}</div>
            <div className="text-xs text-muted mt-5 mb-2">{t('shopByCategory')}</div>
            <div className="flex flex-wrap gap-2">{C.cats.map((c) => <button key={c.id} className="chip" onClick={() => { ui.close(); go('shop', c.id) }}>{C.catName(c)}</button>)}</div>
          </div>
        )}
        {q && (
          <ul className="max-h-[60vh] overflow-y-auto p-2" role="listbox">
            {res.map((p, k) => (
              <li key={p.id} role="option" aria-selected={k === i}>
                <button onMouseEnter={() => setI(k)} onClick={() => pick(p)} className={`w-full flex items-center gap-3 p-2 rounded-[calc(var(--r)+2px)] text-start ${k === i ? 'bg-card' : ''}`}>
                  <div className="h-14 w-12 bg-card rounded-md p-1 shrink-0"><PImg k={p.images[0]} className="h-full w-full object-contain" /></div>
                  <div className="flex-1 min-w-0"><div className="truncate">{C.name(p)}</div><div className="text-xs text-muted">{C.catName(C.catOf(p))}</div></div>
                  <span className="price text-sm">{money(p.price)}</span>
                </button>
              </li>
            ))}
            {!res.length && <li className="p-6 text-center text-muted">No matches for “{q}”.</li>}
          </ul>
        )}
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
  const v = ui.variant
  return (
    <footer className={`mt-24 ${v === 'bazaar' ? 'bg-[var(--indigo)] text-[#f6ead9]' : 'bg-ink text-bg'}`}>
      {v === 'bazaar' && <div className="ajrak h-6" aria-hidden />}
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[[Truck, `${t('freeDelivery')} Rs 5,000`], [Banknote, t('cod2')], [RotateCcw, t('returns')], [ShieldCheck, t('secure')]].map(([I, s]) => (
            <div key={s} className="flex items-center gap-3 opacity-90"><I size={20} className="text-gold shrink-0" />{s}</div>
          ))}
        </div>
      </div>
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="text-2xl"><Logo /></div>
          <p className="opacity-70 mt-4 max-w-sm text-[15px]">{t('newsletter')}</p>
          <form className="flex gap-2 mt-3 max-w-sm" onSubmit={(e) => { e.preventDefault(); if (/\S+@\S+\.\S+/.test(email)) { ui.toast('Subscribed — watch your inbox'); setEmail('') } else ui.toast('Enter a valid email', 'err') }}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder={t('email')} aria-label={t('email')}
              className="flex-1 h-11 px-4 rounded-full bg-white/10 border border-white/15 placeholder:text-white/50 text-[16px] outline-none focus:border-gold" />
            <button className="h-11 px-5 rounded-full bg-gold text-[#120f0a] font-semibold">{t('subscribe')}</button>
          </form>
          <div className="flex gap-2 mt-6">
            <a href={BRAND.instagram} target="_blank" rel="noreferrer" className="h-11 w-11 grid place-items-center rounded-full border border-white/20 hover:border-gold" aria-label="Instagram"><Instagram size={18} /></a>
            <a href={BRAND.facebook} target="_blank" rel="noreferrer" className="h-11 w-11 grid place-items-center rounded-full border border-white/20 hover:border-gold" aria-label="Facebook"><Facebook size={18} /></a>
          </div>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3 text-gold">{t('shop')}</div>
          <ul className="grid gap-2 text-[15px] opacity-80">{C.cats.slice(0, 7).map((c) => <li key={c.id}><button className="hover:opacity-100 hover:underline" onClick={() => go('shop', c.id)}>{C.catName(c)}</button></li>)}</ul>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3 text-gold">{t('help')}</div>
          <ul className="grid gap-2 text-[15px] opacity-80">
            <li><button className="hover:underline" onClick={() => go('track')}>{t('track')}</button></li>
            <li><button className="hover:underline" onClick={() => go('account')}>{t('myOrders')}</button></li>
            <li><button className="hover:underline" onClick={() => go('policy', 'returns')}>Returns & exchange</button></li>
            <li><button className="hover:underline" onClick={() => go('policy', 'privacy')}>Privacy policy</button></li>
            <li><button className="hover:underline" onClick={() => go('policy', 'terms')}>Terms & conditions</button></li>
            <li><button className="hover:underline" onClick={() => ui.open('chat')}>WhatsApp assistant</button></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3 text-gold">{t('contact')}</div>
          <ul className="grid gap-3 text-[15px] opacity-80">
            <li className="flex gap-2"><Phone size={16} className="mt-1 shrink-0" />{BRAND.phone}</li>
            <li className="flex gap-2"><Mail size={16} className="mt-1 shrink-0" /><span className="break-all">{BRAND.email}</span></li>
            <li className="flex gap-2"><MapPin size={16} className="mt-1 shrink-0" />{BRAND.city}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 py-5 flex flex-wrap gap-3 justify-between text-xs opacity-60">
          <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
          <span>Demo build · sample catalogue photos and reviews · 3D models CC-BY Khronos Group, Shopify</span>
          <button className="underline" onClick={() => go('admin')}>Admin</button>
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
    <div className="fixed z-[56] bottom-4 start-4">
      {open && (
        <div className="mb-2 p-2 rounded-2xl bg-bg border border-line shadow-2xl grid gap-1 w-56 animate-[fade_.2s]">
          <div className="px-2 pt-1 pb-2 text-xs text-muted">Design variant</div>
          {VARIANTS.map((v) => (
            <button key={v.id} onClick={() => { ui.set({ variant: v.id }); setOpen(false); window.scrollTo({ top: 0 }) }} aria-pressed={ui.variant === v.id}
              className={`text-start px-3 py-2 rounded-xl ${ui.variant === v.id ? 'bg-ink text-bg' : 'hover:bg-card'}`}>
              <div className="text-sm font-semibold">{v.name}</div><div className="text-xs opacity-70">{v.note}</div>
            </button>
          ))}
        </div>
      )}
      <button onClick={() => setOpen(!open)} className="h-11 px-4 rounded-full bg-ink text-bg shadow-xl text-sm font-semibold inline-flex items-center gap-2" aria-expanded={open}>
        <Layers size={16} />{VARIANTS.find((v) => v.id === ui.variant)?.name}
      </button>
    </div>
  )
}
