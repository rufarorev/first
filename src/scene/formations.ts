import * as THREE from 'three'

export const PARTICLE_COUNT = 4200

export interface FormationData {
  positions: Float32Array
  colors: Float32Array
  sizes: Float32Array
}

export interface CameraTarget {
  position: [number, number, number]
  lookAt: [number, number, number]
}

export interface ProposalNode {
  label: string
  position: [number, number, number]
  color: string
}

// Deterministic PRNG so formations are 100% consistent across renders
function createRng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const C_CYAN = new THREE.Color('#22d3ee')
const C_SKY = new THREE.Color('#38bdf8')
const C_DEEP_BLUE = new THREE.Color('#0ea5e9')
const C_ICE = new THREE.Color('#e0f2fe')
const C_AMBER = new THREE.Color('#fbbf24')
const C_EMERALD = new THREE.Color('#34d399')
const C_CORAL = new THREE.Color('#fb7185')
const C_TEAL = new THREE.Color('#14b8a6')

export const PROPOSAL_ORIGIN: [number, number, number] = [-2.65, -1.18, 0.2]

export const PROPOSAL_NODES: readonly ProposalNode[] = [
  { label: 'Proposal 1', position: [1.85, 0.35, 0.45], color: '#22d3ee' },
  { label: 'Proposal 2', position: [2.85, -0.35, -0.3], color: '#38bdf8' },
  { label: 'Proposal 3', position: [2.95, -1.08, 0.4], color: '#34d399' },
  { label: 'Proposal 4', position: [2.15, -1.82, -0.25], color: '#fbbf24' },
  { label: 'Proposal 5', position: [0.65, -2.35, 0.55], color: '#60a5fa' },
]

export const CAMERA_TARGETS: readonly CameraTarget[] = [
  // 1: Title — majestic data sphere slightly right of center
  { position: [0.0, 0.15, 8.6], lookAt: [0.25, 0.0, 0.0] },
  // 2: What I've been building — sleek dual-product sculpture on the clean right stage
  { position: [0.0, 0.25, 9.2], lookAt: [0.0, 0.0, 0.0] },
  // 3: One dataset — data cube / grid on the right
  { position: [-0.35, 0.65, 8.1], lookAt: [0.35, -0.05, 0.0] },
  // 4: Key lesson — branching beams to 5 proposal nodes
  { position: [0.0, 0.25, 9.0], lookAt: [0.2, -0.35, 0.0] },
  // 5: Where GCI shows up — 3 glowing sequential rings
  { position: [0.0, 0.55, 9.1], lookAt: [0.0, -0.35, 0.0] },
  // 6: Our edge — rising bar/line chart from grid floor
  { position: [0.15, 1.35, 8.8], lookAt: [0.0, -0.65, 0.0] },
  // 7: Just like GCI — twin mirrored orbits
  { position: [0.0, 0.75, 9.0], lookAt: [0.0, -0.35, 0.0] },
  // 8: The new direction — calm deep atmospheric horizon behind particle text
  { position: [0.0, 0.1, 9.6], lookAt: [0.0, 0.0, 0.0] },
  // 9: My ask to you — single bright pulsing core radiating outward
  { position: [0.0, 0.0, 8.4], lookAt: [0.0, 0.0, 0.0] },
  // 10: Closing — camera pulls back to reveal full brighter multicoloured sphere
  { position: [0.0, 0.15, 10.6], lookAt: [0.0, 0.0, 0.0] },
]

function setColor(arr: Float32Array, i: number, c: THREE.Color, brightness = 1.0) {
  arr[i * 3] = Math.min(1.5, c.r * brightness)
  arr[i * 3 + 1] = Math.min(1.5, c.g * brightness)
  arr[i * 3 + 2] = Math.min(1.5, c.b * brightness)
}

/**
 * Slide 1: Glowing data sphere made of thousands of points
 */
