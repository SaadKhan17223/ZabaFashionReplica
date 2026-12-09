// Binary assets (3D models, AI model files). Hosts serve them directly; the hosted
// preview can't serve these types, so a base64 copy (<file>.b64.txt) is used there.
const cache = new Map()
export function binUrl(path) {
  if (!cache.has(path)) cache.set(path, (async () => {
    try {
      const r = await fetch(path, { method: 'HEAD' })
      if (r.ok && !(r.headers.get('content-type') || '').includes('text/html')) return path
    } catch { /* fall through */ }
    const txt = await (await fetch(`${path}.b64.txt`)).text()
    const bin = Uint8Array.from(atob(txt.trim()), (c) => c.charCodeAt(0))
    return URL.createObjectURL(new Blob([bin]))
  })())
  return cache.get(path)
}
