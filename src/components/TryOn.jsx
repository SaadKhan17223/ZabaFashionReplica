import { useEffect, useRef, useState } from 'react'
import { X, Upload, Camera, User, Eye, EyeOff, RotateCcw, Sparkles, ImageDown, Move3d } from 'lucide-react'
import { PImg, Spinner } from './ui'
import { useUI } from '../lib/store'
import { useCatalog } from '../lib/catalog'
import { useT } from '../lib/i18n'
import { SANDBOXED } from '../lib/config'
import { hasWebGL } from '../lib/perf'

const PLACE = { wrist: 'on your wrist', feet: 'on your feet', face: 'on your face', head: 'on your head', top: 'on your upper body', coat: 'over your shoulders', dress: 'on your body', skirt: 'at your waist' }

export default function TryOn() {
  const t = useT()
  const id = useUI((s) => s.tryOn)
  const set = useUI((s) => s.set)
  const C = useCatalog()
  const p = C.all.find((x) => x.id === id)
  const cat = p && C.catOf(p)
  const host = useRef(null)
  const engine = useRef(null)
  const video = useRef(null)
  const live = useRef(false)
  const [stage, setStage] = useState('pick') // pick | busy | ready | error
  const [msg, setMsg] = useState('')
  const [show, setShow] = useState(true)
  const [tweak, setTweak] = useState({ scale: 1, dy: 0 })
  const [shot, setShot] = useState(null)
  const [mode, setMode] = useState(null)

  const close = () => { stopCam(); set({ tryOn: null }) }
  useEffect(() => () => { stopCam(); engine.current?.dispose(); engine.current = null }, [])
  useEffect(() => { if (engine.current && p) engine.current.setProduct(p, cat, cat?.group) }, [id])

  const ensureEngine = async () => {
    if (engine.current) return engine.current
    const { TryOnEngine } = await import('./three/tryon')
    engine.current = new TryOnEngine(host.current)
    return engine.current
  }
  const stopCam = () => {
    live.current = false
    video.current?.srcObject?.getTracks().forEach((tr) => tr.stop())
  }
  const fromPhoto = async (file) => {
    if (!file) return
    stopCam(); setMode('photo'); setStage('busy'); setMsg('Loading body-tracking AI…')
    try {
      const img = new Image()
      img.src = URL.createObjectURL(file)
      await img.decode()
      const { loadPose, detect } = await import('./three/tryon')
      const pose = await loadPose()
      setMsg('Finding your shoulders, wrists and feet…')
      const res = await detect(pose, img)
      if (!res.poseLandmarks) throw new Error('We couldn’t find a person in that photo. Try a well-lit, full-length photo facing the camera.')
      const need = { feet: [27, 28], skirt: [23, 24, 25], dress: [11, 12, 25], wrist: [15], face: [2, 5] }[cat?.tryOn] || [11, 12, 23]
      if (need.some((i) => (res.poseLandmarks[i]?.visibility ?? 1) < 0.25)) setMsg('Tip: part of your body is hidden; placement may be approximate.')
      setMsg('Building your 3D view…')
      const e = await ensureEngine()
      e.setPhoto(img, res)
      await e.setProduct(p, cat, cat?.group)
      setStage('ready')
    } catch (err) { console.error(err); setMsg(err.message || 'Something went wrong'); setStage('error') }
  }
  const fromMannequin = async () => {
    stopCam(); setMode('mannequin'); setStage('busy'); setMsg('Dressing the mannequin…')
    try {
      const e = await ensureEngine()
      e.setMannequin()
      await e.setProduct(p, cat, cat?.group)
      setStage('ready')
    } catch (err) { console.error(err); setMsg(err.message); setStage('error') }
  }
  const fromCamera = async () => {
    setMode('camera'); setStage('busy'); setMsg('Starting camera…')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 1280 } }, audio: false })
      const v = video.current; v.srcObject = stream; await v.play()
      const { loadPose, detect } = await import('./three/tryon')
      setMsg('Loading body-tracking AI…')
      const pose = await loadPose()
      const e = await ensureEngine()
      await e.setProduct(p, cat, cat?.group)
      live.current = true
      setStage('ready')
      const c = document.createElement('canvas')
      const tick = async () => {
        if (!live.current) return
        c.width = v.videoWidth; c.height = v.videoHeight
        const g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0) // mirror like a real mirror
        const res = await detect(pose, c)
        if (res.poseLandmarks && live.current) { e.setPhoto(c, res); e.fit() }
        setTimeout(tick, 90)
      }
      tick()
    } catch (err) { setMsg(SANDBOXED ? 'The camera is blocked in this preview. Upload a photo or use the mannequin — live camera works on the real site.' : 'Camera permission was denied. Upload a photo instead.'); setStage('error') }
  }
  const upd = (patch) => { const n = { ...tweak, ...patch }; setTweak(n); engine.current?.adjust(n) }

  if (!p) return null
  return (
    <div className="fixed inset-0 z-[85] bg-[#14110e] text-[#f1ece4] flex flex-col" role="dialog" aria-modal="true" aria-label={t('tryOn')}>
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/10 shrink-0">
        <div className="h-11 w-10 bg-white/5 rounded-md p-1"><PImg k={p.images[0]} className="h-full w-full object-contain" /></div>
        <div className="flex-1 min-w-0"><div className="text-xs text-[#c9a24a] inline-flex items-center gap-1"><Sparkles size={12} />AI try-on</div><div className="truncate font-medium">{C.name(p)}</div></div>
        <button onClick={close} className="h-11 w-11 grid place-items-center rounded-full hover:bg-white/10" aria-label="Close"><X size={22} /></button>
      </div>
      <div className="flex-1 relative min-h-0">
        <div ref={host} className="absolute inset-0" style={{ touchAction: 'none' }} />
        <video ref={video} playsInline muted className="hidden" />
        {stage === 'pick' && (
          <div className="absolute inset-0 grid place-items-center p-6 overflow-y-auto">
            <div className="max-w-md w-full text-center">
              <h2 className="font-display text-3xl sm:text-4xl leading-tight">See it {PLACE[cat?.tryOn] || 'on you'}.</h2>
              <p className="text-white/60 mt-3 text-[15px]">Our AI finds your body in the photo, places the product to fit, then turns it into a 3D view you can rotate.</p>
              {!hasWebGL() && <p className="text-amber-300 text-sm mt-3">This device can’t show 3D, so try-on isn’t available here.</p>}
              <div className="grid gap-2 mt-8">
                <label className="btn !min-h-14 bg-[#c9a24a] text-[#14110e] cursor-pointer text-base"><Upload size={18} />{t('uploadPhoto')}
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => fromPhoto(e.target.files?.[0])} /></label>
                {!SANDBOXED && navigator.mediaDevices?.getUserMedia && <button onClick={fromCamera} className="btn !min-h-14 border border-white/20 text-base"><Camera size={18} />{t('useCamera')} (live)</button>}
                <button onClick={fromMannequin} className="btn !min-h-14 border border-white/20 text-base"><User size={18} />{t('mannequin')}</button>
              </div>
              <p className="text-xs text-white/40 mt-6">Your photo never leaves your device: the AI runs in your browser.{SANDBOXED ? ' Live camera is available on the real site.' : ''}</p>
            </div>
          </div>
        )}
        {stage === 'busy' && <div className="absolute inset-0 grid place-items-center bg-[#14110e]/80"><div className="flex flex-col items-center gap-3 text-sm text-white/80"><Spinner className="!h-8 !w-8 text-[#c9a24a]" />{msg}</div></div>}
        {stage === 'error' && (
          <div className="absolute inset-0 grid place-items-center p-6 bg-[#14110e]/90">
            <div className="max-w-sm text-center"><p className="text-white/80">{msg}</p><button className="btn border border-white/20 mt-5" onClick={() => setStage('pick')}><RotateCcw size={16} />Try again</button></div>
          </div>
        )}
        {stage === 'ready' && (
          <>
            <div className="absolute top-3 inset-x-0 flex justify-center pointer-events-none"><span className="text-xs px-3 py-1.5 rounded-full bg-black/50 inline-flex items-center gap-1.5"><Move3d size={14} />{mode === 'camera' ? 'Turn around to see every angle' : 'Drag to rotate · pinch to zoom'}</span></div>
            {msg.startsWith('Tip') && <div className="absolute top-12 inset-x-0 text-center text-xs text-amber-300">{msg}</div>}
          </>
        )}
      </div>
      {stage === 'ready' && (
        <div className="shrink-0 border-t border-white/10 p-3 sm:p-4 grid gap-3 sm:grid-cols-[1fr_auto] items-center">
          <div className="grid grid-cols-2 gap-4">
            <label className="text-xs text-white/60">Size<input type="range" min="0.7" max="1.4" step="0.01" value={tweak.scale} onChange={(e) => upd({ scale: +e.target.value })} className="w-full accent-[#c9a24a] h-8" /></label>
            <label className="text-xs text-white/60">Position<input type="range" min="-0.25" max="0.25" step="0.005" value={tweak.dy} onChange={(e) => upd({ dy: +e.target.value })} className="w-full accent-[#c9a24a] h-8" /></label>
          </div>
          <div className="flex gap-2 justify-center">
            <button className="btn border border-white/20 !px-3" onClick={() => { setShow(!show); engine.current?.setVisible(!show) }} aria-pressed={!show}>{show ? <EyeOff size={16} /> : <Eye size={16} />}{show ? 'Before' : 'After'}</button>
            <button className="btn border border-white/20 !px-3" onClick={() => setShot(engine.current?.snapshot())}><ImageDown size={16} />Snapshot</button>
            <button className="btn border border-white/20 !px-3" onClick={() => { stopCam(); setStage('pick') }}><RotateCcw size={16} /></button>
            <button className="btn bg-[#c9a24a] text-[#14110e]" onClick={() => { close(); set({ quick: p.id }) }}>{t('addToBasket')}</button>
          </div>
        </div>
      )}
      {shot && (
        <div className="fixed inset-0 z-[90] bg-black/80 grid place-items-center p-4" onClick={() => setShot(null)}>
          <div className="max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <img src={shot} alt="Your try-on snapshot" className="w-full rounded-2xl" />
            <div className="flex gap-2 mt-3 justify-center">
              <a href={shot} download={`zaba-tryon-${p.sku}.png`} className="btn bg-[#c9a24a] text-[#14110e]">Save image</a>
              <button className="btn border border-white/20" onClick={() => setShot(null)}>Close</button>
            </div>
            {SANDBOXED && <p className="text-xs text-white/50 text-center mt-2">Saving is blocked in this preview; long-press the image on mobile, or use the live site.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
