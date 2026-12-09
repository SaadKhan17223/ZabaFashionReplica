import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { productObject, roomEnv } from './loaders'
import { LOW_END } from '../../lib/perf'
import { binUrl } from '../../lib/bin'
const MP_BIN = ['pose_landmark_lite.tflite', 'pose_solution_packed_assets.data', 'pose_solution_simd_wasm_bin.data', 'pose_web.binarypb']

/* ---------------- MediaPipe Pose (free, on-device, loaded only when try-on opens) ---------------- */
let posePromise
export function loadPose() {
  if (posePromise) return posePromise
  posePromise = new Promise((resolve, reject) => {
    const ready = async () => {
      try {
        const urls = Object.fromEntries(await Promise.all(MP_BIN.map(async (f) => [f, await binUrl(`./mediapipe/${f}`)])))
        const pose = new window.Pose({ locateFile: (f) => urls[f] || `./mediapipe/${f}` })
        pose.setOptions({ modelComplexity: 0, smoothLandmarks: true, enableSegmentation: true, smoothSegmentation: false, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 })
        await pose.initialize()
        resolve(pose)
      } catch (e) { posePromise = null; reject(e) }
    }
    if (window.Pose) return ready()
    const s = document.createElement('script')
    s.src = './mediapipe/pose.js'
    s.onload = ready
    s.onerror = () => { posePromise = null; reject(new Error('Could not load the body-tracking model')) }
    document.head.appendChild(s)
  })
  return posePromise
}

export function detect(pose, image) {
  return new Promise((resolve, reject) => {
    pose.onResults((r) => resolve(r))
    pose.send({ image }).catch(reject)
  })
}

/* ---------------- helpers ---------------- */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
function readMask(mask, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(mask, 0, 0, W, H)
  const d = g.getImageData(0, 0, W, H).data
  let aVar = 0
  for (let i = 0; i < W * H; i += 7) if (d[i * 4 + 3] < 250) { aVar++; if (aVar > 20) break }
  const out = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) out[i] = (aVar > 20 ? d[i * 4 + 3] : d[i * 4]) / 255
  return out
}
function distance(mask, W, H) {
  const d = new Float32Array(W * H)
  for (let i = 0; i < d.length; i++) d[i] = mask[i] > 0.5 ? 1e9 : 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!d[i]) continue; d[i] = Math.min(d[i], x ? d[i - 1] + 1 : 1, y ? d[i - W] + 1 : 1) }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!d[i]) continue; d[i] = Math.min(d[i], x < W - 1 ? d[i + 1] + 1 : 1, y < H - 1 ? d[i + W] + 1 : 1) }
  return d
}

