import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import Orbit from './Orbit'
import * as THREE from 'three'
import { productObject, normalize, variantNames, setVariant, roomEnv } from './loaders'
import { DPR, LOW_END, REDUCED_MOTION } from '../../lib/perf'

/* Soft ground shadow drawn once into a tiny canvas texture — free compared with real shadows. */
function GroundShadow({ size = 1.6 }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 4, 64, 64, 62)
    r.addColorStop(0, 'rgba(0,0,0,.42)'); r.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.002} scale={[size * 1.25, size * 0.6, 1]}>
      <planeGeometry />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  )
}

/* Pull the camera back on narrow/portrait boxes so the product always fits. */
function CamFit({ z }) {
  const { camera, size, invalidate } = useThree()
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    camera.position.setLength(z * Math.max(1, 1.15 / aspect))
    camera.updateProjectionMatrix(); invalidate()
  }, [size.width, size.height, z])
  return null
}

function Env() {
  const { gl, scene } = useThree()
  useEffect(() => {
    if (LOW_END) return
    scene.environment = roomEnv(gl)
    return () => { scene.environment = null }
  }, [gl, scene])
  return null
}

function Product({ product, group, variant, onReady, spin }) {
  const [obj, setObj] = useState(null)
  const ref = useRef()
  const { invalidate } = useThree()
  useEffect(() => {
    let live = true
    productObject(product, group).then((o) => {
      if (!live) return
      normalize(o, 1.6)
      setObj(o)
      onReady?.(variantNames(o), o.userData.stats, null, new THREE.Box3().setFromObject(o).max.y)
      invalidate()
    }).catch((e) => { console.error(e); onReady?.([], null, e) })
    return () => { live = false }
  }, [product, group])
  useEffect(() => { if (obj && variant) setVariant(obj, variant).then(() => invalidate()) }, [obj, variant])
  // entrance: rise + settle
  useFrame((_, dt) => {
    if (!ref.current) return
    const g = ref.current
    if (g.scale.x < 0.999) { g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, 1, 6, dt)); invalidate() }
  })
  if (!obj) return null
  return <group ref={ref} scale={0.6}><primitive object={obj} /></group>
}

export default function Viewer3D({ product, group, className = '', variant, onVariants, onStats, autoRotate = true, interactive = true, camZ = 3.9 }) {
  const [ready, setReady] = useState(false)
  const [err, setErr] = useState(null)
  const [visible, setVisible] = useState(true)
  const [touched, setTouched] = useState(false)
  const [cy, setCy] = useState(0.75)
  const box = useRef(null)
  useEffect(() => {
    const el = box.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const spinning = autoRotate && !touched && !REDUCED_MOTION
  // Render continuously only while visible and moving; otherwise on demand.
  const loop = visible && (spinning || !LOW_END) ? 'always' : 'demand'
  return (
    <div ref={box} className={/\b(absolute|fixed)\b/.test(className) ? className : `relative ${className}`}>
      {!ready && !err && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center gap-3 text-muted text-sm">
            <span className="h-10 w-10 rounded-full border-2 border-current border-t-transparent animate-spin" />
            {product.model ? 'Loading 3D model…' : 'Building 3D from photos…'}
          </div>
        </div>
      )}
      {err && <div className="absolute inset-0 grid place-items-center text-sm text-muted p-6 text-center">3D isn’t available on this device. Photos are shown instead.</div>}
      <Canvas dpr={DPR} frameloop={loop} gl={{ antialias: !LOW_END, powerPreference: 'low-power', alpha: true }}
        camera={{ position: [0, 0.9, camZ], fov: 32 }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05 }}
        onPointerDown={() => setTouched(true)} style={{ touchAction: interactive ? 'none' : 'auto' }}>
        <hemisphereLight args={['#ffffff', '#8a7f72', LOW_END ? 1.6 : 0.7]} />
        <directionalLight position={[2.5, 4, 3]} intensity={LOW_END ? 1.6 : 1.2} />
        <directionalLight position={[-3, 2, -2]} intensity={0.45} />
        <Env />
        <CamFit z={Math.hypot(0.9, camZ)} />
        <Suspense fallback={null}>
          <Product product={product} group={group} variant={variant}
            onReady={(v, stats, e, h) => { if (e) setErr(e); else { setReady(true); if (h) setCy(h / 2); onVariants?.(v); onStats?.(stats) } }} />
        </Suspense>
        <GroundShadow />
        {interactive && <Orbit enablePan={false} enableDamping autoRotate={spinning} autoRotateSpeed={1.6}
          minDistance={1.6} maxDistance={5} minPolarAngle={0.25} maxPolarAngle={Math.PI / 1.9} target={[0, cy, 0]} />}
      </Canvas>
    </div>
  )
}
