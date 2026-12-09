import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, ArrowUp, ArrowDown, Upload, FileSpreadsheet, Box, Copy, Check, X } from 'lucide-react'
import { Drawer, PImg, Spinner } from '../components/ui'
import { useDB, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { fmt } from '../lib/money'
import { putBlob } from '../lib/idb'
import { removeBackground, fileToImage, resizeToBlob } from './cutout'

const TRYON = [['feet', 'Feet (shoes)'], ['wrist', 'Wrist (watches, bracelets)'], ['face', 'Face (eyewear)'], ['head', 'Head (hats)'], ['top', 'Upper body (tops)'], ['coat', 'Upper body, long (outerwear)'], ['dress', 'Full body (dresses)'], ['skirt', 'Waist down (skirts, trousers)'], ['', 'No try-on']]
const money = (v) => fmt(v)

/* ---------------- Products ---------------- */
export function Products({ onStudio }) {
  const C = useCatalog()
  const del = useDB((s) => s.deleteProduct)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [edit, setEdit] = useState(null)
  const [arm, setArm] = useState(null) // two-tap delete (browser confirm dialogs are blocked in previews)
  const list = C.all.filter((p) => (!cat || p.category === cat) && (!q || `${p.name.en} ${p.sku}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div>
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48"><Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" /><input className="field !ps-9" placeholder="Search name or SKU" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="field !w-auto" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{C.cats.map((c) => <option key={c.id} value={c.id}>{c.name.en}</option>)}</select>
        <button className="btn btn-primary" onClick={() => setEdit({ name: { en: '' }, desc: { en: '' }, category: C.cats[0]?.id, price: 0, compareAt: null, sizes: ['One size'], stock: { 'One size': 10 }, images: [], tags: ['new'], active: true, model: null, sku: `ZB${Date.now().toString().slice(-5)}` })}><Plus size={16} />Add product</button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-card text-muted text-xs"><tr><th className="text-start p-3">Product</th><th className="text-start p-3">Category</th><th className="text-end p-3">Price</th><th className="text-end p-3">Stock</th><th className="text-start p-3">3D</th><th className="p-3" /></tr></thead>
          <tbody>
            {list.map((p) => {
              const stock = C.stockOf(p)
              return (
                <tr key={p.id} className="border-t border-line">
                  <td className="p-3"><div className="flex items-center gap-3"><div className="h-12 w-10 bg-card rounded p-0.5 shrink-0"><PImg k={p.images[0]} className="h-full w-full object-contain" /></div><div><div className="font-medium">{p.name.en}</div><div className="text-xs text-muted">{p.sku}{p.active === false ? ' · hidden' : ''}</div></div></div></td>
                  <td className="p-3 whitespace-nowrap">{C.catName(C.catOf(p)) || <span className="text-red-500">missing</span>}</td>
                  <td className="p-3 text-end price">{money(p.price)}</td>
                  <td className={`p-3 text-end tabular-nums ${stock < 5 ? 'text-accent font-semibold' : ''}`}>{stock}</td>
                  <td className="p-3"><button onClick={() => onStudio(p.id)} className={`text-xs px-2 py-1 rounded-full inline-flex items-center gap-1 whitespace-nowrap ${p.model ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-card'}`}><Box size={12} />{p.model ? (p.model.generated ? 'Generated' : 'Original') : 'From photo'}</button></td>
                  <td className="p-3 text-end whitespace-nowrap">
                    <button className="h-9 w-9 inline-grid place-items-center rounded-full hover:bg-card" onClick={() => setEdit(p)} aria-label="Edit"><Pencil size={15} /></button>
                    {arm === p.id
                      ? <button className="h-9 px-3 rounded-full bg-red-600 text-white text-xs" onClick={() => { del(p.id); setArm(null) }}>Delete?</button>
                      : <button className="h-9 w-9 inline-grid place-items-center rounded-full hover:bg-card text-red-500" onClick={() => { setArm(p.id); setTimeout(() => setArm(null), 3000) }} aria-label="Delete"><Trash2 size={15} /></button>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {edit && <ProductForm initial={edit} onClose={() => setEdit(null)} onStudio={onStudio} />}
    </div>
  )
}

function ProductForm({ initial, onClose, onStudio }) {
  const C = useCatalog()
  const save = useDB((s) => s.saveProduct)
  const toast = useUI((s) => s.toast)
  const [p, setP] = useState(() => JSON.parse(JSON.stringify(initial)))
  const [busy, setBusy] = useState(false)
  const [cut, setCut] = useState(true)
  const set = (patch) => setP({ ...p, ...patch })
  const sizesStr = p.sizes.join(', ')
  const setSizes = (str) => {
    const sizes = str.split(',').map((s) => s.trim()).filter(Boolean)
    set({ sizes, stock: Object.fromEntries(sizes.map((s) => [s, p.stock?.[s] ?? 10])) })
  }
  const addImages = async (files) => {
    setBusy(true)
    const keys = []
    for (const f of files) {
      try { const img = await fileToImage(f); const blob = cut ? await removeBackground(img) : await resizeToBlob(img); keys.push(`idb:${await putBlob(`img-${Date.now()}-${keys.length}`, blob)}`) } catch (e) { console.error(e) }
    }
    set({ images: [...p.images, ...keys] }); setBusy(false)
  }
  const submit = (e) => {
    e.preventDefault()
    if (!p.name.en.trim()) return toast('Name is required', 'err')
    if (!p.images.length) return toast('Add at least one photo', 'err')
    save({ ...p, price: +p.price, compareAt: +p.compareAt || null }); toast('Product saved'); onClose()
  }
  return (
    <Drawer open onClose={onClose} title={initial.id ? 'Edit product' : 'New product'} width="max-w-2xl"
      footer={<div className="flex gap-2"><button form="pf" className="btn btn-primary flex-1">Save</button><button className="btn btn-ghost" onClick={onClose}>Cancel</button></div>}>
      <form id="pf" onSubmit={submit} className="p-5 grid gap-4">
        <div className="grid sm:grid-cols-3 gap-3">
          {['en', 'ur', 'ar'].map((l) => <label key={l}><span className="label">Name ({l.toUpperCase()})</span><input className="field" dir={l === 'en' ? 'ltr' : 'rtl'} value={p.name[l] || ''} onChange={(e) => set({ name: { ...p.name, [l]: e.target.value } })} /></label>)}
        </div>
        <label><span className="label">Description</span><textarea className="field min-h-20" value={p.desc?.en || ''} onChange={(e) => set({ desc: { ...p.desc, en: e.target.value } })} /></label>
        <div className="grid sm:grid-cols-4 gap-3">
          <label><span className="label">SKU</span><input className="field" value={p.sku} onChange={(e) => set({ sku: e.target.value })} /></label>
          <label><span className="label">Category</span><select className="field" value={p.category} onChange={(e) => set({ category: e.target.value })}>{C.cats.map((c) => <option key={c.id} value={c.id}>{c.name.en}</option>)}</select></label>
          <label><span className="label">Price (PKR)</span><input className="field" type="number" min="0" value={p.price} onChange={(e) => set({ price: e.target.value })} /></label>
          <label><span className="label">Compare-at</span><input className="field" type="number" min="0" value={p.compareAt || ''} onChange={(e) => set({ compareAt: e.target.value })} /></label>
        </div>
        <label><span className="label">Sizes (comma separated)</span><input className="field" value={sizesStr} onChange={(e) => setSizes(e.target.value)} /></label>
        <div><span className="label">Stock per size</span><div className="flex flex-wrap gap-2">{p.sizes.map((s) => <label key={s} className="flex items-center gap-1.5 text-sm"><span className="w-12 text-muted">{s}</span><input type="number" min="0" className="field !w-20 !min-h-10" value={p.stock?.[s] ?? 0} onChange={(e) => set({ stock: { ...p.stock, [s]: +e.target.value } })} /></label>)}</div></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label><span className="label">Tags</span><input className="field" value={(p.tags || []).join(', ')} onChange={(e) => set({ tags: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} placeholder="new, trending" /></label>
          <label className="flex items-center gap-3 mt-6"><input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={p.active !== false} onChange={(e) => set({ active: e.target.checked })} />Visible in store</label>
        </div>
        <div>
          <div className="flex justify-between items-center"><span className="label">Photos</span><label className="text-xs flex items-center gap-2"><input type="checkbox" checked={cut} onChange={(e) => setCut(e.target.checked)} />Auto studio cut-out</label></div>
          <div className="flex flex-wrap gap-2">
            {p.images.map((k, i) => (
              <div key={k + i} className="relative h-24 w-20 bg-card rounded-lg p-1"><PImg k={k} className="h-full w-full object-contain" />
                <button type="button" onClick={() => set({ images: p.images.filter((_, j) => j !== i) })} className="absolute -top-2 -end-2 h-6 w-6 rounded-full bg-ink text-bg grid place-items-center" aria-label="Remove"><X size={12} /></button></div>
            ))}
            <label className="h-24 w-20 rounded-lg border-2 border-dashed border-line grid place-items-center cursor-pointer hover:border-ink">{busy ? <Spinner /> : <Upload size={18} className="text-muted" />}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addImages([...e.target.files])} /></label>
          </div>
        </div>
        {p.id && <button type="button" className="btn btn-ghost" onClick={() => { onClose(); onStudio(p.id) }}><Box size={16} />Open in 3D Studio</button>}
      </form>
    </Drawer>
  )
}

/* ---------------- Categories (fully dynamic) ---------------- */
export function Categories() {
  const C = useCatalog()
  const db = useDB()
  const toast = useUI((s) => s.toast)
  const [edit, setEdit] = useState(null)
  const [newGroup, setNewGroup] = useState('')
  const move = (c, d) => {
    const list = [...C.cats]; const i = list.findIndex((x) => x.id === c.id); const j = i + d
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    list.forEach((x, k) => db.saveCategory({ ...x, order: k + 1 }))
  }
  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
      <div className="rounded-xl border border-line divide-y divide-line">
        {C.groups.map((g) => (
          <div key={g.id} className="p-3">
            <div className="text-xs text-muted uppercase tracking-wider px-1 pb-2">{g.name.en}</div>
            {C.cats.filter((c) => c.group === g.id).map((c) => {
              const n = C.all.filter((p) => p.category === c.id).length
              return (
                <div key={c.id} className="flex items-center gap-3 py-2 px-1">
                  <div className="h-11 w-11 bg-card rounded-lg p-1"><PImg k={c.cover} className="h-full w-full object-contain" /></div>
                  <div className="flex-1 min-w-0"><div className="font-medium">{c.name.en} <span className="text-muted text-sm" dir="rtl">{c.name.ur}</span></div><div className="text-xs text-muted">{n} products · try-on: {TRYON.find((x) => x[0] === (c.tryOn || ''))?.[1]}</div></div>
                  <button className="h-9 w-9 grid place-items-center rounded-full hover:bg-card" onClick={() => move(c, -1)} aria-label="Move up"><ArrowUp size={15} /></button>
                  <button className="h-9 w-9 grid place-items-center rounded-full hover:bg-card" onClick={() => move(c, 1)} aria-label="Move down"><ArrowDown size={15} /></button>
                  <button className="h-9 w-9 grid place-items-center rounded-full hover:bg-card" onClick={() => setEdit(c)} aria-label="Edit"><Pencil size={15} /></button>
                  <button className="h-9 w-9 grid place-items-center rounded-full hover:bg-card text-red-500 disabled:opacity-30" disabled={n > 0} title={n ? 'Move its products first' : 'Delete'} onClick={() => db.deleteCategory(c.id)} aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="grid gap-4">
        <button className="btn btn-primary" onClick={() => setEdit({ id: '', group: C.groups[0].id, tryOn: '', order: C.cats.length + 1, name: { en: '', ur: '', ar: '' }, cover: '' })}><Plus size={16} />Add category</button>
        <form className="rounded-xl border border-line p-4 grid gap-2" onSubmit={(e) => { e.preventDefault(); const id = newGroup.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'); if (!id) return; useDB.setState((s) => ({ groups: [...s.groups, { id, name: { en: newGroup.trim() } }] })); setNewGroup(''); toast('Group added') }}>
          <span className="label">Add a top-level group (menu column)</span>
          <div className="flex gap-2"><input className="field" placeholder="e.g. Kids, Bags, Jewellery" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} /><button className="btn btn-ghost">Add</button></div>
        </form>
        <p className="text-xs text-muted">Categories drive the menus, filters, search and the AI try-on placement. Changes show in the store instantly.</p>
      </div>
      {edit && (
        <Drawer open onClose={() => setEdit(null)} title={edit.id ? 'Edit category' : 'New category'}
          footer={<button className="btn btn-primary w-full" onClick={() => {
            const id = edit.id || edit.name.en.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
            if (!id) return toast('Name is required', 'err')
            db.saveCategory({ ...edit, id }); setEdit(null); toast('Category saved')
          }}>Save</button>}>
          <div className="p-5 grid gap-3">
            {['en', 'ur', 'ar'].map((l) => <label key={l}><span className="label">Name ({l.toUpperCase()})</span><input className="field" dir={l === 'en' ? 'ltr' : 'rtl'} value={edit.name[l] || ''} onChange={(e) => setEdit({ ...edit, name: { ...edit.name, [l]: e.target.value } })} /></label>)}
            <label><span className="label">Group</span><select className="field" value={edit.group} onChange={(e) => setEdit({ ...edit, group: e.target.value })}>{C.groups.map((g) => <option key={g.id} value={g.id}>{g.name.en}</option>)}</select></label>
            <label><span className="label">AI try-on placement</span><select className="field" value={edit.tryOn || ''} onChange={(e) => setEdit({ ...edit, tryOn: e.target.value })}>{TRYON.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label><span className="label">Cover image (from a product)</span><select className="field" value={edit.cover} onChange={(e) => setEdit({ ...edit, cover: e.target.value })}><option value="">—</option>{C.all.map((p) => <option key={p.id} value={p.images[0]}>{p.name.en}</option>)}</select></label>
          </div>
        </Drawer>
      )}
    </div>
  )
}

/* ---------------- Bulk upload ---------------- */
const TEMPLATE = `sku,name,name_ur,category,price,compare_at,sizes,stock,tags,description,image_front,image_back,image_side
ZB2001,Gold Strap Heels,گولڈ اسٹریپ ہیلز,heels,6490,7990,36|37|38|39|40,8,new|trending,Padded insole with a 3-inch heel,ZB2001_front.jpg,ZB2001_back.jpg,ZB2001_side.jpg
ZB2002,Linen Shirt Dress,,dresses,5990,,S|M|L,5,new,Breathable linen with a tie waist,ZB2002_front.jpg,,`

export function Bulk() {
  const C = useCatalog()
  const saveProducts = useDB((s) => s.saveProducts)
  const toast = useUI((s) => s.toast)
  const [rows, setRows] = useState([])
  const [files, setFiles] = useState({})
  const [opts, setOpts] = useState({ cut: true, model: true })
  const [run, setRun] = useState(null)
  const [copied, setCopied] = useState(false)

  const onCsv = async (f) => {
    const Papa = (await import('papaparse')).default
    Papa.parse(f, { header: true, skipEmptyLines: true, complete: (r) => setRows(r.data.filter((x) => x.sku && x.name)) })
  }
  const onImages = (list) => {
    const map = { ...files }
    for (const f of list) map[f.name.toLowerCase()] = f
    setFiles(map)
    if (!rows.length) {
      // No CSV: build drafts from file names like SKU_front.jpg
      const bySku = {}
      Object.keys(map).forEach((n) => { const m = n.match(/^(.+?)[_-](front|back|side)\.\w+$/i) || n.match(/^(.+?)\.\w+$/); if (m) (bySku[m[1].toUpperCase()] ||= {})[m[2] || 'front'] = n })
      setRows(Object.entries(bySku).map(([sku, v]) => ({ sku, name: sku, category: C.cats[0].id, price: '0', sizes: 'One size', stock: '5', tags: 'new', image_front: v.front, image_back: v.back, image_side: v.side })))
    }
  }
  const matched = (n) => (n ? files[n.toLowerCase()] : null)
  const start = async () => {
    const out = []
    setRun({ done: 0, total: rows.length, log: [] })
    for (const [i, r] of rows.entries()) {
      const log = (m) => setRun((s) => ({ ...s, log: [`${r.sku}: ${m}`, ...s.log].slice(0, 40) }))
      try {
        const views = {}
        for (const k of ['front', 'back', 'side']) {
          const f = matched(r[`image_${k}`])
          if (!f) continue
          const img = await fileToImage(f)
          const blob = opts.cut ? await removeBackground(img) : await resizeToBlob(img)
          views[k] = `idb:${await putBlob(`bulk-${r.sku}-${k}-${Date.now()}`, blob)}`
        }
        if (!views.front) { log('skipped — no front image'); continue }
        const sizes = (r.sizes || 'One size').split('|').map((s) => s.trim()).filter(Boolean)
        const product = {
          sku: r.sku, name: { en: r.name, ...(r.name_ur ? { ur: r.name_ur } : {}) }, desc: { en: r.description || '' },
          category: C.cats.some((c) => c.id === r.category) ? r.category : C.cats[0].id,
          price: +r.price || 0, compareAt: +r.compare_at || null, sizes,
          stock: Object.fromEntries(sizes.map((s) => [s, +r.stock || 0])), tags: (r.tags || '').split('|').filter(Boolean),
          images: [views.front], views, model: null, active: true,
        }
        if (opts.model) {
          const [{ productObject }, { GLTFExporter }] = await Promise.all([import('../components/three/loaders'), import('three/examples/jsm/exporters/GLTFExporter.js')])
          const obj = await productObject({ ...product, id: `bulk-${r.sku}` }, C.cats.find((c) => c.id === product.category)?.group)
          const glb = await new GLTFExporter().parseAsync(obj, { binary: true, maxTextureSize: 1024 })
          product.model = { src: `idb:${await putBlob(`glb-${r.sku}-${Date.now()}`, new Blob([glb]))}`, generated: true }
          log(`3D model ready (${Math.round(glb.byteLength / 1024)} KB)`)
        }
        out.push(product); log('imported')
      } catch (e) { console.error(e); log(`failed — ${e.message}`) }
      setRun((s) => ({ ...s, done: i + 1 }))
    }
    saveProducts(out)
    toast(`${out.length} products imported`)
  }
  const copyTpl = async () => { try { await navigator.clipboard.writeText(TEMPLATE); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* */ } }

  return (
    <div className="grid gap-6">
      <div className="grid md:grid-cols-2 gap-4">
        <label className="rounded-2xl border-2 border-dashed border-line p-8 text-center cursor-pointer hover:border-ink" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = [...e.dataTransfer.files]; const csv = f.find((x) => x.name.endsWith('.csv')); if (csv) onCsv(csv); onImages(f.filter((x) => x.type.startsWith('image/'))) }}>
          <FileSpreadsheet className="mx-auto text-muted" size={28} />
          <div className="font-semibold mt-3">1. Product sheet (CSV)</div>
          <div className="text-sm text-muted mt-1">{rows.length ? `${rows.length} rows loaded` : 'Drop a CSV here or tap to choose'}</div>
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => e.target.files[0] && onCsv(e.target.files[0])} />
        </label>
        <label className="rounded-2xl border-2 border-dashed border-line p-8 text-center cursor-pointer hover:border-ink" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onImages([...e.dataTransfer.files].filter((x) => x.type.startsWith('image/'))) }}>
          <Upload className="mx-auto text-muted" size={28} />
          <div className="font-semibold mt-3">2. Product photos (all angles)</div>
          <div className="text-sm text-muted mt-1">{Object.keys(files).length ? `${Object.keys(files).length} photos` : 'Name them SKU_front.jpg, SKU_back.jpg, SKU_side.jpg'}</div>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onImages([...e.target.files])} />
        </label>
      </div>
      <div className="flex flex-wrap gap-4 items-center text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={opts.cut} onChange={(e) => setOpts({ ...opts, cut: e.target.checked })} className="h-5 w-5 accent-[var(--accent)]" />Auto studio cut-out (AI background removal)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={opts.model} onChange={(e) => setOpts({ ...opts, model: e.target.checked })} className="h-5 w-5 accent-[var(--accent)]" />Generate 3D model from the photos</label>
        <button className="btn btn-ghost !min-h-10 ms-auto" onClick={copyTpl}>{copied ? <Check size={15} /> : <Copy size={15} />}Copy CSV template</button>
      </div>
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-card text-xs text-muted"><tr>{['SKU', 'Name', 'Category', 'Price', 'Sizes', 'Front', 'Back', 'Side'].map((h) => <th key={h} className="text-start p-2.5">{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.sku} className="border-t border-line">
                <td className="p-2.5">{r.sku}</td><td className="p-2.5">{r.name}</td><td className="p-2.5">{r.category}</td><td className="p-2.5 price">{r.price}</td><td className="p-2.5">{r.sizes}</td>
                {['front', 'back', 'side'].map((k) => <td key={k} className="p-2.5">{r[`image_${k}`] ? (matched(r[`image_${k}`]) ? <Check size={15} className="text-emerald-500" /> : <span className="text-accent text-xs">missing</span>) : '—'}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <div className="flex gap-3 items-center">
        <button className="btn btn-primary" disabled={!rows.length || (run && run.done < run.total)} onClick={start}>Import {rows.length || ''} products</button>
        {run && <div className="flex-1"><div className="h-2 rounded-full bg-card"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(run.done / run.total) * 100}%` }} /></div><div className="text-xs text-muted mt-1">{run.done} / {run.total}</div></div>}
      </div>
      {run?.log.length > 0 && <pre className="text-xs bg-card rounded-xl p-3 max-h-48 overflow-y-auto">{run.log.join('\n')}</pre>}
      <details className="text-sm"><summary className="cursor-pointer text-muted">CSV columns</summary><pre className="text-xs bg-card rounded-xl p-3 mt-2 overflow-x-auto">{TEMPLATE}</pre></details>
    </div>
  )
}