function buildSphereFormation(multicolour: boolean): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(multicolour ? 1001 : 101)
  const tmpColor = new THREE.Color()

  const palette = [C_CYAN, C_AMBER, C_EMERALD, C_SKY, C_CORAL, C_ICE]
  const radiusBase = multicolour ? 3.55 : 2.55
  const offsetX = multicolour ? 0.0 : 3.35
  const offsetY = multicolour ? 0.0 : 0.05
  const offsetZ = multicolour ? -0.4 : -0.35

  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    let x: number
    let y: number
    let z: number
    let size = 1.0

    if (i < 3100) {
      // Main Fibonacci shell
      const t = (i + 0.5) / 3100
      const phi = Math.acos(1 - 2 * t)
      const theta = goldenAngle * i
      const r = radiusBase * (0.96 + rng() * 0.08)
      x = r * Math.sin(phi) * Math.cos(theta)
      y = r * Math.cos(phi)
      z = r * Math.sin(phi) * Math.sin(theta)
      size = 0.85 + rng() * 0.9
    } else if (i < 3800) {
      // Inner luminous core shell
      const u = rng()
      const v = rng()
      const theta = 2 * Math.PI * u
      const phi = Math.acos(2 * v - 1)
      const r = radiusBase * (0.42 + rng() * 0.36)
      x = r * Math.sin(phi) * Math.cos(theta)
      y = r * Math.cos(phi)
      z = r * Math.sin(phi) * Math.sin(theta)
      size = 0.7 + rng() * 0.75
    } else {
      // Subtle equatorial data halo
      const angle = rng() * Math.PI * 2
      const r = radiusBase * (1.14 + rng() * 0.28)
      x = r * Math.cos(angle)
      y = (rng() - 0.5) * 0.42
      z = r * Math.sin(angle)
      size = 0.65 + rng() * 0.8
    }

    positions[i * 3] = x + offsetX
    positions[i * 3 + 1] = y + offsetY
    positions[i * 3 + 2] = z + offsetZ
    sizes[i] = multicolour ? size * 1.18 : size

    if (multicolour) {
      const band = Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * palette.length)
      const cA = palette[band % palette.length]
      const cB = palette[(band + 1) % palette.length]
      tmpColor.copy(cA).lerp(cB, rng() * 0.55)
      setColor(colors, i, tmpColor, 1.15 + rng() * 0.25)
    } else {
      const mix = rng()
      if (mix < 0.52) tmpColor.copy(C_CYAN)
      else if (mix < 0.84) tmpColor.copy(C_SKY)
      else if (mix < 0.95) tmpColor.copy(C_ICE)
      else tmpColor.copy(C_DEEP_BLUE)
      setColor(colors, i, tmpColor, 0.9 + rng() * 0.3)
    }
  }

  return { positions, colors, sizes }
}

/**
 * Slide 2: Single glowing data cube / structured tabular grid
 */
function buildCubeGridFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(202)
  const tmpColor = new THREE.Color()

  const gridN = 16 // 16^3 = 4096 structured table cells
  const halfSpan = 1.48
  const offsetX = 2.25
  const offsetY = -0.08
  const offsetZ = 0.2

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    if (i < 4096) {
      const ix = i % gridN
      const iy = Math.floor(i / gridN) % gridN
      const iz = Math.floor(i / (gridN * gridN))

      const nx = (ix / (gridN - 1)) * 2 - 1
      const ny = (iy / (gridN - 1)) * 2 - 1
      const nz = (iz / (gridN - 1)) * 2 - 1

      const isEdge =
        (Math.abs(nx) > 0.92 && Math.abs(ny) > 0.92) ||
        (Math.abs(ny) > 0.92 && Math.abs(nz) > 0.92) ||
        (Math.abs(nx) > 0.92 && Math.abs(nz) > 0.92)

      const isHeaderRow = iy === gridN - 1

      positions[i * 3] = nx * halfSpan + offsetX
      positions[i * 3 + 1] = ny * halfSpan + offsetY
      positions[i * 3 + 2] = nz * halfSpan + offsetZ

      if (isHeaderRow) {
        tmpColor.copy(C_ICE).lerp(C_CYAN, 0.35)
        setColor(colors, i, tmpColor, 1.25)
        sizes[i] = 1.15
      } else if (isEdge) {
        setColor(colors, i, C_CYAN, 1.2)
        sizes[i] = 1.2
      } else {
        const rowHighlight = (iy + ix) % 5 === 0
        tmpColor.copy(rowHighlight ? C_SKY : C_DEEP_BLUE)
        setColor(colors, i, tmpColor, rowHighlight ? 0.95 : 0.62)
        sizes[i] = rowHighlight ? 0.92 : 0.68
      }
    } else {
      // Orbiting data sparks tightly around the cube
      const angle = rng() * Math.PI * 2
      const r = 2.0 + rng() * 0.45
      positions[i * 3] = Math.cos(angle) * r + offsetX
      positions[i * 3 + 1] = (rng() - 0.5) * 2.8 + offsetY
      positions[i * 3 + 2] = Math.sin(angle) * r + offsetZ
      setColor(colors, i, C_AMBER, 1.1)
      sizes[i] = 1.15
    }
  }

  return { positions, colors, sizes }
}

