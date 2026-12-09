import { useMemo, useState } from 'react'
import { ThumbsUp, BadgeCheck } from 'lucide-react'
import { Stars } from './ui'
import { useAuth, useDB, useUI } from '../lib/store'
import { useT } from '../lib/i18n'

const SUBS = ['comfort', 'quality', 'fit', 'value']

export default function Reviews({ productId }) {
  const t = useT()
  const all = useDB((s) => s.reviews)
  const orders = useDB((s) => s.orders)
  const addReview = useDB((s) => s.addReview)
  const vote = useDB((s) => s.voteReview)
  const user = useAuth((s) => s.user)
  const ui = useUI()
  const [sort, setSort] = useState('recent')
  const [filter, setFilter] = useState(0)
  const [writing, setWriting] = useState(false)
  const [form, setForm] = useState({ rating: 0, sub: { comfort: 0, quality: 0, fit: 0, value: 0 }, title: '', body: '' })
  const [voted, setVoted] = useState({})

  const list = useMemo(() => all.filter((r) => r.productId === productId), [all, productId])
  const avg = list.length ? list.reduce((a, r) => a + r.rating, 0) / list.length : 0
  const hist = [5, 4, 3, 2, 1].map((s) => ({ s, n: list.filter((r) => r.rating === s).length }))
  const subAvg = SUBS.map((k) => ({ k, v: list.length ? list.reduce((a, r) => a + (r.sub?.[k] || r.rating), 0) / list.length : 0 }))
  const shown = list.filter((r) => !filter || r.rating === filter)
    .sort((a, b) => (sort === 'helpful' ? b.helpful - a.helpful : sort === 'low' ? a.rating - b.rating : b.createdAt - a.createdAt))
  const bought = user && orders.some((o) => o.customer.email === user.email && o.items.some((l) => l.productId === productId))

  const submit = (e) => {
    e.preventDefault()
    if (!form.rating) return ui.toast('Choose a star rating', 'err')
    if (form.body.trim().length < 10) return ui.toast('Tell us a little more (10+ characters)', 'err')
    addReview({ productId, author: user.name, email: user.email, rating: form.rating, sub: Object.fromEntries(SUBS.map((k) => [k, form.sub[k] || form.rating])), title: form.title.trim() || 'Review', body: form.body.trim(), verified: !!bought })
    setWriting(false)
    setForm({ rating: 0, sub: { comfort: 0, quality: 0, fit: 0, value: 0 }, title: '', body: '' })
    ui.toast('Thanks — your review is live')
  }

  return (
    <section aria-label={t('reviews')}>
      <div className="grid sm:grid-cols-[200px_1fr] gap-6 items-start">
        <div>
          <div className="font-display text-5xl leading-none">{avg ? avg.toFixed(1) : '–'}</div>
          <Stars value={avg} size={16} />
          <div className="text-sm text-muted mt-1">{list.length} {t('reviews').toLowerCase()}</div>
          <div className="mt-4 grid gap-2">
            {subAvg.map(({ k, v }) => (
              <div key={k} className="text-xs">
                <div className="flex justify-between text-muted"><span>{t(k)}</span><span>{v ? v.toFixed(1) : '–'}</span></div>
                <div className="h-1.5 rounded-full bg-card mt-1"><div className="h-full rounded-full bg-gold" style={{ width: `${(v / 5) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="grid gap-1.5 mb-4">
            {hist.map(({ s, n }) => (
              <button key={s} onClick={() => setFilter(filter === s ? 0 : s)} aria-pressed={filter === s}
                className={`flex items-center gap-3 text-sm rounded-md px-1 ${filter === s ? 'bg-card' : ''}`}>
                <span className="w-8 text-muted">{s}★</span>
                <span className="flex-1 h-2 rounded-full bg-card overflow-hidden"><span className="block h-full bg-ink" style={{ width: `${list.length ? (n / list.length) * 100 : 0}%` }} /></span>
                <span className="w-6 text-end text-muted">{n}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <select className="field !w-auto !min-h-10 text-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('sortBy')}>
              <option value="recent">Most recent</option><option value="helpful">Most helpful</option><option value="low">Lowest rated</option>
            </select>
            <button className="btn btn-ghost !min-h-10 text-sm" onClick={() => (user ? setWriting(true) : ui.open('auth', { authMode: 'signin' }))}>{t('writeReview')}</button>
          </div>
        </div>
      </div>

      {writing && (
        <form onSubmit={submit} className="mt-6 p-4 rounded-[calc(var(--r)+6px)] border border-line grid gap-3">
          <div><span className="label">Overall rating</span><Stars value={form.rating} size={26} onChange={(v) => setForm({ ...form, rating: v })} /></div>
          <div className="grid grid-cols-2 gap-2">
            {SUBS.map((k) => (
              <div key={k}><span className="label">{t(k)}</span><Stars value={form.sub[k]} size={18} onChange={(v) => setForm({ ...form, sub: { ...form.sub, [k]: v } })} /></div>
            ))}
          </div>
          <label><span className="label">Title</span><input className="field" maxLength={80} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label><span className="label">Your review</span><textarea className="field min-h-24" maxLength={1000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
          <div className="flex gap-2"><button className="btn btn-primary">{t('submit')}</button><button type="button" className="btn btn-ghost" onClick={() => setWriting(false)}>Cancel</button></div>
        </form>
      )}

      <ul className="mt-6 divide-y divide-line">
        {shown.map((r) => (
          <li key={r.id} className="py-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Stars value={r.rating} size={13} />
              <span className="font-semibold text-sm">{r.title}</span>
            </div>
            <p className="text-[15px] mt-1.5 leading-relaxed">{r.body}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted flex-wrap">
              <span>{r.author}</span>
              {r.verified && <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><BadgeCheck size={13} />{t('verified')}</span>}
              <span>{new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <button className="inline-flex items-center gap-1 min-h-8 hover:text-ink disabled:opacity-50" disabled={voted[r.id]} onClick={() => { vote(r.id); setVoted({ ...voted, [r.id]: 1 }) }}>
                <ThumbsUp size={13} /> {t('helpful')} ({r.helpful})
              </button>
              {r.demo && <span className="opacity-60">sample review</span>}
            </div>
          </li>
        ))}
        {!shown.length && <li className="py-6 text-sm text-muted">No reviews yet — be the first.</li>}
      </ul>
    </section>
  )
}
