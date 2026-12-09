import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { inflate, DEPTH_BY_GROUP } from './inflate'
import { imgSrc } from '../ui'
import { blobUrl } from '../../lib/idb'
import { binUrl } from '../../lib/bin'
import { GRID_RES } from '../../lib/perf'

let loader
function gltfLoader() {
  if (!loader) { loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder) }
  return loader
}
const cache = new Map()
const gltfOf = new WeakMap() // root → gltf (userData must stay JSON-safe)
const origMat = new WeakMap()
const srcOf = new WeakMap() // cloned mesh → original mesh (variant lookup)

async function resolveImg(k) {
  if (!k) return null
  if (k.startsWith('idb:')) return blobUrl(k.slice(4))
  return imgSrc(k, 800)
}

/* Returns a fresh Object3D for a product: its GLB, a generated GLB saved by the admin,
   or a mesh inflated live from its photos. Results are cached and cloned. */
export async function productObject(product, group = 'clothing') {
  const key = `${product.id}:${product.model?.src || ''}:${product.images?.[0] || ''}`
  if (!cache.has(key)) cache.set(key, (async () => {
    if (product.model?.src) {
      const url = product.model.src.startsWith('idb:') ? await blobUrl(product.model.src.slice(4)) : await binUrl(`./${product.model.src}`)
      const gltf = await gltfLoader().loadAsync(url)
      gltfOf.set(gltf.scene, gltf)
      return gltf.scene
    }
    const v = product.views || {}
    const front = await resolveImg(v.front || product.images[0])
    const back = await resolveImg(v.back)
    const side = await resolveImg(v.side)
    return inflate({ front, back, side }, { res: GRID_RES, depth: DEPTH_BY_GROUP[group] ?? 0.12, wrap: group === 'clothing' ? 0.12 : 0 })
  })())
  const base = await cache.get(key)
  const obj = base.clone(true)
  if (gltfOf.has(base)) {
    gltfOf.set(obj, gltfOf.get(base))
    const src = []; base.traverse((o) => src.push(o))
    let i = 0; obj.traverse((o) => { srcOf.set(o, src[i++]) })
  }
  return obj
}

/* Center an object on the origin, sitting on y=0, scaled to fit `size`. */
export function normalize(obj, size = 1.6) {
  const box = new THREE.Box3().setFromObject(obj)
  const s = new THREE.Vector3(); box.getSize(s)
  const k = size / Math.max(s.x, s.y, s.z || 0.0001)
  obj.scale.multiplyScalar(k)
  const box2 = new THREE.Box3().setFromObject(obj)
  const c = new THREE.Vector3(); box2.getCenter(c)
  obj.position.sub(new THREE.Vector3(c.x, box2.min.y, c.z))
  return obj
}

/* KHR_materials_variants (colourways baked into a GLB). */
export function variantNames(obj) {
  return gltfOf.get(obj)?.parser.json.extensions?.KHR_materials_variants?.variants.map((v) => v.name) || []
}
export async function setVariant(obj, name) {
  const gltf = gltfOf.get(obj)
  if (!gltf) return
  const parser = gltf.parser
  const names = variantNames(obj)
  const vi = names.indexOf(name)
  const jobs = []
  obj.traverse((m) => {
    if (!m.isMesh) return
    const a = parser.associations.get(srcOf.get(m) || m)
    if (!origMat.has(m)) origMat.set(m, m.material)
    if (!a || a.primitives === undefined) return
    const prim = parser.json.meshes[a.meshes]?.primitives[a.primitives]
    const map = prim?.extensions?.KHR_materials_variants?.mappings?.find((mp) => mp.variants.includes(vi))
    if (map) jobs.push(parser.getDependency('material', map.material).then((mat) => { m.material = mat }))
    else m.material = origMat.get(m)
  })
  await Promise.all(jobs)
}

let envTex
export function roomEnv(gl) {
  if (!envTex) {
    const pm = new THREE.PMREMGenerator(gl)
    envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture
    pm.dispose()
  }
  return envTex
}
