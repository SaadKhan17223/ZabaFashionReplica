// Decides how much 3D and motion a device gets. Low-end devices still get 3D,
// just at lower resolution, no shadows/env maps and rendering only on demand.
const nav = typeof navigator !== 'undefined' ? navigator : {}
const mem = nav.deviceMemory || 4
const cores = nav.hardwareConcurrency || 4
const saveData = nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType || '')
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const small = typeof innerWidth !== 'undefined' && innerWidth < 640

export const LOW_END = mem <= 3 || cores <= 4 && small || saveData
export const REDUCED_MOTION = reduced
export const DPR = LOW_END ? [1, 1.25] : [1, Math.min(2, (typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1))]
export const GRID_RES = LOW_END ? 56 : 96 // resolution of photo-to-3D meshes

let webgl
export function hasWebGL() {
  if (webgl !== undefined) return webgl
  try { const c = document.createElement('canvas'); webgl = !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { webgl = false }
  return webgl
}

// Run work when the browser is idle so first paint stays fast.
export const idle = (fn) => (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(fn)
