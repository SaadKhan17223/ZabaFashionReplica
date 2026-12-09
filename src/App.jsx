import { lazy, Suspense, useEffect } from 'react'
import { useRoute, useUI } from './lib/store'
import { LANGS } from './lib/i18n'
import { Header, Footer, Announcement, MobileMenu, SearchPalette, VariantSwitcher } from './components/Chrome'
import { CartDrawer, BasketPeek } from './components/Cart'
import { Toasts, Spinner } from './components/ui'
import { idle } from './lib/perf'

// Each screen is its own small chunk; 3D, try-on, map, PDF and admin load only when used.
const Homes = {
  atelier: lazy(() => import('./variants/atelier/Home')),
  runway: lazy(() => import('./variants/runway/Home')),
  bazaar: lazy(() => import('./variants/bazaar/Home')),
}
const Catalog = lazy(() => import('./components/Catalog'))
const Policy = lazy(() => import('./components/Catalog').then((m) => ({ default: m.Policy })))
const Checkout = lazy(() => import('./components/Checkout'))
const QuickView = lazy(() => import('./components/QuickView'))
const TryOn = lazy(() => import('./components/TryOn'))
const WhatsApp = lazy(() => import('./components/WhatsApp'))
const Admin = lazy(() => import('./admin/Admin'))
const AccountMod = () => import('./components/Account')
const AuthModal = lazy(() => AccountMod().then((m) => ({ default: m.AuthModal })))
const AccountPage = lazy(() => AccountMod().then((m) => ({ default: m.AccountPage })))
const TrackPage = lazy(() => AccountMod().then((m) => ({ default: m.TrackPage })))
const Mailbox = lazy(() => AccountMod().then((m) => ({ default: m.Mailbox })))

const Fallback = () => <div className="min-h-[60vh] grid place-items-center"><Spinner className="text-muted" /></div>

export default function App() {
  const { variant, theme, lang, quick, tryOn, panel } = useUI()
  const { name, arg } = useRoute()

  useEffect(() => {
    const h = document.documentElement
    h.dataset.variant = variant
    h.dataset.theme = theme
    h.lang = lang
    h.dir = LANGS.find((l) => l.id === lang)?.dir || 'ltr'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(h).getPropertyValue('--bg').trim())
  }, [variant, theme, lang])
  // deep link: #product-zb-004 opens its quick view
  useEffect(() => { if (name === 'product' && arg) useUI.setState({ quick: arg }) }, [name, arg])
  // warm up the likely next chunks when the browser is idle
  useEffect(() => { idle(() => { import('./components/QuickView'); import('./components/Catalog') }) }, [])

  if (name === 'admin') return <Suspense fallback={<Fallback />}><Admin /><Toasts /></Suspense>

  const Home = Homes[variant] || Homes.atelier
  const page = { shop: <Catalog />, checkout: <Checkout />, track: <TrackPage />, account: <AccountPage />, policy: <Policy /> }[name] || <Home />
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] btn btn-primary">Skip to content</a>
      {variant !== 'runway' && <Announcement />}
      <Header />
      <main id="main" className="min-h-[70vh]"><Suspense fallback={<Fallback />}>{page}</Suspense></main>
      <Footer />
      <MobileMenu />
      <SearchPalette />
      <CartDrawer />
      <BasketPeek />
      <VariantSwitcher />
      <Toasts />
      <Suspense fallback={null}>
        {quick && <QuickView />}
        {tryOn && <TryOn />}
        {(panel === 'auth') && <AuthModal />}
        {(panel === 'mail') && <Mailbox />}
        <WhatsApp />
      </Suspense>
    </>
  )
}
