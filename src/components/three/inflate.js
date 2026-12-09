import * as THREE from 'three'

/*
  Photo → 3D (in the browser, free, no server).
  1. Read the cut-out's alpha as a silhouette mask on a small grid.
  2. Distance-transform the mask: how far each pixel is from the edge.
  3. "Inflate" the silhouette into a rounded solid using a circular profile,
     front surface textured with the front photo, back with the back photo
     (or the front, mirrored) and thickness taken from the side photo if given.
  The mesh is smooth, closed at the silhouette and ~5–20k triangles, light enough
  for low-end phones. Phase 2 can also call a hosted image-to-3D model for HQ meshes.
*/

export const DEPTH_BY_GROUP = { shoes: 0.34, clothing: 0.1, accessories: 0.3 }

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image()
    im.crossOrigin = 'anonymous'
    im.onload = () => res(im)
    im.onerror = rej
    im.src = src
  })
}

function chamfer(mask, W, H) {
  const INF = 1e9
  const d = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) d[i] = mask[i] ? INF : 0
  const a = 1, b = 1.4142
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x
    if (!d[i]) continue
    let v = d[i]
    if (x > 0) v = Math.min(v, d[i - 1] + a); else v = Math.min(v, a)
    if (y > 0) {
      v = Math.min(v, d[i - W] + a)
      if (x > 0) v = Math.min(v, d[i - W - 1] + b)
      if (x < W - 1) v = Math.min(v, d[i - W + 1] + b)
    } else v = Math.min(v, a)
    d[i] = v
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x
    if (!d[i]) continue
    let v = d[i]
    if (x < W - 1) v = Math.min(v, d[i + 1] + a); else v = Math.min(v, a)
    if (y < H - 1) {
      v = Math.min(v, d[i + W] + a)
      if (x < W - 1) v = Math.min(v, d[i + W + 1] + b)
      if (x > 0) v = Math.min(v, d[i + W - 1] + b)
    } else v = Math.min(v, a)
    d[i] = v
  }
  return d
}

function blur(h, mask, W, H, passes = 2) {
  const t = new Float32Array(h.length)
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (!mask[i]) { t[i] = 0; continue }
      let s = 0, n = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue
        const j = yy * W + xx
        if (mask[j]) { s += h[j]; n++ }
      }
      t[i] = s / n
    }
    h.set(t)
  }
}

function sideRatio(img) {
  // width/height of the side silhouette → thickness relative to height
  const c = document.createElement('canvas'); const H = 64; const W = Math.max(8, Math.round(H * img.width / img.height))
  c.width = W; c.height = H
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H)
  const a = g.getImageData(0, 0, W, H).data
  let minX = W, maxX = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 128) { minX = Math.min(minX, x); maxX = Math.max(maxX, x) }
  return maxX > minX ? (maxX - minX) / H : null
}

/**
 * @param {{front:string, back?:string, side?:string}} srcs image URLs (transparent PNG/WebP cut-outs)
 * @param {{res?:number, depth?:number, wrap?:number}} opts
 */
export async function inflate(srcs, { res = 96, depth = 0.12, wrap = 0 } = {}) {
  const front = await loadImage(srcs.front)
  const back = srcs.back ? await loadImage(srcs.back).catch(() => null) : null
  const side = srcs.side ? await loadImage(srcs.side).catch(() => null) : null

  const ar = front.width / front.height
  const H = res, W = Math.max(8, Math.round(res * ar))
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(front, 0, 0, W, H)
  const px = g.getImageData(0, 0, W, H).data
  const mask = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) mask[i] = px[i * 4 + 3] > 110 ? 1 : 0

  const dist = chamfer(mask, W, H)
  let D = 0
  for (let i = 0; i < dist.length; i++) if (dist[i] > D) D = dist[i]
  const cap = Math.max(2, D * 0.85)
  const h = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) {
    if (!mask[i]) continue
    const t = Math.min(dist[i] / cap, 1)
    h[i] = Math.sqrt(1 - (1 - t) * (1 - t)) // circular profile: rounded edges, full body
  }
  blur(h, mask, W, H, 2)

  const sr = side ? sideRatio(side) : null
  const thick = (sr ? sr * 0.5 : depth) // half-thickness, in units of image height
  const sx = ar / (W - 1), sy = 1 / (H - 1)

  const pos = [], uv = [], idx = [], groups = []
  const fi = new Int32Array(W * H).fill(-1), bi = new Int32Array(W * H).fill(-1)
  const isEdge = (x, y) => {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy
      if (xx < 0 || yy < 0 || xx >= W || yy >= H || !mask[yy * W + xx]) return true
    }
    return false
  }
  let v = 0
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (!mask[i]) continue
      const X = x * sx - ar / 2, Y = 1 - y * sy
      const z = isEdge(x, y) ? 0 : h[i] * thick
      const bend = wrap ? -wrap * (X * X) : 0
      const u = x / (W - 1), vv = 1 - y / (H - 1)
      if (pass === 0) { pos.push(X, Y, z + bend); uv.push(u, vv); fi[i] = v++ }
      else { pos.push(X, Y, -z * 0.9 + bend); uv.push(back ? 1 - u : u, vv); bi[i] = v++ }
    }
  }
  const quad = (arr, a, b, c, d, flip) => {
    const tri = (p, q, r) => { if (p < 0 || q < 0 || r < 0) return; flip ? idx.push(p, r, q) : idx.push(p, q, r) }
    if (a >= 0 && b >= 0 && c >= 0 && d >= 0) { tri(a, c, b); tri(b, c, d) }
    else { tri(a, c, d); tri(a, d, b) }
  }
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const i = y * W + x
    quad(fi, fi[i], fi[i + 1], fi[i + W], fi[i + W + 1], false)
  }
  const frontCount = idx.length
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const i = y * W + x
    quad(bi, bi[i], bi[i + 1], bi[i + W], bi[i + W + 1], true)
  }
  groups.push([0, frontCount, 0], [frontCount, idx.length - frontCount, 1])

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  groups.forEach(([s, c, m]) => geo.addGroup(s, c, m))
  geo.computeVertexNormals()

  const tex = (im) => {
    const t = new THREE.Texture(im)
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; t.needsUpdate = true
    return t
  }
  const mFront = new THREE.MeshStandardMaterial({ map: tex(front), roughness: 0.82, metalness: 0, alphaTest: 0.45 })
  const mBack = back ? new THREE.MeshStandardMaterial({ map: tex(back), roughness: 0.85, alphaTest: 0.45 })
    : new THREE.MeshStandardMaterial({ map: mFront.map, roughness: 0.9, alphaTest: 0.45, color: new THREE.Color(0.82, 0.82, 0.82) })
  const mesh = new THREE.Mesh(geo, [mFront, mBack])
  mesh.name = 'zaba-generated'
  mesh.userData.stats = { triangles: idx.length / 3, grid: `${W}×${H}`, thickness: +(thick * 2).toFixed(3) }
  return mesh
}