/* ---------------- engine ---------------- */
export class TryOnEngine {
  constructor(host) {
    this.host = host
    const w = host.clientWidth, h = host.clientHeight
    this.renderer = new THREE.WebGLRenderer({ antialias: !LOW_END, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' })
    this.renderer.setPixelRatio(Math.min(LOW_END ? 1.25 : 2, devicePixelRatio || 1))
    this.renderer.setSize(w, h)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    host.appendChild(this.renderer.domElement)
    this.scene = new THREE.Scene()
    if (!LOW_END) this.scene.environment = roomEnv(this.renderer)
    this.camera = new THREE.PerspectiveCamera(30, w / h, 0.05, 50)
    this.camera.position.set(0, 0, 4.4)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    Object.assign(this.controls, { enableDamping: true, enablePan: false, minDistance: 1.4, maxDistance: 7, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15, minPolarAngle: 1.0, maxPolarAngle: 2.0 })
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x7a6f62, LOW_END ? 1.6 : 0.9))
    const dl = new THREE.DirectionalLight(0xffffff, 1.1); dl.position.set(2, 3, 4); this.scene.add(dl)
    this.backdrop()
    this.root = new THREE.Group(); this.scene.add(this.root)
    this.productGroup = new THREE.Group(); this.scene.add(this.productGroup)
    this.tweak = { scale: 1, dy: 0 }
    this.running = true
    const loop = () => { if (!this.running) return; this.raf = requestAnimationFrame(loop); this.controls.update(); this.renderer.render(this.scene, this.camera) }
    loop()
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host)
  }
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix()
  }
  backdrop() {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256
    const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256)
    gr.addColorStop(0, '#2a2622'); gr.addColorStop(0.7, '#5d554c'); gr.addColorStop(1, '#8a8075')
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ map: t }))
    m.position.set(0, 0.5, -2.2); this.scene.add(m)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 }))
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.02; this.floor = floor; this.scene.add(floor)
  }
  clearPerson() { this.root.clear(); this.person = null }

  /* Person from a photo: cut out with the AI mask and inflated into a relief so it can be rotated. */
  setPhoto(img, res) {
    this.clearPerson()
    const iw = img.naturalWidth || img.videoWidth || img.width, ih = img.naturalHeight || img.videoHeight || img.height
    const H = 2, W = (2 * iw) / ih
    this.frame = { W, H }
    const GH = LOW_END ? 96 : 150, GW = Math.max(16, Math.round(GH * iw / ih))
    const mask = readMask(res.segmentationMask, GW, GH)
    const dist = distance(mask, GW, GH)
    let D = 1; for (const v of dist) if (v > D) D = v
    const depth = 0.16
    const z = new Float32Array(GW * GH)
    for (let i = 0; i < z.length; i++) { const t = Math.min(dist[i] / (D * 0.6), 1); z[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * depth }
    this.zGrid = { z, GW, GH }
    const geo = new THREE.PlaneGeometry(W, H, GW - 1, GH - 1)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, z[i])
    geo.computeVertexNormals()
    // photo + mask alpha in one texture
    const c = document.createElement('canvas'); const cw = Math.min(1024, iw); c.width = cw; c.height = Math.round(cw * ih / iw)
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height)
    const mc = document.createElement('canvas'); mc.width = GW; mc.height = GH
    const mg = mc.getContext('2d'); const md = mg.createImageData(GW, GH)
    for (let i = 0; i < GW * GH; i++) { md.data[i * 4 + 3] = mask[i] > 0.5 ? 255 : mask[i] * 255 }
    mg.putImageData(md, 0, 0)
    g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(mc, 0, 0, c.width, c.height)
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(geo, mat)
    this.root.add(mesh)
    this.person = { kind: 'photo', lm: res.poseLandmarks, world: res.poseWorldLandmarks }
    this.floor.position.y = this.lowestY() - 0.02
    this.frameCamera()
  }
  zAt(x, y) {
    if (!this.zGrid) return 0.1
    const { z, GW, GH } = this.zGrid
    const gx = Math.max(0, Math.min(GW - 1, Math.round(x * (GW - 1)))), gy = Math.max(0, Math.min(GH - 1, Math.round(y * (GH - 1))))
    let best = 0
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = gx + dx, yy = gy + dy; if (xx >= 0 && yy >= 0 && xx < GW && yy < GH) best = Math.max(best, z[yy * GW + xx]) }
    return best
  }

  /* Procedural mannequin for shoppers who don't want to upload a photo. */
  setMannequin() {
    this.clearPerson(); this.zGrid = null
    const mat = new THREE.MeshStandardMaterial({ color: 0xe9e1d6, roughness: 0.55, metalness: 0.02 })
    const add = (geo, pos, rot) => { const m = new THREE.Mesh(geo, mat); m.position.copy(pos); if (rot) m.rotation.set(...rot); this.root.add(m); return m }
    const J = {
      0: V(0, 0.83, 0.1), 2: V(0.045, 0.86, 0.09), 5: V(-0.045, 0.86, 0.09), 7: V(0.09, 0.84, 0), 8: V(-0.09, 0.84, 0),
      11: V(0.2, 0.55, 0), 12: V(-0.2, 0.55, 0), 13: V(0.27, 0.22, 0.02), 14: V(-0.27, 0.22, 0.02), 15: V(0.3, -0.08, 0.06), 16: V(-0.3, -0.08, 0.06),
      23: V(0.12, 0.02, 0), 24: V(-0.12, 0.02, 0), 25: V(0.12, -0.46, 0.02), 26: V(-0.12, -0.46, 0.02), 27: V(0.12, -0.9, 0), 28: V(-0.12, -0.9, 0),
      29: V(0.12, -0.97, -0.05), 30: V(-0.12, -0.97, -0.05), 31: V(0.13, -0.98, 0.17), 32: V(-0.13, -0.98, 0.17),
    }
    add(new THREE.SphereGeometry(0.1, 32, 24), V(0, 0.84, 0)).scale.set(0.9, 1.15, 1)
    add(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 16), V(0, 0.7, 0))
    const torso = new THREE.LatheGeometry([V(0, 0.62), V(0.12, 0.6), V(0.21, 0.54), V(0.19, 0.4), V(0.15, 0.22), V(0.14, 0.1), V(0.17, 0.0), V(0.16, -0.08), V(0, -0.1)].map((v) => new THREE.Vector2(v.x, v.y)), 32)
    add(torso, V(0, 0, 0)).scale.set(1, 1, 0.62)
    const limb = (a, b, r1, r2) => {
      const len = J[a].distanceTo(J[b])
      const m = add(new THREE.CylinderGeometry(r2, r1, len, 14), J[a].clone().add(J[b]).multiplyScalar(0.5))
      m.quaternion.setFromUnitVectors(V(0, 1, 0), J[a].clone().sub(J[b]).normalize())
      add(new THREE.SphereGeometry(r1, 12, 10), J[a])
    }
    limb(11, 13, 0.045, 0.04); limb(13, 15, 0.038, 0.03); limb(12, 14, 0.045, 0.04); limb(14, 16, 0.038, 0.03)
    limb(23, 25, 0.075, 0.055); limb(25, 27, 0.052, 0.035); limb(24, 26, 0.075, 0.055); limb(26, 28, 0.052, 0.035)
    ;[27, 28].forEach((k) => { const f = add(new THREE.BoxGeometry(0.08, 0.05, 0.22), J[k].clone().add(V(0, -0.06, 0.07))); f.geometry.translate(0, 0, 0) })
    const s = 2 / 1.9
    this.root.scale.setScalar(s)
    this.person = { kind: 'mannequin', J: Object.fromEntries(Object.entries(J).map(([k, v]) => [k, v.clone().multiplyScalar(s)])) }
    this.floor.position.y = -1.04 * s * 0.98
    this.frameCamera()
  }

  // landmark → scene position
  P(i) {
    const p = this.person
    if (p.kind === 'mannequin') return p.J[i] ? p.J[i].clone() : V()
    const l = p.lm[i]; const { W, H } = this.frame
    return V((l.x - 0.5) * W, (0.5 - l.y) * H, this.zAt(l.x, l.y))
  }
  // direction between two landmarks in 3D (MediaPipe world coords → scene axes)
  D(a, b) {
    const p = this.person
    if (p.kind === 'mannequin') return p.J[b].clone().sub(p.J[a]).normalize()
    const w = p.world
    if (!w) return this.P(b).sub(this.P(a)).normalize()
    return V(w[b].x - w[a].x, -(w[b].y - w[a].y), -(w[b].z - w[a].z)).normalize()
  }
  vis(i) { return this.person.kind === 'mannequin' ? 1 : this.person.lm[i]?.visibility ?? 1 }
  lowestY() { let m = 1; [27, 28, 29, 30, 31, 32].forEach((i) => { m = Math.min(m, this.P(i).y) }); return m }
  frameCamera() {
    const { W } = this.frame || { W: 1.2 }
    const fit = Math.max(2.2, W * 1.1) / (2 * Math.tan((this.camera.fov * Math.PI) / 360))
    this.camera.position.set(0, 0, Math.max(3.2, fit * (this.camera.aspect < 0.8 ? 1.15 : 1)))
    this.controls.target.set(0, 0, 0); this.controls.update()
  }

  async setProduct(product, cat, group) {
    this.productGroup.clear()
    this.product = { product, type: cat?.tryOn || 'top', group }
    const obj = await productObject(product, group)
    this.base = obj
    this.fit()
  }
  adjust(t) { this.tweak = { ...this.tweak, ...t }; this.fit() }
  setVisible(v) { this.productGroup.visible = v }

  fit() {
    if (!this.person || !this.base) return
    this.productGroup.clear()
    const { type } = this.product
    const k = this.tweak.scale, dy = this.tweak.dy
    const isGlb = !!this.product.product.model
    const shL = this.P(11), shR = this.P(12), hipL = this.P(23), hipR = this.P(24)
    const shMid = shL.clone().add(shR).multiplyScalar(0.5), hipMid = hipL.clone().add(hipR).multiplyScalar(0.5)
    const shW = Math.hypot(shL.x - shR.x, shL.y - shR.y), torso = Math.max(0.2, shMid.y - hipMid.y)
    const roll = Math.atan2(shL.y - shR.y, shL.x - shR.x)

    const place = (obj, pos, basis, size, axis = 'max', mirror = false) => {
      const o = obj.clone(true)
      const box = new THREE.Box3().setFromObject(o); const s = box.getSize(V()); const c = box.getCenter(V())
      const pivot = new THREE.Group(); o.position.sub(c); pivot.add(o)
      const ref = axis === 'x' ? s.x : axis === 'y' ? s.y : Math.max(s.x, s.y, s.z)
      pivot.scale.setScalar((size * k) / ref)
      if (mirror) pivot.scale.z *= -1
      if (basis) pivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...basis))
      pivot.position.copy(pos).add(V(0, dy, 0))
      this.productGroup.add(pivot)
      return pivot
    }
    const basisFrom = (xDir, upHint = V(0, 1, 0)) => {
      const x = xDir.clone().normalize()
      let y = upHint.clone().sub(x.clone().multiplyScalar(upHint.dot(x))); if (y.lengthSq() < 1e-4) y = V(0, 0, 1); y.normalize()
      const z = x.clone().cross(y).normalize()
      return [x, y, z]
    }

    if (type === 'wrist') {
      const side = this.vis(15) >= this.vis(16) ? [15, 13] : [16, 14]
      const W = this.P(side[0]), E = this.P(side[1])
      const fore = W.clone().sub(E); const len = fore.length()
      const pos = W.clone().lerp(E, 0.14); pos.z += 0.02
      const x = fore.clone().normalize()
      const zc = V(0, 0, 1).sub(x.clone().multiplyScalar(x.z)).normalize()
      const y = zc.clone().cross(x).normalize()
      place(this.base, pos, [x, y, zc], len * 0.42, 'y')
    } else if (type === 'face') {
      const L = this.P(2), R = this.P(5), N = this.P(0)
      const eyeW = Math.hypot(L.x - R.x, L.y - R.y)
      const pos = L.clone().add(R).multiplyScalar(0.5); pos.y -= eyeW * 0.05; pos.z = Math.max(pos.z, N.z) + 0.04
      const yaw = this.person.kind === 'photo' && this.person.world ? this.D(5, 2) : V(1, 0, 0)
      place(this.base, pos, basisFrom(V(yaw.x, L.y - R.y, yaw.z)), eyeW * 2.5, 'x')
    } else if (type === 'head') {
      const L = this.P(7), R = this.P(8), eyes = this.P(2).add(this.P(5)).multiplyScalar(0.5)
      const headW = Math.max(0.08, Math.hypot(L.x - R.x, L.y - R.y))
      const s = new THREE.Box3().setFromObject(this.base).getSize(V())
      const wide = s.x / s.y > 1.7
      const width = headW * (wide ? 2.6 : 1.45)
      const pos = L.clone().add(R).multiplyScalar(0.5); pos.y = eyes.y + headW * 0.28 + (width * s.y / s.x) / 2; pos.z = Math.max(L.z, R.z) + 0.03
      const p = place(this.base, pos, null, width, 'x'); p.rotation.z = Math.atan2(L.y - R.y, L.x - R.x)
    } else if (type === 'feet') {
      if (isGlb) {
        [[29, 31, 27, false], [30, 32, 28, true]].forEach(([h, t, a, mir]) => {
          const heel = this.P(h), toe = this.P(t)
          const len2d = Math.hypot(heel.x - toe.x, heel.y - toe.y)
          let dir = this.D(h, t); dir.y *= 0.25
          if (this.person.kind === 'mannequin') dir = V(0, 0, 1)
          const len = Math.max(len2d, shW * 0.62)
          const pos = heel.clone().lerp(toe, 0.5); pos.y = Math.min(heel.y, toe.y) + len * 0.12; pos.z += 0.03
          place(this.base, pos, basisFrom(dir), len * 1.25, 'x', mir)
        })
      } else {
        const a = this.P(27), b = this.P(28), ta = this.P(31), tb = this.P(32)
        const footW = Math.hypot(a.x - b.x, a.y - b.y) + shW * 0.7
        const pos = ta.clone().add(tb).multiplyScalar(0.5); const s = new THREE.Box3().setFromObject(this.base).getSize(V())
        pos.y = Math.min(ta.y, tb.y, a.y - 0.05) + (footW * s.y / s.x) * 0.4; pos.z = Math.max(a.z, b.z) + 0.06
        place(this.base, pos, null, footW, 'x')
      }
    } else {
      // garments from photos: fit top and bottom edges to body landmarks
      const kneeMid = this.P(25).add(this.P(26)).multiplyScalar(0.5)
      const ankMid = this.P(27).add(this.P(28)).multiplyScalar(0.5)
      let top, bot, widthTarget, cx
      if (type === 'skirt') { top = hipMid.y + torso * 0.2; bot = kneeMid.y - torso * 0.05; widthTarget = Math.hypot(hipL.x - hipR.x, hipL.y - hipR.y) * 2.6; cx = hipMid.x }
      else {
        top = shMid.y + torso * 0.17; cx = (shMid.x + hipMid.x) / 2
        bot = type === 'dress' ? kneeMid.y - (kneeMid.y - ankMid.y) * 0.15 : type === 'coat' ? hipMid.y - torso * 0.55 : hipMid.y - torso * 0.12
        widthTarget = shW * (type === 'dress' ? 1.75 : 2.05)
      }
      const s = new THREE.Box3().setFromObject(this.base).getSize(V())
      const h = (top - bot) * k
      const natural = (h * s.x) / s.y
      const width = THREE.MathUtils.clamp(natural, widthTarget * 0.75 * k, widthTarget * 1.2 * k)
      const o = this.base.clone(true)
      const box = new THREE.Box3().setFromObject(o); const c = box.getCenter(V())
      o.position.sub(c)
      const pivot = new THREE.Group(); pivot.add(o)
      pivot.scale.set(width / s.x, h / s.y, (width / s.x) * 0.9)
      pivot.position.set(cx, (top + bot) / 2 + dy, this.zAt ? Math.max(this.P(11).z, this.P(23).z, 0.08) + 0.06 : 0.1)
      if (this.person.kind === 'mannequin') pivot.position.z = 0.16
      pivot.rotation.z = roll
      this.productGroup.add(pivot)
    }
  }

  snapshot() { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png') }
  dispose() {
    this.running = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls.dispose()
    this.renderer.dispose(); this.renderer.domElement.remove()
  }
}
