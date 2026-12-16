import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

export type PresentationTheme = 'light' | 'dark'

interface StarfieldProps {
  reducedMotion: boolean
  theme: PresentationTheme
}

const STAR_COUNT = 1500

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uScale;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.78 + 0.22 * sin(uTime * 1.1 + position.x * 1.7 + position.y * 2.3);
    vAlpha = aAlpha * twinkle;
    gl_PointSize = aSize * uPixelRatio * uScale * (105.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const starFragmentShader = /* glsl */ `
  uniform float uIsLight;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    if (uIsLight > 0.5) {
      float disc = smoothstep(0.5, 0.16, d);
      vec3 slateDot = vec3(0.32, 0.42, 0.55);
      gl_FragColor = vec4(slateDot, disc * vAlpha * 0.45);
    } else {
      float glow = pow(1.0 - d * 2.0, 2.2);
      vec3 col = mix(vec3(0.45, 0.75, 0.98), vec3(0.92, 0.97, 1.0), glow);
      gl_FragColor = vec4(col, glow * vAlpha);
    }
  }
`

export function Starfield({ reducedMotion, theme }: StarfieldProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const size = useThree((s) => s.size)

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3)
    const sizes = new Float32Array(STAR_COUNT)
    const alphas = new Float32Array(STAR_COUNT)

    let seed = 424242
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 14 + rand() * 32
      const theta = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 6
      sizes[i] = 0.65 + rand() * 1.35
      alphas[i] = 0.18 + rand() * 0.45
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))

    const mat = new THREE.ShaderMaterial({
      vertexShader: starVertexShader,
      fragmentShader: starFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uTime: { value: 0 },
        uIsLight: { value: 1 },
        uScale: { value: 1 },
      },
    })

    return { geometry: geo, material: mat }
  }, [])

  useEffect(() => {
    material.uniforms.uScale.value = Math.max(0.28, Math.min(1.15, size.width / 1440))
  }, [material, size.width])

  useEffect(() => {
    const isLight = theme === 'light'
    material.uniforms.uIsLight.value = isLight ? 1 : 0
    material.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending
    material.needsUpdate = true
  }, [material, theme])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (!reducedMotion) {
      material.uniforms.uTime.value += dt
      if (pointsRef.current) {
        pointsRef.current.rotation.y += dt * 0.012
        pointsRef.current.rotation.x += dt * 0.004
      }
    }
  })

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />
}
