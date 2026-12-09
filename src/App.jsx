import { lazy, Suspense, useEffect, useState } from 'react'
import Intro, { shouldShowIntro } from './components/Intro'
import { useRoute, useUI } from './lib/store'
import { LANGS } from './lib/i18n'
import { Header, Footer, Announcement, MobileMenu, SearchPalette, VariantSwitcher, MobileTabBar } from './components/Chrome'
import { CartDrawer, BasketPeek } from './components/Cart'
import { Toasts, Spinner } from './components/ui'
import { idle } from './lib/perf'

// Each screen is its own small chunk, loaded on demand.
const Homes = {
  atelier: lazy(() => import('./variants/atelier/Home')),
  runway: lazy(() => import('./variants/runway/Home')),
  bazaar: lazy(() => import('./variants/bazaar/Home')),
}
const Catalog = lazy(() => import('./components/Catalog'))
const ProductPage = lazy(() => import('./components/Product').then((m) => ({ default: m.ProductPage })))
const QuickView = lazy(() => import('./components/Product'))
const Checkout = lazy(() => import('./components/Checkout'))
const WhatsApp = lazy(() => import('./components/WhatsApp'))
const Admin = lazy(() => import('./admin/Admin'))
const PagesMod = () => import('./components/Pages')
const About = lazy(() => PagesMod().then((m) => ({ default: m.About })))
const Contact = lazy(() => PagesMod().then((m) => ({ default: m.Contact })))
const Faq = lazy(() => PagesMod().then((m) => ({ default: m.Faq })))
const Wishlist = lazy(() => PagesMod().then((m) => ({ default: m.Wishlist })))
const Policy = lazy(() => PagesMod().then((m) => ({ default: m.Policy })))
const AccountMod = () => import('./components/Account')
const AuthModal = lazy(() => AccountMod().then((m) => ({ default: m.AuthModal })))
const AccountPage = lazy(() => AccountMod().then((m) => ({ default: m.AccountPage })))
const TrackPage = lazy(() => AccountMod().then((m) => ({ default: m.TrackPage })))
const Mailbox = lazy(() => AccountMod().then((m) => ({ default: m.Mailbox })))

const Fallback = () => <div className="min-h-[60vh] grid place-items-center"><Spinner className="text-muted" /></div>

export default function App() {
  const { variant, theme, lang, quick, panel } = useUI()
  const { name, arg } = useRoute()

  useEffect(() => {
    const h = document.documentElement
    h.dataset.variant = variant
    h.dataset.theme = theme
    h.lang = lang
    h.dir = LANGS.find((l) => l.id === lang)?.dir || 'ltr'
  }, [variant, theme, lang])
  useEffect(() => { idle(() => { import('./components/Product'); import('./components/Catalog') }) }, [])
  // per-page titles (product pages set their own)
  useEffect(() => {
    const T = { home: 'Zaba Fashions — Shoes, Clothing & Accessories', shop: 'Shop', checkout: 'Checkout', track: 'Track your order', account: 'My account', wishlist: 'Wishlist', about: 'About us', contact: 'Contact us', faq: 'Help & FAQs', policy: 'Policies' }
    if (name !== 'product') document.title = name === 'home' || !T[name] ? T.home : `${T[name]} | Zaba Fashions`
  }, [name])

  const [intro, setIntro] = useState(() => variant === 'runway' && name === 'home' && shouldShowIntro())
  const [run, setRun] = useState(0)
  const [held, setHeld] = useState(intro)
  useEffect(() => { const h = () => { scrollTo({ top: 0 }); setHeld(true); setIntro(true); setRun((r) => r + 1) }; addEventListener('zaba:intro', h); return () => removeEventListener('zaba:intro', h) }, [])
  const endIntro = () => setIntro(false)

  if (name === 'admin') return <Suspense fallback={<Fallback />}><Admin /><Toasts /></Suspense>

  const Home = Homes[variant] || Homes.atelier
  const pages = { shop: Catalog, product: ProductPage, checkout: Checkout, track: TrackPage, account: AccountPage, wishlist: Wishlist, about: About, contact: Contact, faq: Faq, policy: Policy }
  const Page = pages[name] || Home
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] btn btn-primary">Skip to content</a>
      {name !== 'checkout' && <Announcement />}
      <Header />
      <main id="main" className={`min-h-[70vh] ${held ? 'intro-hold' : ''}`}><Suspense fallback={<Fallback />}><div key={`${name}:${arg}:${run}`} className="page-in"><Page /></div></Suspense></main>
      <Footer />
      <MobileMenu />
      <SearchPalette />
      <CartDrawer />
      <BasketPeek />
      <VariantSwitcher />
      <MobileTabBar />
      <Toasts />
      {intro && <Intro onReveal={() => setHeld(false)} onDone={endIntro} />}
      <Suspense fallback={null}>
        {quick && <QuickView />}
        {panel === 'auth' && <AuthModal />}
        {panel === 'mail' && <Mailbox />}
        <WhatsApp />
      </Suspense>
    </>
  )
}
