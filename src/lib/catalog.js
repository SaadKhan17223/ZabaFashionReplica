import { useMemo } from 'react'
import { useDB, useUI } from './store'
import { loc } from './i18n'
import { totalStock, variantsOf } from './variants'

// Round-robin by category so lists don't show eight dresses in a row.
function mix(list, catOf) {
  const buckets = {}
  list.forEach((p) => (buckets[p.category] ||= []).push(p))
  const order = Object.keys(buckets).sort((a, b) => (catOf({ category: a })?.order ?? 0) - (catOf({ category: b })?.order ?? 0))
  const out = []
  for (let i = 0; out.length < list.length; i++) order.forEach((k) => buckets[k][i] && out.push(buckets[k][i]))
  return out
}

export function useCatalog() {
  const products = useDB((s) => s.products)
  const categories = useDB((s) => s.categories)
  const groups = useDB((s) => s.groups)
  const reviews = useDB((s) => s.reviews)
  const lang = useUI((s) => s.lang)
  return useMemo(() => {
    const cats = [...categories].sort((a, b) => a.order - b.order)
    const catOf = (p) => cats.find((c) => c.id === p.category)
    const groupOf = (p) => catOf(p)?.group || 'clothing'
    const live = products.filter((p) => p.active !== false)
    const stats = {}
    reviews.forEach((r) => { const s = (stats[r.productId] ||= { sum: 0, count: 0 }); s.sum += r.rating; s.count++ })
    const rating = (id) => { const s = stats[id]; return s ? { avg: s.sum / s.count, count: s.count } : { avg: 0, count: 0 } }
    return {
      products: live, all: products, cats, groups, catOf, groupOf, rating,
      name: (p) => loc(p.name, lang), catName: (c) => loc(c?.name, lang),
      byTag: (t) => mix(live.filter((p) => p.tags?.includes(t)), catOf),
      inCat: (id) => live.filter((p) => p.category === id || catOf(p)?.group === id),
      stockOf: totalStock,
    }
  }, [products, categories, groups, reviews, lang])
}

export function search(products, q, nameOf, catName) {
  const t = q.trim().toLowerCase()
  if (!t) return []
  const words = t.split(/\s+/)
  return products
    .map((p) => {
      const hay = `${nameOf(p)} ${p.name.en} ${p.category} ${catName(p)} ${p.sku} ${(p.tags || []).join(' ')} ${variantsOf(p).map((v) => v.name).join(' ')}`.toLowerCase()
      const score = words.reduce((a, w) => a + (hay.includes(w) ? (hay.startsWith(w) ? 3 : 2) : -5), 0)
      return { p, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p)
}
