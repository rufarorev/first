import { Html, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PROPOSAL_NODES, PROPOSAL_ORIGIN } from './formations'
import type { PresentationTheme } from './Starfield'

interface SlideAccentsProps {
  slideIndex: number
  reducedMotion: boolean
  theme: PresentationTheme
}

const LIGHT_PROPOSAL_COLORS = ['#0284c7', '#0369a1', '#059669', '#d97706', '#2563eb'] as const

function useSlideVisibility(targetSlide: number, currentSlide: number) {
  const ref = useRef<THREE.Group>(null)
  const opacityRef = useRef(currentSlide === targetSlide ? 1 : 0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const target = currentSlide === targetSlide ? 1 : 0
    opacityRef.current = THREE.MathUtils.damp(opacityRef.current, target, 4.5, dt)
    if (ref.current) {
      const s = 0.84 + opacityRef.current * 0.16
      ref.current.scale.setScalar(s)
      ref.current.visible = opacityRef.current > 0.01
    }
  })

  return { groupRef: ref, opacityRef }
}

/** Slide 2: Crisp wireframe edges framing the data cube */
function CubeFrameAccent({
  slideIndex,
  reducedMotion,
  isLight,
}: {
  slideIndex: number
  reducedMotion: boolean
  isLight: boolean
}) {
  const { groupRef, opacityRef } = useSlideVisibility(2, slideIndex)
  const meshRef = useRef<THREE.LineSegments>(null)
  const matRef = useRef<THREE.LineBasicMaterial>(null)

  const edgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(3.12, 3.12, 3.12)
    return new THREE.EdgesGeometry(box)
  }, [])

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.opacity = opacityRef.current * (isLight ? 0.34 : 0.42)
    }
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.18
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.12 + 0.22
    } else if (meshRef.current) {
      meshRef.current.rotation.set(0.22, 0.45, 0)
    }
  })

  return (
    <group ref={groupRef} position={[2.25, -0.08, 0.2]}>
      <lineSegments ref={meshRef} geometry={edgesGeo}>
        <lineBasicMaterial
          ref={matRef}
          color={isLight ? '#0369a1' : '#38bdf8'}
          transparent
          opacity={0}
        />
      </lineSegments>
    </group>
  )
}

/** Slide 3: Branching beams + Proposal 1..5 node rings & labels */
function ProposalBranchesAccent({
  slideIndex,
  reducedMotion,
  isLight,
}: {
  slideIndex: number
  reducedMotion: boolean
  isLight: boolean
}) {
  const { groupRef, opacityRef } = useSlideVisibility(3, slideIndex)
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([])

  const curves = useMemo(() => {
    const origin = new THREE.Vector3(...PROPOSAL_ORIGIN)
    return PROPOSAL_NODES.map((node, b) => {
      const target = new THREE.Vector3(...node.position)
      const mid = new THREE.Vector3()
        .lerpVectors(origin, target, 0.5)
        .add(new THREE.Vector3(-0.2, 0.35 + (b - 2) * 0.14, (b % 2 === 0 ? 1 : -1) * 0.4))
      const bezier = new THREE.QuadraticBezierCurve3(origin, mid, target)
      return bezier.getPoints(36)
    })
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    for (let i = 0; i < pulseRefs.current.length; i++) {
      const mesh = pulseRefs.current[i]
      if (!mesh) continue
      const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 2.2 + i * 1.1) * 0.1
      mesh.scale.setScalar(pulse)
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.opacity = opacityRef.current * (isLight ? 0.55 : 0.65)
    }
  })

  const showLabels = slideIndex === 3

  return (
    <group ref={groupRef}>
      {curves.map((pts, i) => (
        <Line
          key={`${PROPOSAL_NODES[i].label}-${isLight ? 'l' : 'd'}`}
          points={pts}
          color={isLight ? LIGHT_PROPOSAL_COLORS[i] : PROPOSAL_NODES[i].color}
          lineWidth={1.6}
          transparent
          opacity={slideIndex === 3 ? (isLight ? 0.52 : 0.58) : 0}
        />
      ))}

      {PROPOSAL_NODES.map((node, i) => {
        const nodeColor = isLight ? LIGHT_PROPOSAL_COLORS[i] : node.color
        return (
          <group key={node.label} position={node.position}>
            <mesh
              ref={(el) => {
                pulseRefs.current[i] = el
              }}
            >
              <ringGeometry args={[0.36, 0.42, 32]} />
              <meshBasicMaterial
                color={nodeColor}
                transparent
                opacity={0}
                side={THREE.DoubleSide}
                blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {showLabels && (
              <Html
                position={[0.56, 0, 0]}
                center={false}
                style={{ pointerEvents: 'none', userSelect: 'none' }}
                zIndexRange={[10, 0]}
              >
                <div
                  className="whitespace-nowrap rounded-full px-3 py-1 font-mono text-xs font-medium tracking-wider uppercase"
                  style={
                    isLight
                      ? {
                          background: 'rgba(255, 255, 255, 0.9)',
                          border: `1px solid ${nodeColor}55`,
                          color: '#0f172a',
                          boxShadow: '0 6px 18px -6px rgba(15, 23, 42, 0.14)',
                          backdropFilter: 'blur(8px)',
                          transform: 'translateY(-50%)',
                        }
                      : {
                          background: 'rgba(8, 14, 28, 0.78)',
                          border: `1px solid ${nodeColor}66`,
                          color: '#f8fafc',
                          boxShadow: `0 0 16px ${nodeColor}33`,
                          backdropFilter: 'blur(8px)',
                          transform: 'translateY(-50%)',
                        }
                  }
                >
                  <span
                    className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                    style={{ backgroundColor: nodeColor }}
                  />
                  {node.label}
                </div>
              </Html>
            )}
          </group>
        )
      })}
    </group>
  )
}

