import { lazy, Suspense, useEffect, useState } from 'react'
import { Upload, Wand2, Box, Save, Check, Cpu, Cloud } from 'lucide-react'
import { PImg, Spinner } from '../components/ui'
import { useDB, useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { putBlob } from '../lib/idb'
import { removeBackground, fileToImage } from './cutout'

const Viewer3D = lazy(() => import('../components/three/Viewer3D'))
const VIEWS = [['front', 'Front'], ['back', 'Back'], ['side', 'Side']]

/* Photos → 3D, step by step: upload angles → auto cut-out → generate mesh → save GLB to the product. */
export default function Studio({ productId: initial }) {
  const C = useCatalog()
  const save = useDB((s) => s.saveProduct)
  const toast = useUI((s) => s.toast)
  const [pid, setPid] = useState(initial || C.all.find((p) => !p.model)?.id)
  const p = C.all.find((x) => x.id === pid)
  const [views, setViews] = useState({})
  const [busy, setBusy] = useState('')
  const [autoCut, setAutoCut] = useState(true)
  const [stats, setStats] = useState(null)
  const [ver, setVer] = useState(0)
  useEffect(() => { setViews(p?.views || { front: p?.images[0] }); setStats(null) }, [pid])

  const onFile = async (key, file) => {
    if (!file) return
    setBusy(`Processing ${key} photo…`)
    try {
      const img = await fileToImage(file)
      const blob = autoCut ? await removeBackground(img) : file
      const id = await putBlob(`v-${pid}-${key}-${Date.now()}`, blob)
      setViews((v) => ({ ...v, [key]: `idb:${id}` }))
      setVer((n) => n + 1)
    } catch (e) { console.error(e); toast('Could not process that image', 'err') }
    setBusy('')
  }
  const preview = p && { ...p, model: null, id: `${p.id}-studio-${ver}`, views, images: [views.front || p.images[0]] }

  const saveModel = async () => {
    setBusy('Exporting GLB…')
    try {
      const [{ productObject }, { GLTFExporter }] = await Promise.all([import('../components/three/loaders'), import('three/examples/jsm/exporters/GLTFExporter.js')])
      const obj = await productObject(preview, C.groupOf(p))
      const glb = await new GLTFExporter().parseAsync(obj, { binary: true, maxTextureSize: 1024 })
      const key = await putBlob(`glb-${p.id}-${Date.now()}`, new Blob([glb], { type: 'model/gltf-binary' }))
      save({ ...p, views, images: views.front && views.front !== p.images[0] ? [views.front, ...p.images] : p.images, model: { src: `idb:${key}`, generated: true, at: Date.now() } })
      toast(`3D model saved to ${C.name(p)} (${Math.round(glb.byteLength / 1024)} KB)`)
    } catch (e) { console.error(e); toast('Export failed', 'err') }
    setBusy('')
  }

  return (
    <div className="grid xl:grid-cols-[420px_1fr] gap-6">
      <div className="grid gap-5 content-start">
        <label className="block"><span className="label">Product</span>
          <select className="field" value={pid} onChange={(e) => setPid(e.target.value)}>
            {C.all.map((x) => <option key={x.id} value={x.id}>{x.name.en} {x.model ? (x.model.generated ? '· generated 3D' : '· original 3D') : ''}</option>)}
          </select>
        </label>
        <div>
          <div className="flex items-center justify-between"><span className="label !mb-0">1. Photos from each angle</span>
            <label className="text-xs flex items-center gap-2"><input type="checkbox" checked={autoCut} onChange={(e) => setAutoCut(e.target.checked)} className="accent-[var(--accent)]" />Auto studio cut-out (AI)</label></div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {VIEWS.map(([k, label]) => (
              <label key={k} className="relative aspect-[4/5] rounded-xl border-2 border-dashed border-line bg-card cursor-pointer grid place-items-center overflow-hidden hover:border-ink">
                {views[k] ? <PImg k={views[k]} className="absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] object-contain" /> : <Upload size={20} className="text-muted" />}
                <span className="absolute bottom-1 inset-x-1 text-center text-[11px] bg-bg/90 rounded">{label}{k === 'front' ? ' *' : ''}</span>
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(k, e.target.files?.[0])} />
              </label>
            ))}
          </div>
          <p className="text-xs text-muted mt-2">Front is required. Back photo textures the reverse side; side photo sets the real thickness. Any background works — the AI removes it.</p>
        </div>
        <div>
          <span className="label">2. Generation engine</span>
          <div className="grid gap-2">
            <div className="flex gap-3 p-3 rounded-xl border border-ink bg-card"><Cpu size={18} className="shrink-0 mt-0.5" /><div className="text-sm"><b>Silhouette inflation · in browser</b><div className="text-muted text-xs">Free, instant, no server. Best for clothing, bags, flat shoes.</div></div><Check size={16} className="ms-auto" /></div>
            <div className="flex gap-3 p-3 rounded-xl border border-line opacity-60"><Cloud size={18} className="shrink-0 mt-0.5" /><div className="text-sm"><b>AI image-to-3D · phase 2</b><div className="text-muted text-xs">TRELLIS / Hunyuan3D on Hugging Face (free tier, queued) for full photoreal meshes.</div></div></div>
          </div>
        </div>
        <button className="btn btn-primary !min-h-12" disabled={!!busy || !views.front} onClick={saveModel}><Save size={16} />3. Save 3D model to product</button>
        {busy && <div className="flex items-center gap-2 text-sm text-muted"><Spinner />{busy}</div>}
      </div>
      <div className="rounded-2xl bg-card relative min-h-[420px] xl:min-h-[620px] overflow-hidden">
        {preview && <Suspense fallback={<div className="absolute inset-0 grid place-items-center"><Spinner /></div>}>
          <Viewer3D key={preview.id} product={preview} group={C.groupOf(p)} className="absolute inset-0" onStats={setStats} />
        </Suspense>}
        <div className="absolute top-3 start-3 text-xs px-2.5 py-1 rounded-full bg-bg/90 inline-flex items-center gap-1.5"><Wand2 size={13} />Live preview of the generated model</div>
        {stats && <div className="absolute bottom-3 start-3 text-xs px-3 py-2 rounded-xl bg-bg/90 grid gap-0.5"><span><Box size={12} className="inline me-1" />{stats.triangles.toLocaleString()} triangles · grid {stats.grid}</span><span className="text-muted">Thickness {stats.thickness} × height</span></div>}
      </div>
    </div>
  )
}
