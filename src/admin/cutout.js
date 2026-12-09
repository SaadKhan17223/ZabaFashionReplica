// In-browser background removal ("auto studio photo") with U²-Netp (Apache-2.0, 4.5 MB)
// on onnxruntime-web. Runs locally, no API key. Loaded only inside the admin.
let sessionP
async function session() {
  if (!sessionP) sessionP = (async () => {
    const ort = await import('onnxruntime-web/wasm')
    ort.env.wasm.numThreads = 1
    const { binUrl } = await import('../lib/bin')
    const buf = await (await fetch(await binUrl('./models/u2netp.onnx'))).arrayBuffer()
    const s = await ort.InferenceSession.create(new Uint8Array(buf), { executionProviders: ['wasm'] })
    return { ort, s }
  })().catch((e) => { sessionP = null; throw e })
  return sessionP
}

export function fileToImage(file) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file) })
}

/** Returns a WebP blob of the product on a transparent background, cropped and padded to 4:5. */
export async function removeBackground(img, { maxSize = 900 } = {}) {
  const { ort, s } = await session()
  const S = 320
  const c = document.createElement('canvas'); c.width = S; c.height = S
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, S, S)
  const px = g.getImageData(0, 0, S, S).data
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225]
  const input = new Float32Array(3 * S * S)
  let mx = 0
  for (let i = 0; i < S * S; i++) mx = Math.max(mx, px[i * 4], px[i * 4 + 1], px[i * 4 + 2])
  for (let i = 0; i < S * S; i++) for (let k = 0; k < 3; k++) input[k * S * S + i] = (px[i * 4 + k] / Math.max(1, mx) - mean[k]) / std[k]
  const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, S, S]) })
  const m = out[s.outputNames[0]].data
  let lo = Infinity, hi = -Infinity
  for (const v of m) { if (v < lo) lo = v; if (v > hi) hi = v }
  // mask canvas
  const mc = document.createElement('canvas'); mc.width = S; mc.height = S
  const mg = mc.getContext('2d'); const md = mg.createImageData(S, S)
  for (let i = 0; i < S * S; i++) {
    let a = (m[i] - lo) / (hi - lo || 1)
    a = Math.min(1, Math.max(0, (a - 0.15) / 0.7)) // tighten edges
    md.data[i * 4 + 3] = a * 255
  }
  mg.putImageData(md, 0, 0)
  // compose at full resolution
  const k = Math.min(1, maxSize / Math.max(img.width, img.height))
  const W = Math.round(img.width * k), H = Math.round(img.height * k)
  const o = document.createElement('canvas'); o.width = W; o.height = H
  const og = o.getContext('2d', { willReadFrequently: true })
  og.drawImage(img, 0, 0, W, H)
  og.globalCompositeOperation = 'destination-in'; og.drawImage(mc, 0, 0, W, H)
  // crop to content and pad to 4:5
  const d = og.getImageData(0, 0, W, H).data
  let x0 = W, y0 = H, x1 = 0, y1 = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 <= x0) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1 }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1
  let FW = Math.max(cw, ch * 0.8) * 1.12, FH = FW * 1.25
  if (ch * 1.12 > FH) { FH = ch * 1.12; FW = FH * 0.8 }
  const f = document.createElement('canvas'); f.width = Math.round(FW); f.height = Math.round(FH)
  f.getContext('2d').drawImage(o, x0, y0, cw, ch, (FW - cw) / 2, (FH - ch) / 2, cw, ch)
  return new Promise((res) => f.toBlob(res, 'image/webp', 0.85))
}

export async function resizeToBlob(img, max = 900) {
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return new Promise((res) => c.toBlob(res, 'image/webp', 0.85))
}
