import { useEffect, useRef, useState } from 'react'
import { LocateFixed, Search, MapPin } from 'lucide-react'
import PK from '../lib/pk.json'
import { SANDBOXED } from '../lib/config'

export const CITIES = [
  ['Karachi', 24.8607, 67.0011], ['Lahore', 31.5204, 74.3587], ['Islamabad', 33.6844, 73.0479], ['Rawalpindi', 33.5651, 73.0169],
  ['Faisalabad', 31.418, 73.079], ['Multan', 30.1575, 71.5249], ['Peshawar', 34.0151, 71.5249], ['Quetta', 30.1798, 66.975],
  ['Hyderabad', 25.396, 68.3578], ['Sialkot', 32.4945, 74.5229], ['Gujranwala', 32.1877, 74.1945], ['Bahawalpur', 29.3956, 71.6836],
  ['Sukkur', 27.7052, 68.8574], ['Abbottabad', 34.1688, 73.2215], ['Gwadar', 25.1264, 62.3225],
]
const nearest = (lat, lng) => CITIES.reduce((b, c) => (Math.hypot(c[1] - lat, c[2] - lng) < Math.hypot(b[1] - lat, b[2] - lng) ? c : b))

/* Free map: Leaflet + OpenStreetMap tiles + Nominatim search/reverse geocoding.
   No key, no billing card. Inside the hosted preview remote tiles are blocked, so a
   drawn map of Pakistan is used instead (the pin still records exact coordinates). */
export default function MapPicker({ value, onChange }) {
  const box = useRef(null)
  const map = useRef(null)
  const marker = useRef(null)
  const [mode, setMode] = useState(SANDBOXED ? 'offline' : 'loading')
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)

  const pick = async (lat, lng, label) => {
    const city = nearest(lat, lng)[0]
    let address = label
    if (!address && mode === 'live') {
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18`, { headers: { 'Accept-Language': 'en' } })
        const j = await r.json(); address = j.display_name
      } catch { /* offline */ }
    }
    onChange({ lat, lng, city, address })
  }

  useEffect(() => {
    if (SANDBOXED) return
    let alive = true
    ;(async () => {
      try {
        const L = (await import('leaflet')).default
        await import('leaflet/dist/leaflet.css')
        if (!alive || !box.current) return
        const start = value?.lat ? [value.lat, value.lng] : [24.8607, 67.0011]
        map.current = L.map(box.current, { zoomControl: true, attributionControl: true }).setView(start, value?.lat ? 16 : 12)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map.current)
        const icon = L.divIcon({ className: '', html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#c9a24a;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.35)"></div>', iconSize: [28, 28], iconAnchor: [14, 28] })
        marker.current = L.marker(start, { draggable: true, icon }).addTo(map.current)
        marker.current.on('dragend', () => { const p = marker.current.getLatLng(); pick(p.lat, p.lng) })
        map.current.on('click', (e) => { marker.current.setLatLng(e.latlng); pick(e.latlng.lat, e.latlng.lng) })
        setMode('live')
      } catch { setMode('offline') }
    })()
    return () => { alive = false; map.current?.remove() }
  }, [])

  const find = async (e) => {
    e.preventDefault()
    if (!q.trim()) return
    const local = CITIES.find((c) => c[0].toLowerCase() === q.trim().toLowerCase())
    if (mode !== 'live') { if (local) pick(local[1], local[2], `${local[0]}, Pakistan`); return }
    setBusy(true)
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=pk&limit=1&q=${encodeURIComponent(q)}`)
      const [hit] = await r.json()
      if (hit) { const ll = [+hit.lat, +hit.lon]; map.current.setView(ll, 17); marker.current.setLatLng(ll); pick(ll[0], ll[1], hit.display_name) }
    } catch { /* ignore */ }
    setBusy(false)
  }
  const locate = () => navigator.geolocation?.getCurrentPosition((p) => {
    const ll = [p.coords.latitude, p.coords.longitude]
    if (mode === 'live') { map.current.setView(ll, 17); marker.current.setLatLng(ll) }
    pick(ll[0], ll[1])
  }, () => {}, { enableHighAccuracy: true, timeout: 8000 })

  return (
    <div className="rounded-[calc(var(--r)+6px)] border border-line overflow-hidden">
      <form onSubmit={find} className="flex gap-2 p-2 bg-card">
        <div className="relative flex-1">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="field !ps-9 !min-h-10" placeholder="Search area, street or landmark" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn btn-ghost !min-h-10 !px-3" disabled={busy}>{busy ? '…' : 'Find'}</button>
        <button type="button" onClick={locate} className="btn btn-ghost !min-h-10 !px-3" aria-label="Use my location"><LocateFixed size={16} /></button>
      </form>
      {mode !== 'offline' ? <div ref={box} className="h-64 sm:h-72" /> : <OfflineMap value={value} onPick={(la, ln) => pick(la, ln)} />}
      <div className="px-3 py-2 text-xs text-muted flex items-start gap-2 bg-card">
        <MapPin size={14} className="mt-0.5 shrink-0 text-gold" />
        {value?.lat ? <span>{value.address || value.city} <span className="opacity-70">({value.lat.toFixed(5)}, {value.lng.toFixed(5)})</span></span>
          : <span>Tap the map to drop a pin on your exact location.</span>}
      </div>
      {mode === 'offline' && <div className="px-3 pb-2 text-[11px] text-muted bg-card">Preview mode: street-level map tiles load on the live site.</div>}
    </div>
  )
}

function OfflineMap({ value, onPick }) {
  const minX = 60.8, maxX = 77.9, minY = 23.6, maxY = 37.1
  const W = 400, H = 330
  const px = (lng) => ((lng - minX) / (maxX - minX)) * W
  const py = (lat) => H - ((lat - minY) / (maxY - minY)) * H
  const d = `M${PK.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join('L')}Z`
  const click = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H
    onPick(minY + ((H - y) / H) * (maxY - minY), minX + (x / W) * (maxX - minX))
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-64 sm:h-72 bg-bg2 cursor-crosshair" onClick={click} role="img" aria-label="Map of Pakistan, tap to place a pin">
      <path d={d} fill="var(--card)" stroke="var(--muted)" strokeWidth="1" />
      {CITIES.map(([n, la, ln]) => (
        <g key={n}><circle cx={px(ln)} cy={py(la)} r="2.6" fill="var(--muted)" /><text x={px(ln) + 5} y={py(la) + 3} fontSize="9" fill="var(--muted)">{n}</text></g>
      ))}
      {value?.lat && <g transform={`translate(${px(value.lng)},${py(value.lat)})`}><circle r="10" fill="#c9a24a" opacity=".25" /><circle r="5" fill="#c9a24a" stroke="#fff" strokeWidth="2" /></g>}
    </svg>
  )
}
