import React from 'react'
import * as THREE from 'three'

export function OrbScene({
  className = '',
  primaryColor = '#0ea5e9',
  secondaryColor = '#eab308',
  speed = 0.0025,
  variant = 'default',
  particleCount = 220,
}) {
  const canvasRef = React.useRef(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return undefined
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    const variants = {
      default: {
        shellOpacity: 0.34,
        coreOpacity: 0.14,
        emissiveIntensity: 0.2,
        ringOpacity: 0.28,
        starsOpacity: 0.56,
      },
      hero: {
        shellOpacity: 0.4,
        coreOpacity: 0.2,
        emissiveIntensity: 0.28,
        ringOpacity: 0.32,
        starsOpacity: 0.62,
      },
      auth: {
        shellOpacity: 0.28,
        coreOpacity: 0.1,
        emissiveIntensity: 0.18,
        ringOpacity: 0.24,
        starsOpacity: 0.44,
      },
    }
    const config = variants[variant] || variants.default

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    camera.position.z = 4.6
    const clock = new THREE.Clock()

    const group = new THREE.Group()
    scene.add(group)

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.25, 1),
      new THREE.MeshStandardMaterial({
        color: primaryColor,
        wireframe: true,
        transparent: true,
        opacity: config.shellOpacity,
      })
    )

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 32, 32),
      new THREE.MeshStandardMaterial({
        color: secondaryColor,
        transparent: true,
        opacity: config.coreOpacity,
        emissive: secondaryColor,
        emissiveIntensity: config.emissiveIntensity,
      })
    )

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.03, 16, 120),
      new THREE.MeshBasicMaterial({
        color: primaryColor,
        transparent: true,
        opacity: config.ringOpacity,
      })
    )
    ring.rotation.x = Math.PI / 3
    ring.rotation.y = Math.PI / 10

    const satelliteMaterial = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: primaryColor,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0.85,
    })
    const satelliteOne = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), satelliteMaterial)
    const satelliteTwo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), satelliteMaterial.clone())

    group.add(shell, core, ring, satelliteOne, satelliteTwo)

    const particles = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i += 1) {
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
        opacity: config.starsOpacity,
      })
    )
    scene.add(stars)

    const ambient = new THREE.AmbientLight('#ffffff', 0.45)
    const key = new THREE.PointLight(primaryColor, 1.2, 10, 2)
    key.position.set(2.6, 2.4, 3.1)
    const fill = new THREE.PointLight(secondaryColor, 0.75, 8, 2)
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
      const elapsed = clock.getElapsedTime()
      group.rotation.y += speed
      group.rotation.x += speed * 0.35
      group.position.x += (pointerX - group.position.x) * 0.03
      group.position.y += (-pointerY - group.position.y) * 0.03
      core.scale.setScalar(1 + Math.sin(elapsed * 1.6) * 0.04)
      ring.rotation.z += speed * 0.8
      satelliteOne.position.set(
        Math.cos(elapsed * 1.2) * 1.9,
        Math.sin(elapsed * 0.8) * 0.2,
        Math.sin(elapsed * 1.2) * 1.9
      )
      satelliteTwo.position.set(
        Math.cos(elapsed * 0.9 + Math.PI) * 1.45,
        Math.sin(elapsed * 1.1 + Math.PI) * 0.18,
        Math.sin(elapsed * 0.9 + Math.PI) * 1.45
      )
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
      ring.geometry.dispose()
      ring.material.dispose()
      satelliteOne.geometry.dispose()
      satelliteOne.material.dispose()
      satelliteTwo.geometry.dispose()
      satelliteTwo.material.dispose()
      stars.material.dispose()
      renderer.dispose()
    }
  }, [particleCount, primaryColor, secondaryColor, speed, variant])

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full opacity-90" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0)_34%,rgba(2,6,23,0.42)_100%)]" />
    </div>
  )
}

export default OrbScene
