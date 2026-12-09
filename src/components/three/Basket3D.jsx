import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import Orbit from './Orbit'
import * as THREE from 'three'
import { productObject, normalize, roomEnv } from './loaders'
import { DPR, LOW_END } from '../../lib/perf'

/* ---------- procedural wicker basket (no download) ---------- */
function weaveTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#7a5530'; g.fillRect(0, 0, 256, 256)
  const cell = 32
  for (let y = 0; y < 256; y += cell) for (let x = 0; x < 256; x += cell) {
    const odd = ((x + y) / cell) % 2
    const grd = odd ? g.createLinearGradient(x, y, x + cell, y) : g.createLinearGradient(x, y, x, y + cell)
    grd.addColorStop(0, '#8d6234'); grd.addColorStop(0.5, '#c79a5c'); grd.addColorStop(1, '#8d6234')
    g.fillStyle = grd
    odd ? g.fillRect(x + 2, y + 5, cell - 4, cell - 10) : g.fillRect(x + 5, y + 2, cell - 10, cell - 4)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 2.4); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}

function Basket() {
  const { tex, lathe } = useMemo(() => {
    const pts = []
    const H = 0.72, R0 = 0.78, R1 = 1.08
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(R0 + (R1 - R0) * Math.pow(t, 0.9), t * H)) }
    const lathe = new THREE.LatheGeometry([new THREE.Vector2(0, 0.001), new THREE.Vector2(R0 * 0.98, 0), ...pts], LOW_END ? 32 : 56)
    return { tex: weaveTexture(), lathe }
  }, [])
  return (
    <group>
      <mesh geometry={lathe}>
        <meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.72} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.08, 0.055, 10, LOW_END ? 40 : 72]} />
        <meshStandardMaterial color="#6b4524" roughness={0.75} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.1, 0.72, 0]} rotation={[0, s > 0 ? 0 : Math.PI, Math.PI / 2]}>
          <torusGeometry args={[0.2, 0.04, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#5e3c1f" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- layout: tiered rows so every item stays visible ---------- */
function layout(n) {
  const cols = n <= 2 ? n : n <= 6 ? 3 : 4
  const rows = Math.ceil(n / cols)
  const scale = Math.max(0.36, 0.8 / (1 + 0.25 * (rows - 1)) / (cols > 3 ? 1.15 : 1))
  const out = []
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols), col = i % cols
    const inRow = Math.min(cols, n - row * cols)
    const back = rows === 1 ? 0.5 : 1 - row / (rows - 1) // 1 = back row
    const x = (col - (inRow - 1) / 2) * (1.75 / Math.max(cols, 2)) * (0.9 + back * 0.15)
    const z = -0.42 + (1 - back) * 0.72
    const y = 0.06 + back * 0.32 * (rows > 1 ? 1 : 0)
    out.push({ pos: [x, y, z], rotZ: -x * 0.28, rotY: ((i * 37) % 7 - 3) * 0.06, scale })
  }
  return out
}

function Item({ entry, slot, group, removing, onGone }) {
  const ref = useRef()
  const [obj, setObj] = useState(null)
  const vel = useRef(0)
  const { invalidate } = useThree()
  useEffect(() => {
    let live = true
    productObject(entry.product, group).then((o) => { if (live) { normalize(o, 0.9); setObj(o); invalidate() } })
    return () => { live = false }
  }, [entry.product])
  useFrame((_, dtRaw) => {
    const g = ref.current
    if (!g) return
    // fixed 60 Hz sub-steps: same motion at 15 fps on a budget phone as at 120 fps
    const total = Math.min(dtRaw, 0.25)
    const steps = Math.max(1, Math.round(total * 60)), dt = total / steps
    let moving = false
    for (let k = 0; k < steps; k++) {
      if (removing) {
        g.scale.multiplyScalar(Math.pow(0.0008, dt)); g.position.y += dt * 2.4; g.rotation.y += dt * 6
        moving = true
      } else {
        const [tx, ty, tz] = slot.pos
        const a = -90 * (g.position.y - ty) - 9 * vel.current
        vel.current += a * dt; g.position.y += vel.current * dt
        g.position.x = THREE.MathUtils.damp(g.position.x, tx, 8, dt)
        g.position.z = THREE.MathUtils.damp(g.position.z, tz, 8, dt)
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, slot.rotZ, 6, dt)
        g.rotation.y = THREE.MathUtils.damp(g.rotation.y, slot.rotY, 6, dt)
        g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, slot.scale, 7, dt))
        moving = Math.abs(g.position.y - ty) > 0.002 || Math.abs(vel.current) > 0.01 || Math.abs(g.position.x - tx) > 0.002 || Math.abs(g.scale.x - slot.scale) > 0.002
      }
    }
    if (removing && g.scale.x < 0.02) { onGone(entry.key); return }
    if (moving) invalidate()
  })
  return (
    <group ref={ref} position={[slot.pos[0], 2.4, slot.pos[2]]} scale={slot.scale} rotation={[0, 2.5, 0]}>
      {obj && <primitive object={obj} />}
    </group>
  )
}

function Scene({ entries, groupOf }) {
  const [rendered, setRendered] = useState(entries)
  const { gl, scene, invalidate } = useThree()
  useEffect(() => { if (!LOW_END) scene.environment = roomEnv(gl) }, [gl, scene])
  useEffect(() => {
    setRendered((prev) => {
      const keys = new Set(entries.map((e) => e.key))
      const exiting = prev.filter((p) => !keys.has(p.key)).map((p) => ({ ...p, removing: true }))
      return [...entries, ...exiting]
    })
    invalidate()
  }, [entries])
  const live = rendered.filter((r) => !r.removing)
  const slots = layout(live.length)
  return (
    <>
      <hemisphereLight args={['#fff8ee', '#5b4a3a', LOW_END ? 1.7 : 0.8]} />
      <directionalLight position={[2, 5, 4]} intensity={1.3} />
      <Basket />
      {rendered.map((e) => {
        const i = live.indexOf(e)
        const slot = i >= 0 ? slots[i] : { pos: [0, 0.3, 0], rotZ: 0, rotY: 0, scale: 0.6 }
        return <Item key={e.key} entry={e} slot={slot} group={groupOf(e.product)} removing={e.removing}
          onGone={(k) => setRendered((r) => r.filter((x) => x.key !== k))} />
      })}
    </>
  )
}

/* entries: [{ key, product }] — one entry per unit (capped per line by the caller). */
export default function Basket3D({ entries, groupOf, className = '', interactive = true }) {
  return (
    <div className={className}>
      <Canvas dpr={DPR} frameloop="demand" gl={{ antialias: !LOW_END, powerPreference: 'low-power', alpha: true }}
        camera={{ position: [0, 2.3, 3.7], fov: 34 }} onCreated={({ gl, camera }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; camera.lookAt(0, 0.45, 0) }}>
        <Scene entries={entries} groupOf={groupOf} />
        {interactive && <Orbit enablePan={false} enableZoom={false} minPolarAngle={0.6} maxPolarAngle={1.25} target={[0, 0.45, 0]} enableDamping />}
      </Canvas>
    </div>
  )
}