/**
 * Slide 3: Single cube splitting into 5 branching beams to Proposal 1..5 nodes
 */
function buildBranchingFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(303)

  const origin = new THREE.Vector3(...PROPOSAL_ORIGIN)
  const targets = PROPOSAL_NODES.map((n) => new THREE.Vector3(...n.position))
  const nodeColors = PROPOSAL_NODES.map((n) => new THREE.Color(n.color))

  const originCount = 700
  const beamPerBranch = 350
  const clusterPerNode = 350

  let idx = 0

  // Origin compact data cube
  for (let i = 0; i < originCount && idx < PARTICLE_COUNT; i++, idx++) {
    const s = 0.62
    positions[idx * 3] = origin.x + (rng() - 0.5) * s * 2
    positions[idx * 3 + 1] = origin.y + (rng() - 0.5) * s * 2
    positions[idx * 3 + 2] = origin.z + (rng() - 0.5) * s * 2
    setColor(colors, idx, i % 3 === 0 ? C_ICE : C_CYAN, 1.15)
    sizes[idx] = 0.95 + rng() * 0.55
  }

  // 5 luminous curved beams + 5 glowing spherical proposal clusters
  for (let b = 0; b < PROPOSAL_NODES.length; b++) {
    const target = targets[b]
    const col = nodeColors[b]
    const mid = new THREE.Vector3()
      .lerpVectors(origin, target, 0.5)
      .add(new THREE.Vector3(-0.2, 0.35 + (b - 2) * 0.14, (b % 2 === 0 ? 1 : -1) * 0.4))
    const curve = new THREE.QuadraticBezierCurve3(origin, mid, target)

    // Beam particles
    for (let j = 0; j < beamPerBranch && idx < PARTICLE_COUNT; j++, idx++) {
      const t = rng()
      const pt = curve.getPoint(t)
      const spread = 0.06 + Math.sin(t * Math.PI) * 0.08
      positions[idx * 3] = pt.x + (rng() - 0.5) * spread
      positions[idx * 3 + 1] = pt.y + (rng() - 0.5) * spread
      positions[idx * 3 + 2] = pt.z + (rng() - 0.5) * spread
      const mixed = new THREE.Color().copy(C_CYAN).lerp(col, t)
      setColor(colors, idx, mixed, 1.1)
      sizes[idx] = 0.8 + rng() * 0.7
    }

    // Node cluster particles
    for (let j = 0; j < clusterPerNode && idx < PARTICLE_COUNT; j++, idx++) {
      const u = rng()
      const v = rng()
      const theta = 2 * Math.PI * u
      const phi = Math.acos(2 * v - 1)
      const r = 0.36 * Math.cbrt(rng())
      positions[idx * 3] = target.x + r * Math.sin(phi) * Math.cos(theta)
      positions[idx * 3 + 1] = target.y + r * Math.cos(phi)
      positions[idx * 3 + 2] = target.z + r * Math.sin(phi) * Math.sin(theta)
      setColor(colors, idx, j % 5 === 0 ? C_ICE : col, 1.25)
      sizes[idx] = 0.9 + rng() * 0.85
    }
  }

  return { positions, colors, sizes }
}

/**
 * Slide 4: Sleek dual-product architectural sculpture (Mutumwa AI + Dzidzo SMS)
 * Positioned cleanly on the right stage (x = 3.75) so left headline & product cards have zero overlap.
 */
function buildSchoolCampusFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(404)
  const tmpColor = new THREE.Color()

  const cx = 3.75
  const baseY = -1.75
  const cz = 0.0

  let idx = 0
  const push = (
    x: number,
    y: number,
    z: number,
    c: THREE.Color,
    brightness: number,
    size: number,
  ) => {
    if (idx >= PARTICLE_COUNT) return
    positions[idx * 3] = x + cx
    positions[idx * 3 + 1] = y + baseY
    positions[idx * 3 + 2] = z + cz
    setColor(colors, idx, c, brightness)
    sizes[idx] = size
    idx++
  }

  // Primary tall spire (Dzidzo SMS — right/center, scaling upward)
  const primaryX = 0.55
  const primaryZ = 0.15
  const primaryH = 3.65
  for (let i = 0; i < 1450; i++) {
    const t = i / 1450
    const y = t * primaryH
    // Double helix + subtle tapered architectural column
    const strand = i % 2 === 0 ? 0 : Math.PI
    const angle = t * Math.PI * 7.5 + strand + (rng() - 0.5) * 0.25
    const r = (0.72 - t * 0.28) * (0.9 + rng() * 0.2)
    const x = primaryX + Math.cos(angle) * r
    const z = primaryZ + Math.sin(angle) * r
    tmpColor.copy(C_DEEP_BLUE).lerp(t > 0.72 ? C_AMBER : C_CYAN, t)
    push(x, y, z, tmpColor, 1.0 + t * 0.35, 0.85 + rng() * 0.65)
  }

  // Secondary spire (Mutumwa AI — left-front companion pillar)
  const secX = -0.95
  const secZ = -0.25
  const secH = 2.45
  for (let i = 0; i < 950; i++) {
    const t = i / 950
    const y = t * secH
    const strand = i % 2 === 0 ? 0 : Math.PI
    const angle = -t * Math.PI * 5.5 + strand + (rng() - 0.5) * 0.28
    const r = (0.54 - t * 0.18) * (0.88 + rng() * 0.22)
    const x = secX + Math.cos(angle) * r
    const z = secZ + Math.sin(angle) * r
    tmpColor.copy(C_SKY).lerp(C_CYAN, t)
    push(x, y, z, tmpColor, 0.88 + t * 0.25, 0.78 + rng() * 0.55)
  }

  // Graceful data bridge connecting the two product spires
  for (let i = 0; i < 420; i++) {
    const t = i / 420
    const x = secX + (primaryX - secX) * t
    const z = secZ + (primaryZ - secZ) * t + Math.sin(t * Math.PI) * 0.35
    const y = 1.15 + Math.sin(t * Math.PI) * 0.52 + (rng() - 0.5) * 0.12
    tmpColor.copy(C_SKY).lerp(C_AMBER, t)
    push(x, y, z, tmpColor, 1.15, 0.85 + rng() * 0.45)
  }

  // 3 sleek ascending orbital growth halos around the primary spire
  const ringHeights = [0.85, 1.95, 3.05]
  const ringRadii = [1.32, 1.08, 0.82]
  for (let rIdx = 0; rIdx < 3; rIdx++) {
    const rh = ringHeights[rIdx]
    const rr = ringRadii[rIdx]
    const col = rIdx === 2 ? C_AMBER : C_CYAN
    for (let j = 0; j < 260; j++) {
      const a = (j / 260) * Math.PI * 2
      const x = primaryX + Math.cos(a) * rr + (rng() - 0.5) * 0.05
      const z = primaryZ + Math.sin(a) * rr + (rng() - 0.5) * 0.05
      const y = rh + Math.sin(a * 2) * 0.06
      push(x, y, z, col, 1.2, 0.85 + rng() * 0.4)
    }
  }

  // Clean circular architectural base platform (no messy square grid)
  while (idx < PARTICLE_COUNT) {
    const a = rng() * Math.PI * 2
    const r = Math.sqrt(rng()) * 1.95
    const isRingEdge = r > 1.75
    const x = -0.05 + Math.cos(a) * r
    const z = Math.sin(a) * r
    push(
      x,
      0.0,
      z,
      isRingEdge ? C_CYAN : C_DEEP_BLUE,
      isRingEdge ? 0.95 : 0.45,
      isRingEdge ? 0.9 : 0.62,
    )
  }

  return { positions, colors, sizes }
}

