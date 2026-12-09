import { useState } from 'react'
import { ChevronDown, Phone, Mail, MapPin, Clock, MessageCircle, Check, Heart } from 'lucide-react'
import { ProductImage } from './ui'
import ProductCard from './ProductCard'
import { SizeGuide } from './Product'
import { useAuth, useRoute, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { BRAND } from '../lib/config'

const Hero = ({ title, sub, img }) => (
  <section className="relative h-[42vh] min-h-[300px] overflow-hidden">
    <ProductImage k={img} alt="" eager className="[&_img]:kenburns" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
    <div className="relative h-full max-w-[1400px] mx-auto px-5 sm:px-6 flex flex-col justify-end pb-10 text-white">
      <h1 className="font-display text-4xl sm:text-6xl rise">{title}</h1>
      {sub && <p className="mt-3 max-w-xl text-white/80 rise" style={{ animationDelay: '.1s' }}>{sub}</p>}
    </div>
  </section>
)

export function About() {
  const go = useRoute((s) => s.go)
  return (
    <div>
      <Hero title="Made in Karachi. Worn everywhere." sub="Zaba started with a single idea: beautiful shoes that don’t hurt. Today we dress thousands of women and men across Pakistan." img="m:d10-1" />
      <section className="max-w-[1100px] mx-auto px-5 sm:px-6 py-16 grid md:grid-cols-2 gap-10 items-center">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--r)]"><ProductImage k="m:wt04-2" alt="" /></div>
        <div>
          <div className="text-xs uppercase tracking-[.2em] text-accent">Our story</div>
          <h2 className="font-display text-3xl sm:text-4xl mt-3">Comfort first. Style always.</h2>
          <p className="text-muted mt-4 leading-relaxed">Every Zaba piece is designed in our Karachi studio and tested on real feet and real days — from office mornings to mehndi nights. We work with local artisans and partner factories who share our standards.</p>
          <div className="grid grid-cols-3 gap-4 mt-8">{[['50k+', 'Happy customers'], ['120+', 'Cities delivered'], ['4.8★', 'Average rating']].map(([n, l]) => <div key={l}><div className="font-display text-3xl">{n}</div><div className="text-xs text-muted mt-1">{l}</div></div>)}</div>
          <button className="btn btn-primary mt-8" onClick={() => go('shop')}>Shop the collection</button>
        </div>
      </section>
      <p className="text-center text-xs text-muted pb-6">Figures shown are placeholders for the demo.</p>
    </div>
  )
}

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', topic: 'Order enquiry', msg: '' })
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState({})
  const ui = useUI()
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Please enter your name'
    if (!/\S+@\S+\.\S+/.test(f.email)) x.email = 'Please enter a valid email'
    if (f.msg.trim().length < 10) x.msg = 'Please write at least a sentence'
    setErr(x)
    if (!Object.keys(x).length) setSent(true)
  }
  return (
    <div>
      <Hero title="We’re here to help" sub="Questions about sizing, delivery or an order? Our team replies within a few hours." img="m:wt09-1" />
      <section className="max-w-[1200px] mx-auto px-5 sm:px-6 py-14 grid lg:grid-cols-[1fr_1.3fr] gap-10">
        <div className="grid gap-3 content-start">
          {[[MessageCircle, 'WhatsApp', BRAND.whatsapp, () => ui.open('chat')], [Phone, 'Call us', BRAND.phone], [Mail, 'Email', BRAND.email], [MapPin, 'Studio', BRAND.city], [Clock, 'Hours', 'Mon–Sat, 10am–8pm']].map(([I, h, v, fn]) => (
            <button key={h} onClick={fn} disabled={!fn} className="flex items-center gap-4 p-4 rounded-[calc(var(--r)+6px)] bg-card text-start disabled:cursor-default hover-lift">
              <span className="h-12 w-12 rounded-full bg-bg grid place-items-center shrink-0"><I size={20} className="text-accent" /></span>
              <span><span className="block text-xs text-muted">{h}</span><span className="block font-medium break-all">{v}</span></span>
            </button>
          ))}
        </div>
        <div className="rounded-[calc(var(--r)+10px)] border border-line p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-12">
              <div className="mx-auto h-16 w-16 rounded-full bg-accent text-accent-ink grid place-items-center"><Check size={30} /></div>
              <h2 className="font-display text-3xl mt-5">Message received</h2>
              <p className="text-muted mt-2">Thanks, {f.name.split(' ')[0]}. We’ll reply to {f.email} shortly.</p>
              <button className="btn btn-ghost mt-6" onClick={() => { setSent(false); setF({ name: '', email: '', topic: 'Order enquiry', msg: '' }) }}>Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4">
              <h2 className="font-display text-3xl">Send us a message</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <label><span className="label">Name</span><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />{err.name && <span className="text-xs text-red-600">{err.name}</span>}</label>
                <label><span className="label">Email</span><input className="field" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />{err.email && <span className="text-xs text-red-600">{err.email}</span>}</label>
              </div>
              <label><span className="label">Topic</span><select className="field" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{['Order enquiry', 'Sizing help', 'Returns & exchange', 'Wholesale', 'Something else'].map((x) => <option key={x}>{x}</option>)}</select></label>
              <label><span className="label">Message</span><textarea className="field min-h-36" value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} />{err.msg && <span className="text-xs text-red-600">{err.msg}</span>}</label>
              <button className="btn btn-primary !min-h-12">Send message</button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}

