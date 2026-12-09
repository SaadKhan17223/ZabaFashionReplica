// Tiny IndexedDB blob store for admin uploads and generated 3D models (demo mode).
// In phase 2 these go to Supabase Storage instead.
const DB = 'zaba-blobs'
let dbp
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('b')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
  return dbp
}
const mem = new Map()
export async function putBlob(key, blob) {
  mem.set(key, blob)
  try { const d = await db(); await new Promise((res, rej) => { const t = d.transaction('b', 'readwrite'); t.objectStore('b').put(blob, key); t.oncomplete = res; t.onerror = rej }) } catch { /* memory only */ }
  return key
}
export async function getBlob(key) {
  if (mem.has(key)) return mem.get(key)
  try {
    const d = await db()
    const b = await new Promise((res, rej) => { const r = d.transaction('b').objectStore('b').get(key); r.onsuccess = () => res(r.result); r.onerror = rej })
    if (b) mem.set(key, b)
    return b
  } catch { return null }
}
const urls = new Map()
export async function blobUrl(key) {
  if (urls.has(key)) return urls.get(key)
  const b = await getBlob(key)
  if (!b) return null
  const u = URL.createObjectURL(b)
  urls.set(key, u)
  return u
}