/** Slide 4: Sleek ascending orbital rings framing the two flagship product spires */
function CampusOutlineAccent({
  slideIndex,
  reducedMotion,
  isLight,
}: {
  slideIndex: number
  reducedMotion: boolean
  isLight: boolean
}) {
  const { groupRef, opacityRef } = useSlideVisibility(1, slideIndex)
  const orbitGroupRef = useRef<THREE.Group>(null)
  const matsRef = useRef<(THREE.MeshBasicMaterial | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (orbitGroupRef.current && !reducedMotion) {
      orbitGroupRef.current.rotation.y = t * 0.22
    }
    for (let i = 0; i < matsRef.current.length; i++) {
      const mat = matsRef.current[i]
      if (mat) {
        const base = i === 3 ? 0.24 : 0.45
        mat.opacity = opacityRef.current * (isLight ? base * 0.9 : base)
      }
    }
  })

  const blend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending

  return (
    <group ref={groupRef} position={[3.75, -1.75, 0]}>
      <group ref={orbitGroupRef}>
        {/* Primary Dzidzo SMS ascending rings */}
        <mesh position={[0.55, 0.85, 0.15]} rotation={[Math.PI / 2 + 0.12, 0, 0.08]}>
          <torusGeometry args={[1.32, 0.015, 12, 72]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[0] = el
            }}
            color={isLight ? '#0284c7' : '#22d3ee'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[0.55, 1.95, 0.15]} rotation={[Math.PI / 2 - 0.1, 0, -0.06]}>
          <torusGeometry args={[1.08, 0.014, 12, 72]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[1] = el
            }}
            color={isLight ? '#0369a1' : '#38bdf8'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[0.55, 3.05, 0.15]} rotation={[Math.PI / 2 + 0.08, 0, 0.1]}>
          <torusGeometry args={[0.82, 0.016, 12, 72]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[2] = el
            }}
            color={isLight ? '#d97706' : '#fbbf24'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>

        {/* Clean circular base halo */}
        <mesh position={[-0.05, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.95, 0.012, 12, 96]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[3] = el
            }}
            color={isLight ? '#0f172a' : '#38bdf8'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  )
}