/**
 * Slide 5: Data particles flowing through 3 glowing rings in sequence
 */
function buildFlowRingsFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(505)
  const tmpColor = new THREE.Color()

  const ringXs = [-2.65, 0.0, 2.65]
  const baseY = -1.18

  let idx = 0

  // 3 glowing torus ring point halos
  const ringColors = [C_SKY, C_CYAN, C_AMBER]
  for (let r = 0; r < 3; r++) {
    const rx = ringXs[r]
    const col = ringColors[r]
    for (let j = 0; j < 460 && idx < PARTICLE_COUNT; j++, idx++) {
      const a = (j / 460) * Math.PI * 2
      const tubeA = rng() * Math.PI * 2
      const majorR = 1.12
      const minorR = 0.065 + rng() * 0.04
      const x = rx + Math.cos(tubeA) * minorR
      const y = baseY + (majorR + Math.sin(tubeA) * minorR) * Math.sin(a)
      const z = (majorR + Math.sin(tubeA) * minorR) * Math.cos(a)
      positions[idx * 3] = x
      positions[idx * 3 + 1] = y
      positions[idx * 3 + 2] = z
      setColor(colors, idx, col, 1.25)
      sizes[idx] = 0.95 + rng() * 0.55
    }
  }

  // Continuous flowing particle ribbon passing through all 3 rings
  while (idx < PARTICLE_COUNT) {
    const t = rng() // 0..1 across x from -5.2 to +5.2
    const x = -5.2 + t * 10.4
    // Narrow through each ring center, slightly wider between rings
    const pinch =
      0.24 +
      0.34 *
        Math.abs(Math.sin((x + 2.65) * 0.6))
    const angle = rng() * Math.PI * 2
    const rad = Math.sqrt(rng()) * pinch
    const waveY = Math.sin(t * Math.PI * 3.0) * 0.22
    const y = baseY + waveY + Math.sin(angle) * rad
    const z = Math.cos(angle) * rad

    positions[idx * 3] = x
    positions[idx * 3 + 1] = y
    positions[idx * 3 + 2] = z

    if (t < 0.33) tmpColor.copy(C_SKY).lerp(C_CYAN, t * 3)
    else if (t < 0.66) tmpColor.copy(C_CYAN).lerp(C_EMERALD, (t - 0.33) * 3)
    else tmpColor.copy(C_EMERALD).lerp(C_AMBER, (t - 0.66) * 3)

    setColor(colors, idx, tmpColor, 1.05 + rng() * 0.25)
    sizes[idx] = 0.78 + rng() * 0.72
    idx++
  }

  return { positions, colors, sizes }
}

/**
 * Slide 6: Abstract glowing bar/line chart rising out of grid floor
 */
function buildChartFloorFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(606)
  const tmpColor = new THREE.Color()

  const floorY = -2.05
  const barHeights = [0.65, 1.05, 0.92, 1.48, 1.95, 1.75, 2.45, 2.95, 3.45]
  const barCount = barHeights.length
  let idx = 0

  // Glowing bar columns
  for (let b = 0; b < barCount; b++) {
    const bx = -3.6 + b * 0.9
    const bh = barHeights[b]
    const barParticles = 190
    const isHighlight = b >= barCount - 2

    for (let j = 0; j < barParticles && idx < PARTICLE_COUNT; j++, idx++) {
      const h = rng() * bh
      const x = bx + (rng() - 0.5) * 0.42
      const z = -0.6 + (rng() - 0.5) * 0.42
      positions[idx * 3] = x
      positions[idx * 3 + 1] = floorY + h
      positions[idx * 3 + 2] = z

      const ratio = h / bh
      tmpColor.copy(C_DEEP_BLUE).lerp(isHighlight ? C_AMBER : C_CYAN, ratio)
      setColor(colors, idx, tmpColor, 0.85 + ratio * 0.45)
      sizes[idx] = 0.8 + ratio * 0.55
    }
  }

  // Rising glowing trend line hovering slightly in front of bars
  for (let i = 0; i < 650 && idx < PARTICLE_COUNT; i++, idx++) {
    const t = i / 650
    const fIdx = t * (barCount - 1)
    const b0 = Math.floor(fIdx)
    const b1 = Math.min(barCount - 1, b0 + 1)
    const frac = fIdx - b0
    const x = -3.6 + fIdx * 0.9
    const y = floorY + (barHeights[b0] * (1 - frac) + barHeights[b1] * frac) + 0.42
    positions[idx * 3] = x + (rng() - 0.5) * 0.06
    positions[idx * 3 + 1] = y + (rng() - 0.5) * 0.06
    positions[idx * 3 + 2] = 0.15 + (rng() - 0.5) * 0.08
    tmpColor.copy(C_CYAN).lerp(C_AMBER, t)
    setColor(colors, idx, tmpColor, 1.35)
    sizes[idx] = 1.1 + rng() * 0.45
  }

  // Perspective grid floor particles
  while (idx < PARTICLE_COUNT) {
    const row = Math.floor(rng() * 18)
    const col = Math.floor(rng() * 24)
    const alongRow = rng() < 0.5
    const x = alongRow ? (rng() - 0.5) * 11.5 : -5.75 + (col / 23) * 11.5
    const z = alongRow ? -4.2 + (row / 17) * 6.8 : (rng() - 0.5) * 6.8 - 0.8
    positions[idx * 3] = x
    positions[idx * 3 + 1] = floorY
    positions[idx * 3 + 2] = z
    setColor(colors, idx, C_DEEP_BLUE, 0.45 + rng() * 0.25)
    sizes[idx] = 0.65
    idx++
  }

  return { positions, colors, sizes }
}

/**
 * Slide 7: Two mirrored orbits (GCI and Schools)
 */
function buildDualOrbitsFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(707)
  const tmpColor = new THREE.Color()

  const centerOffset = 2.25
  const baseY = -0.95

  let idx = 0

  // Two mirrored multi-ring orbital systems
  for (let side = 0; side < 2; side++) {
    const dir = side === 0 ? -1 : 1
    const cx = dir * centerOffset
    const primaryColor = side === 0 ? C_CYAN : C_AMBER
    const secondaryColor = side === 0 ? C_SKY : C_EMERALD

    // Core sphere of each orbit
    for (let i = 0; i < 360 && idx < PARTICLE_COUNT; i++, idx++) {
      const u = rng()
      const v = rng()
      const theta = 2 * Math.PI * u
      const phi = Math.acos(2 * v - 1)
      const r = 0.46 * Math.cbrt(rng())
      positions[idx * 3] = cx + r * Math.sin(phi) * Math.cos(theta)
      positions[idx * 3 + 1] = baseY + r * Math.cos(phi)
      positions[idx * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      setColor(colors, idx, i % 4 === 0 ? C_ICE : primaryColor, 1.3)
      sizes[idx] = 1.0 + rng() * 0.55
    }

    // 3 tilted orbital bands mirroring each other
    const tilts = [
      { rx: 0.42, rz: dir * 0.32, rad: 1.55 },
      { rx: -0.58, rz: dir * -0.45, rad: 1.88 },
      { rx: 0.15, rz: dir * 0.72, rad: 1.25 },
    ]
    const rotMat = new THREE.Matrix4()
    const euler = new THREE.Euler()
    const vec = new THREE.Vector3()

    for (const band of tilts) {
      euler.set(band.rx, 0, band.rz)
      rotMat.makeRotationFromEuler(euler)
      for (let j = 0; j < 440 && idx < PARTICLE_COUNT; j++, idx++) {
        const a = rng() * Math.PI * 2
        const r = band.rad + (rng() - 0.5) * 0.14
        vec.set(Math.cos(a) * r, (rng() - 0.5) * 0.08, Math.sin(a) * r).applyMatrix4(rotMat)
        positions[idx * 3] = cx + vec.x
        positions[idx * 3 + 1] = baseY + vec.y
        positions[idx * 3 + 2] = vec.z
        tmpColor.copy(primaryColor).lerp(secondaryColor, rng() * 0.5)
        setColor(colors, idx, tmpColor, 1.05)
        sizes[idx] = 0.8 + rng() * 0.65
      }
    }
  }

  // Resonant figure-8 / mirror light bridge connecting the two orbits
  while (idx < PARTICLE_COUNT) {
    const t = rng() * Math.PI * 2
    const scale = 3.1
    const denom = 1 + Math.sin(t) * Math.sin(t)
    const x = (scale * Math.cos(t)) / denom
    const y = baseY + (scale * Math.sin(t) * Math.cos(t)) / denom * 0.62
    const z = Math.sin(t * 2) * 0.45 + (rng() - 0.5) * 0.12
    positions[idx * 3] = x
    positions[idx * 3 + 1] = y
    positions[idx * 3 + 2] = z
    tmpColor.copy(C_CYAN).lerp(C_AMBER, (x + scale) / (2 * scale))
    setColor(colors, idx, tmpColor, 1.15)
    sizes[idx] = 0.85 + rng() * 0.5
    idx++
  }

  return { positions, colors, sizes }
}

