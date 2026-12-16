import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CAMERA_TARGETS, getAllFormations, PARTICLE_COUNT } from './formations'
import { SlideAccents } from './SlideAccents'
import { type PresentationTheme, Starfield } from './Starfield'

interface PresentationSceneProps {
  slideIndex: number
  reducedMotion: boolean
  theme: PresentationTheme
}

const particleVertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  uniform float uIsLight;
  uniform float uScale;
  varying vec3 vColor;
  varying float vDepthAlpha;

  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.5, -mvPosition.z);
    vDepthAlpha = clamp(1.35 - dist * 0.045, 0.35, 1.0);
    float baseScale = uIsLight > 0.5 ? 44.0 : 52.0;
    gl_PointSize = aSize * uPixelRatio * uScale * (baseScale / dist);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const particleFragmentShader = /* glsl */ `
  uniform float uIsLight;
  varying vec3 vColor;
  varying float vDepthAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    if (uIsLight > 0.5) {
      // Crisp studio architectural ink beads on alabaster paper
      float disc = smoothstep(0.5, 0.2, d);
      // Transform bright neon RGB into rich, saturated editorial ink tones
      vec3 c = clamp(vColor, 0.0, 1.0);
      float lum = dot(c, vec3(0.299, 0.587, 0.114));
      vec3 deepened = mix(c * 0.42, pow(c, vec3(1.85)) * 0.68, 0.65);
      // Keep warm amber/coral rich while turning near-white highlights into crisp deep ink
      vec3 inkColor = mix(deepened, vec3(0.05, 0.24, 0.44), smoothstep(0.78, 0.98, lum) * 0.65);
      gl_FragColor = vec4(inkColor, disc * vDepthAlpha * 0.86);
    } else {
      float core = smoothstep(0.5, 0.06, d);
      float halo = pow(1.0 - d * 2.0, 2.1);
      vec3 finalCol = mix(vColor, vec3(1.0), core * 0.38);
      gl_FragColor = vec4(finalCol, halo * vDepthAlpha * 0.92);
    }
  }
`

function MorphingParticleCloud({
  slideIndex,
  reducedMotion,
  theme,
}: {
  slideIndex: number
  reducedMotion: boolean
  theme: PresentationTheme
}) {
  const formations = useMemo(() => getAllFormations(), [])
  const pointsRef = useRef<THREE.Points>(null)
  const size = useThree((s) => s.size)

  const { geometry, material, currentPositions, currentColors, currentSizes } = useMemo(() => {
    const initial = formations[0]
    const pos = new Float32Array(initial.positions)
    const col = new Float32Array(initial.colors)
    const siz = new Float32Array(initial.sizes)

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(siz, 1))

    const mat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uIsLight: { value: 1 },
        uScale: { value: 1 },
      },
    })

    return {
      geometry: geo,
      material: mat,
      currentPositions: pos,
      currentColors: col,
      currentSizes: siz,
    }
  }, [formations])

  useEffect(() => {
    material.uniforms.uScale.value = Math.max(0.28, Math.min(1.15, size.width / 1440))
  }, [material, size.width])

  useEffect(() => {
    const isLight = theme === 'light'
    material.uniforms.uIsLight.value = isLight ? 1 : 0
    material.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending
    material.needsUpdate = true
  }, [material, theme])

  const flowPhaseRef = useRef(0)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const time = state.clock.elapsedTime
    const target = formations[slideIndex] ?? formations[0]
    const tPos = target.positions
    const tCol = target.colors
    const tSiz = target.sizes

    const lerpSpeed = reducedMotion ? 10.0 : 3.2
    const factor = 1 - Math.exp(-lerpSpeed * dt)
    const colorFactor = 1 - Math.exp(-(lerpSpeed * 1.15) * dt)

    if (!reducedMotion) {
      flowPhaseRef.current += dt
    }
    const flowT = flowPhaseRef.current

    const isSphere = slideIndex === 0 || slideIndex === 9
    const isCube = slideIndex === 1
    const isProducts = slideIndex === 3
    const isFlow = slideIndex === 4
    const isOrbits = slideIndex === 6
    const isSpark = slideIndex === 8

    const sphereCenterX = slideIndex === 9 ? 0.0 : 2.15
    const sphereCenterZ = slideIndex === 9 ? -0.4 : -0.35
    const rotAngle = reducedMotion ? 0 : flowT * (slideIndex === 9 ? 0.14 : 0.11)
    const cosR = Math.cos(rotAngle)
    const sinR = Math.sin(rotAngle)

    const prodAngle = reducedMotion ? 0 : flowT * 0.22
    const cosP = Math.cos(prodAngle)
    const sinP = Math.sin(prodAngle)

    const cubeAngleY = reducedMotion ? 0.45 : flowT * 0.18
    const cubeAngleX = reducedMotion ? 0.22 : Math.sin(flowT * 0.25) * 0.12 + 0.22
    const cosCY = Math.cos(cubeAngleY)
    const sinCY = Math.sin(cubeAngleY)
    const cosCX = Math.cos(cubeAngleX)
    const sinCX = Math.sin(cubeAngleX)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      let tx = tPos[i3]
      let ty = tPos[i3 + 1]
      let tz = tPos[i3 + 2]

      if (isSphere) {
        const dx = tx - sphereCenterX
        const dz = tz - sphereCenterZ
        const breathe = reducedMotion ? 1 : 1 + Math.sin(time * 0.9 + i * 0.01) * 0.018
        tx = sphereCenterX + (dx * cosR - dz * sinR) * breathe
        ty = ty * breathe
        tz = sphereCenterZ + (dx * sinR + dz * cosR) * breathe
      } else if (isCube) {
        const dx = tx - 2.25
        const dy = ty + 0.08
        const dz = tz - 0.2
        const ry = dy * cosCX - dz * sinCX
        const rz1 = dy * sinCX + dz * cosCX
        const rx = dx * cosCY + rz1 * sinCY
        const rz = -dx * sinCY + rz1 * cosCY
        tx = 2.25 + rx
        ty = -0.08 + ry
        tz = 0.2 + rz
      } else if (isProducts) {
        const dx = tx - 3.75
        const dz = tz
        tx = 3.75 + (dx * cosP + dz * sinP)
        tz = -dx * sinP + dz * cosP
        if (!reducedMotion) {
          ty += Math.sin(time * 1.1 + i * 0.03) * 0.028
        }
      } else if (isFlow && i >= 1380 && !reducedMotion) {
        const shiftedX = ((tx + 5.2 + flowT * 1.95) % 10.4) - 5.2
        const wave = Math.sin(shiftedX * 0.72 + time * 1.8) * 0.14
        tx = shiftedX
        ty = ty + wave
      } else if (isOrbits && !reducedMotion) {
        const dir = tx < 0 ? -1 : 1
        const pivotX = dir * 2.25
        const dx = tx - pivotX
        const a = dir * flowT * 0.24
        const ca = Math.cos(a)
        const sa = Math.sin(a)
        if (Math.abs(tx) > 0.55) {
          tx = pivotX + dx * ca - tz * sa
          tz = dx * sa + tz * ca
        }
      } else if (isSpark && !reducedMotion) {
        if (i < 1600) {
          const pulse = 1 + Math.sin(time * 3.0) * 0.16
          tx *= pulse
          ty = (ty + 0.05) * pulse - 0.05
          tz = (tz - 0.3) * pulse + 0.3
        } else {
          const len = Math.sqrt(tx * tx + (ty + 0.05) * (ty + 0.05) + tz * tz) || 1
          const expand = ((len + flowT * 0.78) % 5.2) + 0.45
          const scale = expand / len
          tx *= scale
          ty = (ty + 0.05) * scale - 0.05
          tz *= scale
        }
      } else if (!reducedMotion) {
        ty += Math.sin(time * 0.8 + i * 0.07) * 0.035
      }

      currentPositions[i3] += (tx - currentPositions[i3]) * factor
      currentPositions[i3 + 1] += (ty - currentPositions[i3 + 1]) * factor
      currentPositions[i3 + 2] += (tz - currentPositions[i3 + 2]) * factor

      currentColors[i3] += (tCol[i3] - currentColors[i3]) * colorFactor
      currentColors[i3 + 1] += (tCol[i3 + 1] - currentColors[i3 + 1]) * colorFactor
      currentColors[i3 + 2] += (tCol[i3 + 2] - currentColors[i3 + 2]) * colorFactor

      currentSizes[i] += (tSiz[i] - currentSizes[i]) * colorFactor
    }

    geometry.attributes.position.needsUpdate = true
    geometry.attributes.aColor.needsUpdate = true
    geometry.attributes.aSize.needsUpdate = true
  })

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />
}

