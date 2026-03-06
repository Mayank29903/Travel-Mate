import React from 'react'
import * as THREE from 'three'

export function OrbScene({
  className = '',
  primaryColor = '#0ea5e9',
  secondaryColor = '#eab308',
  speed = 0.0025,
}) {
  const canvasRef = React.useRef(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    camera.position.z = 4.6

    const group = new THREE.Group()
    scene.add(group)

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.25, 1),
      new THREE.MeshStandardMaterial({
        color: primaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.44,
      })
    )

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 32, 32),
      new THREE.MeshStandardMaterial({
        color: secondaryColor,
        transparent: true,
        opacity: 0.16,
        emissive: secondaryColor,
        emissiveIntensity: 0.22,
      })
    )

    group.add(shell)
    group.add(core)

    const particles = new THREE.BufferGeometry()
    const positions = new Float32Array(240 * 3)
    for (let i = 0; i < 240; i += 1) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 8
      positions[i3 + 1] = (Math.random() - 0.5) * 6
      positions[i3 + 2] = (Math.random() - 0.5) * 8
    }
    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const stars = new THREE.Points(
      particles,
      new THREE.PointsMaterial({
        color: '#ffffff',
        size: 0.03,
        transparent: true,
        opacity: 0.6,
      })
    )
    scene.add(stars)

    const ambient = new THREE.AmbientLight('#ffffff', 0.42)
    const key = new THREE.PointLight(primaryColor, 1.2, 10, 2)
    key.position.set(2.6, 2.4, 3.1)
    const fill = new THREE.PointLight(secondaryColor, 0.8, 8, 2)
    fill.position.set(-2.4, -1.3, 2.8)
    scene.add(ambient, key, fill)

    const resize = () => {
      const host = canvas.parentElement
      if (!host) return
      const width = host.clientWidth || 1
      const height = host.clientHeight || 1
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    const observer = new ResizeObserver(() => resize())
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement)
    }
    resize()

    let rafId = 0
    let pointerX = 0
    let pointerY = 0

    const onPointerMove = (event) => {
      const host = canvas.parentElement
      if (!host) return
      const rect = host.getBoundingClientRect()
      pointerX = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.4
      pointerY = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.4
    }

    window.addEventListener('pointermove', onPointerMove)

    const tick = () => {
      group.rotation.y += speed
      group.rotation.x += speed * 0.35
      group.position.x += (pointerX - group.position.x) * 0.03
      group.position.y += (-pointerY - group.position.y) * 0.03
      stars.rotation.y -= speed * 0.22
      stars.rotation.x += speed * 0.12
      renderer.render(scene, camera)
      rafId = window.requestAnimationFrame(tick)
    }

    tick()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      observer.disconnect()
      particles.dispose()
      shell.geometry.dispose()
      shell.material.dispose()
      core.geometry.dispose()
      core.material.dispose()
      stars.material.dispose()
      renderer.dispose()
    }
  }, [primaryColor, secondaryColor, speed])

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full opacity-90" />
    </div>
  )
}

export default OrbScene
