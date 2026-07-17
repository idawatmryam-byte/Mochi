import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const FACE_SIZE = 256

function cssColor(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}

function drawFace(ctx, state, lineColor, cheekColor) {
  ctx.clearRect(0, 0, FACE_SIZE, FACE_SIZE)
  ctx.lineWidth = 9
  ctx.lineCap = 'round'
  ctx.strokeStyle = lineColor
  ctx.fillStyle = lineColor

  const cheeks = state === 'happy' || state === 'playful'
  if (cheeks) {
    ctx.save()
    ctx.fillStyle = cheekColor
    ctx.globalAlpha = 0.7
    ctx.beginPath()
    ctx.arc(42, 150, 17, 0, Math.PI * 2)
    ctx.arc(214, 150, 17, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  ctx.beginPath()
  switch (state) {
    case 'happy':
      ctx.moveTo(56, 116)
      ctx.quadraticCurveTo(78, 88, 100, 116)
      ctx.moveTo(156, 116)
      ctx.quadraticCurveTo(178, 88, 200, 116)
      ctx.moveTo(88, 146)
      ctx.quadraticCurveTo(128, 184, 168, 146)
      break
    case 'sleepy':
      ctx.moveTo(56, 112)
      ctx.lineTo(100, 112)
      ctx.moveTo(156, 112)
      ctx.lineTo(200, 112)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(128, 154, 9, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      return
    case 'comforting':
      ctx.moveTo(56, 118)
      ctx.quadraticCurveTo(78, 100, 100, 118)
      ctx.moveTo(156, 118)
      ctx.quadraticCurveTo(178, 100, 200, 118)
      ctx.moveTo(106, 150)
      ctx.quadraticCurveTo(128, 160, 150, 150)
      break
    case 'playful':
      ctx.moveTo(60, 100)
      ctx.lineTo(96, 128)
      ctx.moveTo(96, 100)
      ctx.lineTo(60, 128)
      ctx.moveTo(156, 116)
      ctx.quadraticCurveTo(178, 88, 200, 116)
      ctx.moveTo(82, 140)
      ctx.quadraticCurveTo(128, 196, 174, 140)
      break
    case 'calm':
    default:
      ctx.moveTo(56, 114)
      ctx.quadraticCurveTo(78, 106, 100, 114)
      ctx.moveTo(156, 114)
      ctx.quadraticCurveTo(178, 106, 200, 114)
      ctx.moveTo(104, 148)
      ctx.quadraticCurveTo(128, 162, 152, 148)
      break
  }
  ctx.stroke()
}

export default function Creature3D({ state = 'calm', bump = 0 }) {
  const mountRef = useRef(null)
  const stateRef = useRef(state)
  const apiRef = useRef(null)

  // keep latest state visible to the render loop, and refresh the face texture
  useEffect(() => {
    stateRef.current = state
    apiRef.current?.refreshFace()
  }, [state])

  // a bump (mood tap / care action) makes Mochi hop
  useEffect(() => {
    if (bump > 0) apiRef.current?.jump()
  }, [bump])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)
    renderer.domElement.style.cursor = 'pointer'
    renderer.domElement.style.touchAction = 'manipulation'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
    camera.position.set(0, 0.5, 5.4)
    camera.lookAt(0, -0.1, 0)

    scene.add(new THREE.AmbientLight(0xffffff, 1.7))
    const sun = new THREE.DirectionalLight(0xfff4ea, 1.4)
    sun.position.set(2, 4, 5)
    scene.add(sun)
    const fill = new THREE.DirectionalLight(0xffe8dd, 0.35)
    fill.position.set(-3, -1, 2)
    scene.add(fill)

    const bodyMaterial = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 })
    const group = new THREE.Group()
    scene.add(group)

    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), bodyMaterial)
    body.scale.set(1.12, 0.95, 1)
    group.add(body)

    const earGeometry = new THREE.SphereGeometry(0.3, 32, 24)
    const earL = new THREE.Mesh(earGeometry, bodyMaterial)
    earL.position.set(-0.62, 0.86, -0.05)
    const earR = new THREE.Mesh(earGeometry, bodyMaterial)
    earR.position.set(0.62, 0.86, -0.05)
    group.add(earL, earR)

    // 2D face: hand-drawn canvas texture on a flat plane hovering on the 3D body
    const faceCanvas = document.createElement('canvas')
    faceCanvas.width = FACE_SIZE
    faceCanvas.height = FACE_SIZE
    const faceCtx = faceCanvas.getContext('2d')
    const faceTexture = new THREE.CanvasTexture(faceCanvas)
    faceTexture.colorSpace = THREE.SRGBColorSpace
    const faceMaterial = new THREE.MeshBasicMaterial({ map: faceTexture, transparent: true })
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), faceMaterial)
    face.position.set(0, 0.02, 1.0)
    group.add(face)

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 40),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.13 }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = -1.02
    scene.add(shadow)

    function applyThemeColors() {
      bodyMaterial.color.set(cssColor('--creature-body', '#f7d9c4'))
      drawFace(
        faceCtx,
        stateRef.current,
        cssColor('--creature-line', '#4a3f3b'),
        cssColor('--accent-strong', '#e08e72'),
      )
      faceTexture.needsUpdate = true
    }
    applyThemeColors()

    const themeObserver = new MutationObserver(applyThemeColors)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
    colorScheme.addEventListener('change', applyThemeColors)

    // --- jump physics ---
    const GRAVITY = 10
    const phys = {
      y: 0,
      x: 0,
      vy: 0,
      vx: 0,
      airborne: false,
      squash: 0,
      hopCooldown: 0,
      direction: 1,
    }

    function jump(strength = 3.6, vx = 0) {
      if (phys.airborne) return
      phys.vy = prefersReducedMotion.matches ? strength * 0.55 : strength
      phys.vx = prefersReducedMotion.matches ? 0 : vx
      phys.airborne = true
    }

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    function onPointerDown(event) {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      if (raycaster.intersectObjects([body, earL, earR, face]).length > 0) {
        jump(3.6, 0)
      }
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)

    function resize() {
      const w = mount.clientWidth
      const h = mount.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(mount)

    const clock = new THREE.Clock()
    let raf = 0

    function animate() {
      raf = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.033)
      const t = clock.elapsedTime
      const s = stateRef.current
      const reduced = prefersReducedMotion.matches

      // physics integration
      if (phys.airborne) {
        phys.y += phys.vy * dt
        phys.x += phys.vx * dt
        phys.vy -= GRAVITY * dt
        if (phys.x > 1.25 || phys.x < -1.25) {
          phys.x = THREE.MathUtils.clamp(phys.x, -1.25, 1.25)
          phys.vx *= -1
          phys.direction *= -1
        }
        if (phys.y <= 0) {
          phys.y = 0
          phys.vy = 0
          phys.vx = 0
          phys.airborne = false
          phys.squash = reduced ? 0 : 0.22
          phys.hopCooldown = 0.55 + Math.random() * 0.4
        }
      } else {
        phys.hopCooldown -= dt
        // playful Mochi hops around on its own
        if (s === 'playful' && !reduced && phys.hopCooldown <= 0) {
          if (Math.abs(phys.x + phys.direction) > 1.25) phys.direction *= -1
          jump(2.6 + Math.random() * 0.8, phys.direction * (0.9 + Math.random() * 0.5))
        }
        // drift back to center when not playful
        if (s !== 'playful' && Math.abs(phys.x) > 0.01) {
          phys.x = THREE.MathUtils.damp(phys.x, 0, 3, dt)
        }
      }

      // idle motion per state (grounded only)
      let idleY = 0
      let idleRot = 0
      let breathe = 0
      if (!reduced && !phys.airborne) {
        switch (s) {
          case 'happy':
            idleY = Math.abs(Math.sin(t * 2.6)) * 0.09
            break
          case 'calm':
            idleRot = Math.sin(t * 1.1) * 0.045
            breathe = Math.sin(t * 1.6) * 0.012
            break
          case 'sleepy':
            breathe = Math.sin(t * 0.9) * 0.025
            idleY = Math.sin(t * 0.9) * -0.02
            break
          case 'comforting':
            breathe = Math.sin(t * 1.2) * 0.018
            break
          case 'playful':
            idleRot = Math.sin(t * 5) * 0.03
            break
          default:
            break
        }
      }

      // squash & stretch
      phys.squash = Math.max(0, phys.squash - dt)
      let stretch = 1
      if (phys.airborne) {
        stretch = THREE.MathUtils.clamp(1 + phys.vy * 0.035, 0.88, 1.14)
      } else if (phys.squash > 0) {
        stretch = 1 - Math.sin((phys.squash / 0.22) * Math.PI) * 0.16
      }

      group.position.set(phys.x, phys.y + idleY, 0)
      group.scale.set((1 / Math.sqrt(stretch)) * (1 - breathe * 0.5), stretch * (1 + breathe), 1)
      group.rotation.z = idleRot + (phys.airborne ? -phys.vx * 0.06 : 0)

      const height = phys.y + idleY
      shadow.position.x = phys.x
      shadow.scale.setScalar(Math.max(0.55, 1 - height * 0.32))
      shadow.material.opacity = Math.max(0.05, 0.13 - height * 0.04)

      renderer.render(scene, camera)
    }
    animate()

    apiRef.current = {
      jump: () => jump(3.6, 0),
      refreshFace: applyThemeColors,
    }

    return () => {
      cancelAnimationFrame(raf)
      apiRef.current = null
      themeObserver.disconnect()
      colorScheme.removeEventListener('change', applyThemeColors)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      mount.removeChild(renderer.domElement)
      body.geometry.dispose()
      earGeometry.dispose()
      face.geometry.dispose()
      shadow.geometry.dispose()
      shadow.material.dispose()
      bodyMaterial.dispose()
      faceMaterial.dispose()
      faceTexture.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div className="creature3d" aria-hidden="true">
      <div className="creature3d-canvas" ref={mountRef} />
      {state === 'sleepy' && (
        <div className="zzz">
          <span>z</span>
          <span>z</span>
          <span>z</span>
        </div>
      )}
    </div>
  )
}