function CameraRig({
  slideIndex,
  reducedMotion,
}: {
  slideIndex: number
  reducedMotion: boolean
}) {
  const { camera } = useThree()
  const lookAtVec = useRef(new THREE.Vector3(0.25, 0, 0))
  const pointerRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const cfg = CAMERA_TARGETS[slideIndex] ?? CAMERA_TARGETS[0]
    const dampSpeed = reducedMotion ? 10 : 2.6

    const parallaxX = reducedMotion ? 0 : pointerRef.current.x * 0.24
    const parallaxY = reducedMotion ? 0 : -pointerRef.current.y * 0.16

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      cfg.position[0] + parallaxX,
      dampSpeed,
      dt,
    )
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      cfg.position[1] + parallaxY,
      dampSpeed,
      dt,
    )
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      cfg.position[2],
      dampSpeed,
      dt,
    )

    lookAtVec.current.x = THREE.MathUtils.damp(lookAtVec.current.x, cfg.lookAt[0], dampSpeed, dt)
    lookAtVec.current.y = THREE.MathUtils.damp(lookAtVec.current.y, cfg.lookAt[1], dampSpeed, dt)
    lookAtVec.current.z = THREE.MathUtils.damp(lookAtVec.current.z, cfg.lookAt[2], dampSpeed, dt)

    camera.lookAt(lookAtVec.current)
  })

  return null
}

export default function PresentationScene({
  slideIndex,
  reducedMotion,
  theme,
}: PresentationSceneProps) {
  const bgHex = theme === 'light' ? '#f6f7f9' : '#05060a'

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.15, 8.6], fov: 46, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 14, 38]} />
      <CameraRig slideIndex={slideIndex} reducedMotion={reducedMotion} />
      <Starfield reducedMotion={reducedMotion} theme={theme} />
      <MorphingParticleCloud
        slideIndex={slideIndex}
        reducedMotion={reducedMotion}
        theme={theme}
      />
      <SlideAccents slideIndex={slideIndex} reducedMotion={reducedMotion} theme={theme} />
    </Canvas>
  )
}
