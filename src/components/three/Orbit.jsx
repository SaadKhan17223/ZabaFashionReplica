import { useEffect, useMemo } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { OrbitControls as Impl } from 'three/examples/jsm/controls/OrbitControls.js'

/* Minimal orbit controls (replaces @react-three/drei to keep the 3D bundle small). */
export default function Orbit({ target = [0, 0, 0], autoRotate = false, autoRotateSpeed = 2, enableDamping = true, ...props }) {
  const { camera, gl, invalidate } = useThree()
  const c = useMemo(() => new Impl(camera, gl.domElement), [camera, gl])
  useEffect(() => {
    Object.assign(c, props, { autoRotate, autoRotateSpeed, enableDamping })
    c.target.set(...target)
    c.update()
  })
  useEffect(() => {
    const on = () => invalidate()
    c.addEventListener('change', on)
    return () => { c.removeEventListener('change', on); c.dispose() }
  }, [c])
  useFrame(() => { if (c.enableDamping || c.autoRotate) c.update() })
  return null
}
