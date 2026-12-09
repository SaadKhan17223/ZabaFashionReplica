// Colour-variant helpers. Products created in the admin before variants existed
// (only images/stock/colors) are treated as having one variant.

export function variantsOf(p) {
  if (!p) return []
  if (p.variants?.length) return p.variants
  const c = p.colors?.[0] || { name: 'Default', hex: '#999' }
  return [{ id: 'default', name: c.name, hex: c.hex, images: p.images || [], stock: p.stock || {} }]
}

export function getVariant(p, vid) {
  const vs = variantsOf(p)
  return vs.find((v) => v.id === vid) || vs[0]
}

export const stockFor = (p, vid, size) => getVariant(p, vid)?.stock?.[size] ?? 0

export const variantStock = (v) => Object.values(v?.stock || {}).reduce((a, b) => a + b, 0)

export const totalStock = (p) => variantsOf(p).reduce((a, v) => a + variantStock(v), 0)

/** Sizes that are in stock in at least one colour. */
export const sizesInStock = (p) => (p?.sizes || []).filter((s) => variantsOf(p).some((v) => (v.stock?.[s] ?? 0) > 0))

/** Route arg "zb-001-c-black" → { id: 'zb-001', vid: 'black' } */
export function parseProductArg(arg = '') {
  const i = arg.indexOf('-c-')
  return i < 0 ? { id: arg, vid: null } : { id: arg.slice(0, i), vid: arg.slice(i + 3) }
}
export const productArg = (id, vid) => (vid && vid !== 'default' ? `${id}-c-${vid}` : id)