/** Slide 5: Three sequential rings */
function ThreeRingsAccent({
  slideIndex,
  reducedMotion,
  isLight,
}: {
  slideIndex: number
  reducedMotion: boolean
  isLight: boolean
}) {
  const { groupRef, opacityRef } = useSlideVisibility(4, slideIndex)
  const ringRefs = useRef<(THREE.Mesh | null)[]>([])
  const ringColors = isLight ? ['#0284c7', '#0f172a', '#d97706'] : ['#38bdf8', '#22d3ee', '#fbbf24']
  const ringXs = [-2.65, 0.0, 2.65]

  useFrame((state) => {
    const t = state.clock.elapsedTime
    for (let i = 0; i < ringRefs.current.length; i++) {
      const mesh = ringRefs.current[i]
      if (!mesh) continue
      if (!reducedMotion) {
        mesh.rotation.x = t * (0.45 + i * 0.1)
        const pulse = 1 + Math.sin(t * 2.4 - i * 1.15) * 0.04
        mesh.scale.setScalar(pulse)
      }
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.opacity = opacityRef.current * (isLight ? 0.55 : 0.65)
    }
  })

  return (
    <group ref={groupRef} position={[0, -1.18, 0]}>
      {ringXs.map((x, i) => (
        <mesh
          key={x}
          position={[x, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          ref={(el) => {
            ringRefs.current[i] = el
          }}
        >
          <torusGeometry args={[1.14, 0.024, 16, 72]} />
          <meshBasicMaterial
            color={ringColors[i]}
            transparent
            opacity={0}
            blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

const CHART_FLOOR_Y = -2.05
const CHART_BAR_HEIGHTS = [0.65, 1.05, 0.92, 1.48, 1.95, 1.75, 2.45, 2.95, 3.45]

/** Slide 6: Rising chart bars + architectural grid floor + trend line */
function ChartFloorAccent({
  slideIndex,
  isLight,
}: {
  slideIndex: number
  isLight: boolean
}) {
  const { groupRef, opacityRef } = useSlideVisibility(5, slideIndex)
  const barMatsRef = useRef<(THREE.MeshBasicMaterial | null)[]>([])

  const trendPoints = useMemo(
    () =>
      CHART_BAR_HEIGHTS.map(
        (h, i) => new THREE.Vector3(-3.6 + i * 0.9, CHART_FLOOR_Y + h + 0.42, 0.15),
      ),
    [],
  )

  useFrame(() => {
    for (let i = 0; i < barMatsRef.current.length; i++) {
      const mat = barMatsRef.current[i]
      if (mat) {
        const base = i >= CHART_BAR_HEIGHTS.length - 2 ? 0.28 : 0.16
        mat.opacity = opacityRef.current * (isLight ? base * 0.9 : base)
      }
    }
  })

  return (
    <group ref={groupRef}>
      <gridHelper
        key={isLight ? 'grid-light' : 'grid-dark'}
        args={
          isLight
            ? [14, 24, '#cbd5e1', '#e2e8f0']
            : [14, 24, '#1e3a5f', '#0f213b']
        }
        position={[0, CHART_FLOOR_Y, -0.8]}
      />
      {CHART_BAR_HEIGHTS.map((h, i) => (
        <mesh key={i} position={[-3.6 + i * 0.9, CHART_FLOOR_Y + h / 2, -0.6]}>
          <boxGeometry args={[0.42, h, 0.42]} />
          <meshBasicMaterial
            ref={(el) => {
              barMatsRef.current[i] = el
            }}
            color={
              i >= CHART_BAR_HEIGHTS.length - 2
                ? isLight
                  ? '#d97706'
                  : '#fbbf24'
                : isLight
                  ? '#0284c7'
                  : '#22d3ee'
            }
            transparent
            opacity={0}
            blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
      <Line
        key={`trend-${isLight ? 'l' : 'd'}`}
        points={trendPoints}
        color={isLight ? '#d97706' : '#fbbf24'}
        lineWidth={2.1}
        transparent
        opacity={slideIndex === 5 ? 0.78 : 0}
      />
    </group>
  )
}

/** Slide 7: Two mirrored orbital hoops + GCI / Schools labels */
function DualOrbitsAccent({
  slideIndex,
  reducedMotion,
  isLight,
}: {
  slideIndex: number
  reducedMotion: boolean
  isLight: boolean
}) {
  const { groupRef, opacityRef } = useSlideVisibility(6, slideIndex)
  const leftOrbitRef = useRef<THREE.Group>(null)
  const rightOrbitRef = useRef<THREE.Group>(null)
  const matsRef = useRef<(THREE.MeshBasicMaterial | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (!reducedMotion) {
      if (leftOrbitRef.current) {
        leftOrbitRef.current.rotation.y = t * 0.32
        leftOrbitRef.current.rotation.z = Math.sin(t * 0.4) * 0.08
      }
      if (rightOrbitRef.current) {
        rightOrbitRef.current.rotation.y = -t * 0.32
        rightOrbitRef.current.rotation.z = -Math.sin(t * 0.4) * 0.08
      }
    }
    for (const mat of matsRef.current) {
      if (mat) mat.opacity = opacityRef.current * (isLight ? 0.48 : 0.55)
    }
  })

  const showLabels = slideIndex === 6
  const blend = isLight ? THREE.NormalBlending : THREE.AdditiveBlending

  return (
    <group ref={groupRef} position={[0, -0.95, 0]}>
      <group ref={leftOrbitRef} position={[-2.25, 0, 0]}>
        <mesh rotation={[0.42, 0, -0.32]}>
          <torusGeometry args={[1.55, 0.018, 12, 72]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[0] = el
            }}
            color={isLight ? '#0284c7' : '#22d3ee'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-0.58, 0, 0.45]}>
          <torusGeometry args={[1.88, 0.015, 12, 72]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[1] = el
            }}
            color={isLight ? '#0f172a' : '#38bdf8'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>
      </group>

      <group ref={rightOrbitRef} position={[2.25, 0, 0]}>
        <mesh rotation={[0.42, 0, 0.32]}>
          <torusGeometry args={[1.55, 0.018, 12, 72]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[2] = el
            }}
            color={isLight ? '#d97706' : '#fbbf24'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-0.58, 0, -0.45]}>
          <torusGeometry args={[1.88, 0.015, 12, 72]} />
          <meshBasicMaterial
            ref={(el) => {
              matsRef.current[3] = el
            }}
            color={isLight ? '#059669' : '#34d399'}
            transparent
            opacity={0}
            blending={blend}
            depthWrite={false}
          />
        </mesh>
      </group>

      {showLabels && (
        <>
          <Html
            position={[-2.25, -2.02, 0]}
            center
            style={{ pointerEvents: 'none', userSelect: 'none' }}
            zIndexRange={[10, 0]}
          >
            <div
              className="rounded-full px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.22em] uppercase"
              style={
                isLight
                  ? {
                      background: 'rgba(255, 255, 255, 0.92)',
                      border: '1px solid rgba(2, 132, 199, 0.45)',
                      color: '#0369a1',
                      boxShadow: '0 8px 20px -8px rgba(15, 23, 42, 0.14)',
                      backdropFilter: 'blur(8px)',
                    }
                  : {
                      background: 'rgba(8, 18, 34, 0.82)',
                      border: '1px solid rgba(34, 211, 238, 0.5)',
                      color: '#22d3ee',
                      boxShadow: '0 0 20px rgba(34, 211, 238, 0.25)',
                      backdropFilter: 'blur(8px)',
                    }
              }
            >
              GCI
            </div>
          </Html>
          <Html
            position={[2.25, -2.02, 0]}
            center
            style={{ pointerEvents: 'none', userSelect: 'none' }}
            zIndexRange={[10, 0]}
          >
            <div
              className="rounded-full px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.22em] uppercase"
              style={
                isLight
                  ? {
                      background: 'rgba(255, 255, 255, 0.92)',
                      border: '1px solid rgba(217, 119, 6, 0.45)',
                      color: '#b45309',
                      boxShadow: '0 8px 20px -8px rgba(15, 23, 42, 0.14)',
                      backdropFilter: 'blur(8px)',
                    }
                  : {
                      background: 'rgba(26, 20, 12, 0.82)',
                      border: '1px solid rgba(251, 191, 36, 0.5)',
                      color: '#fbbf24',
                      boxShadow: '0 0 20px rgba(251, 191, 36, 0.25)',
                      backdropFilter: 'blur(8px)',
                    }
              }
            >
              Schools
            </div>
          </Html>
        </>
      )}
    </group>
  )
}

/** Slide 9: Two calm, gently breathing concentric halos (clean & flicker-free on video) */
function SparkPulseAccent({
  slideIndex,
  reducedMotion,
  isLight,
}: {
  slideIndex: number
  reducedMotion: boolean
  isLight: boolean
}) {
  const { groupRef, opacityRef } = useSlideVisibility(8, slideIndex)
  const ringsRef = useRef<(THREE.Mesh | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const baseRadii = [2.2, 3.25]
    for (let i = 0; i < 2; i++) {
      const mesh = ringsRef.current[i]
      if (!mesh) continue
      const breathe = reducedMotion ? 1 : 1 + Math.sin(t * 0.85 - i * 0.9) * 0.03
      mesh.scale.set(baseRadii[i] * breathe, baseRadii[i] * 0.72 * breathe, 1)
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.opacity = opacityRef.current * (isLight ? 0.22 : 0.28)
    }
  })

  return (
    <group ref={groupRef} position={[0, 0, -0.35]}>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            ringsRef.current[i] = el
          }}
        >
          <ringGeometry args={[0.985, 1.0, 96]} />
          <meshBasicMaterial
            color={
              i === 1
                ? isLight
                  ? '#d97706'
                  : '#fbbf24'
                : isLight
                  ? '#0284c7'
                  : '#22d3ee'
            }
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

export function SlideAccents({ slideIndex, reducedMotion, theme }: SlideAccentsProps) {
  const isLight = theme === 'light'
  return (
    <>
      <CubeFrameAccent slideIndex={slideIndex} reducedMotion={reducedMotion} isLight={isLight} />
      <ProposalBranchesAccent
        slideIndex={slideIndex}
        reducedMotion={reducedMotion}
        isLight={isLight}
      />
      <CampusOutlineAccent
        slideIndex={slideIndex}
        reducedMotion={reducedMotion}
        isLight={isLight}
      />
      <ThreeRingsAccent slideIndex={slideIndex} reducedMotion={reducedMotion} isLight={isLight} />
      <ChartFloorAccent slideIndex={slideIndex} isLight={isLight} />
      <DualOrbitsAccent slideIndex={slideIndex} reducedMotion={reducedMotion} isLight={isLight} />
      <SparkPulseAccent slideIndex={slideIndex} reducedMotion={reducedMotion} isLight={isLight} />
    </>
  )
}