/**
 * Slide 8: Calm wide atmospheric horizon wave behind the foreground particle-text morph
 */
function buildHorizonWaveFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(808)
  const tmpColor = new THREE.Color()

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const x = (rng() - 0.5) * 14.0
    const z = -2.2 + (rng() - 0.5) * 5.2
    const upper = i % 2 === 0
    const bandY = upper ? 2.65 : -2.55
    const wave = Math.sin(x * 0.55 + z * 0.4) * 0.45 + (rng() - 0.5) * 0.75

    positions[i * 3] = x
    positions[i * 3 + 1] = bandY + wave
    positions[i * 3 + 2] = z

    tmpColor.copy(C_DEEP_BLUE).lerp(upper ? C_CYAN : C_TEAL, rng())
    setColor(colors, i, tmpColor, 0.55 + rng() * 0.25)
    sizes[i] = 0.65 + rng() * 0.55
  }

  return { positions, colors, sizes }
}

/**
 * Slide 9: Single bright pulsing point emitting new particles outward
 */
function buildSparkCoreFormation(): FormationData {
  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const rng = createRng(909)
  const tmpColor = new THREE.Color()

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const u = rng()
    const v = rng()
    const theta = 2 * Math.PI * u
    const phi = Math.acos(2 * v - 1)

    if (i < 1600) {
      // Intense concentrated glowing core
      const r = Math.pow(rng(), 2.2) * 0.52
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi) - 0.05
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) + 0.3
      setColor(colors, i, r < 0.2 ? C_ICE : C_CYAN, 1.4)
      sizes[i] = 1.05 + rng() * 0.85
    } else {
      // Radial streams bursting outward
      const rayRadius = 0.65 + Math.pow(rng(), 0.72) * 5.2
      positions[i * 3] = rayRadius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = rayRadius * Math.cos(phi) - 0.05
      positions[i * 3 + 2] = rayRadius * Math.sin(phi) * Math.sin(theta) * 0.7
      const t = Math.min(1, rayRadius / 5.5)
      tmpColor.copy(C_CYAN).lerp(i % 4 === 0 ? C_AMBER : C_SKY, t)
      setColor(colors, i, tmpColor, 1.15 - t * 0.45)
      sizes[i] = 1.0 - t * 0.35 + rng() * 0.4
    }
  }

  return { positions, colors, sizes }
}

let cachedFormations: FormationData[] | null = null

export function getAllFormations(): FormationData[] {
  if (cachedFormations) return cachedFormations
  cachedFormations = [
    buildSphereFormation(false), // 1: Title
    buildSchoolCampusFormation(), // 2: What I've been building (dual-product sculpture)
    buildCubeGridFormation(), // 3: One dataset
    buildBranchingFormation(), // 4: Key lesson
    buildFlowRingsFormation(), // 5: Where GCI shows up
    buildChartFloorFormation(), // 6: Our edge
    buildDualOrbitsFormation(), // 7: Just like GCI
    buildHorizonWaveFormation(), // 8: The new direction
    buildSparkCoreFormation(), // 9: My ask to you
    buildSphereFormation(true), // 10: Closing (brighter & multicoloured)
  ]
  return cachedFormations
}