const FAQS = [
  ['Orders & delivery', [['How long does delivery take?', 'Karachi orders arrive the next working day. Lahore, Islamabad and Rawalpindi take 2 days; other cities 2–4 working days.'], ['How much is delivery?', 'Free on orders over Rs 5,000. Otherwise a flat Rs 250 anywhere in Pakistan.'], ['Can I track my order?', 'Yes — use “Track order” at the top of any page with the order ID from your confirmation email, or send it to us on WhatsApp.']]],
  ['Payments', [['Which payment methods do you accept?', 'Cash on delivery, debit/credit cards, JazzCash, Easypaisa and bank transfer.'], ['Is cash on delivery available everywhere?', 'Yes, nationwide.']]],
  ['Returns & exchange', [['What is your return policy?', 'Return or exchange any unworn item within 7 days of delivery, with tags and original packaging. We collect from your door.'], ['When will I get my refund?', 'Within 5 working days of the item reaching us.']]],
  ['Sizing', [['How do I find my size?', 'Each product has a size guide next to the size buttons. If you are between sizes, we recommend going one size up.']]],
]
export function Faq() {
  const arg = useRoute((s) => s.arg)
  const [open, setOpen] = useState('0-0')
  const [guide, setGuide] = useState(arg === 'sizes')
  return (
    <div>
      <Hero title="Help & FAQs" sub="Quick answers to the questions we hear most." img="m:mt08-2" />
      <section className="max-w-[860px] mx-auto px-5 sm:px-6 py-14">
        <button className="btn btn-ghost mb-8" onClick={() => setGuide(true)}>Open the size guide</button>
        {FAQS.map(([h, qs], i) => (
          <div key={h} className="mb-8">
            <h2 className="font-display text-2xl mb-2">{h}</h2>
            {qs.map(([q, a], j) => {
              const id = `${i}-${j}`
              return (
                <div key={q} className="border-b border-line">
                  <button className="w-full flex justify-between items-center py-4 text-start font-medium gap-4" onClick={() => setOpen(open === id ? null : id)} aria-expanded={open === id}>{q}<ChevronDown size={18} className={`shrink-0 transition-transform ${open === id ? 'rotate-180' : ''}`} /></button>
                  <div className={`grid transition-all duration-300 ${open === id ? 'grid-rows-[1fr] pb-4' : 'grid-rows-[0fr]'}`}><p className="overflow-hidden text-muted leading-relaxed">{a}</p></div>
                </div>
              )
            })}
          </div>
        ))}
      </section>
      <SizeGuide open={guide} onClose={() => setGuide(false)} group="women" />
    </div>
  )
}

export function Wishlist() {
  const C = useCatalog()
  const wish = useAuth((s) => s.wish)
  const variant = useUI((s) => s.variant)
  const go = useRoute((s) => s.go)
  const list = C.products.filter((p) => wish.includes(p.id))
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="font-display text-4xl sm:text-5xl">Wishlist <span className="text-muted text-2xl">({list.length})</span></h1>
      {list.length ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 mt-8">{list.map((p) => <ProductCard key={p.id} p={p} name={C.name(p)} cat={C.catName(C.catOf(p))} rating={C.rating(p.id)} look={variant} />)}</div>
      ) : (
        <div className="text-center py-20">
          <div className="mx-auto h-20 w-20 rounded-full bg-card grid place-items-center"><Heart size={30} className="text-muted" /></div>
          <p className="font-display text-2xl mt-5">Nothing saved yet</p>
          <p className="text-muted mt-2">Tap the heart on any product to save it for later.</p>
          <button className="btn btn-primary mt-6" onClick={() => go('shop', 'new')}>Explore new in</button>
        </div>
      )}
    </div>
  )
}

const POL = {
  returns: ['Returns & exchange', 'm:wj07-2', ['Return or exchange any unworn item within 7 days of delivery, with tags and original packaging.', 'Start a return from your account, by email, or on WhatsApp with your order ID. We collect from your address.', 'Refunds are sent by bank transfer within 5 working days of the item reaching us. Sale items can be exchanged for another size.']],
  shipping: ['Shipping & delivery', 'm:mj06-2', ['Karachi: next working day. Lahore, Islamabad, Rawalpindi: 2 working days. Other cities: 2–4 working days.', 'Free delivery on orders over Rs 5,000; otherwise Rs 250 flat.', 'Every order is confirmed by phone or WhatsApp before dispatch, and you receive a tracking update at each step.']],
  privacy: ['Privacy policy', 'm:wt03-1', ['We collect only what we need to deliver your order: name, contact details, address and order history.', 'Card payments are handled by our payment partners; we never store full card numbers.', 'We never sell your data. You can ask us to delete your account at any time.']],
  terms: ['Terms & conditions', 'm:mt05-1', ['Prices are in Pakistani rupees; other currencies are estimates and you are charged in PKR.', 'Orders are confirmed before dispatch. We may cancel orders that cannot be confirmed.', 'Colours may vary slightly between screens and the actual product.']],
}
export function Policy() {
  const arg = useRoute((s) => s.arg)
  const [title, img, paras] = POL[arg] || POL.returns
  return (
    <div>
      <Hero title={title} img={img} />
      <div className="max-w-2xl mx-auto px-5 py-14 grid gap-5 text-[17px] leading-relaxed">{paras.map((p) => <p key={p}>{p}</p>)}</div>
    </div>
  )
}
