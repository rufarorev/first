import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PresentationTheme } from '../scene/Starfield'

interface ParticleTextMorphProps {
  reducedMotion: boolean
  theme: PresentationTheme
}

interface MorphParticle {
  sx: number
  sy: number
  tx: number
  ty: number
  ctrlX: number
  ctrlY: number
  delay: number
  size: number
  accent: boolean
}

const PHRASE_A = 'CRUD is not enough.'
const PHRASE_B = 'Insight is the product.'

function sampleTextPoints(
  text: string,
  width: number,
  height: number,
  fontSize: number,
  targetCount: number,
): { x: number; y: number }[] {
  const off = document.createElement('canvas')
  off.width = width
  off.height = height
  const ctx = off.getContext('2d')
  if (!ctx) return []

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#000000'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`
  ctx.fillText(text, width / 2, height / 2)

  const img = ctx.getImageData(0, 0, width, height).data
  const step = Math.max(2, Math.round(fontSize / 26))
  const raw: { x: number; y: number }[] = []

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = img[(y * width + x) * 4 + 3]
      if (alpha > 110) {
        raw.push({ x, y })
      }
    }
  }

  if (raw.length === 0) return []

  const result: { x: number; y: number }[] = []
  for (let i = 0; i < targetCount; i++) {
    const idx = Math.floor((i / targetCount) * raw.length)
    result.push(raw[idx % raw.length])
  }
  return result
}

export function ParticleTextMorph({ reducedMotion, theme }: ParticleTextMorphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'before' | 'morphing' | 'after'>('before')
  const [runId, setRunId] = useState(0)
  const isLight = theme === 'light'

  const replay = useCallback(() => {
    setPhase('before')
    setRunId((n) => n + 1)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        e.stopPropagation()
        replay()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [replay])

  useEffect(() => {
    if (!reducedMotion) return
    setPhase('before')
    const timer = window.setTimeout(() => setPhase('after'), 1400)
    return () => window.clearTimeout(timer)
  }, [reducedMotion, runId])

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    let rafId = 0
    let cancelled = false

    const rect = container.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(640, Math.round(rect.width))
    const height = Math.max(220, Math.round(rect.height))

    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const vw = window.innerWidth
    const fontSize = Math.round(Math.max(40, Math.min(86, vw * 0.044)))

    const count = 1700
    const ptsA = sampleTextPoints(PHRASE_A, width, height, fontSize, count)
    const ptsB = sampleTextPoints(PHRASE_B, width, height, fontSize, count)

    if (ptsA.length === 0 || ptsB.length === 0) {
      setPhase('after')
      return
    }

    let seed = 80808
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    const particles: MorphParticle[] = new Array(count)
    for (let i = 0; i < count; i++) {
      const a = ptsA[i]
      const bIdx = (i * 73 + Math.floor(rand() * 29)) % ptsB.length
      const b = ptsB[bIdx]
      const angle = rand() * Math.PI * 2
      const scatter = 45 + rand() * 140
      particles[i] = {
        sx: a.x,
        sy: a.y,
        tx: b.x,
        ty: b.y,
        ctrlX: (a.x + b.x) * 0.5 + Math.cos(angle) * scatter,
        ctrlY: (a.y + b.y) * 0.5 + Math.sin(angle) * scatter * 0.65 - 20,
        delay: (a.x / width) * 0.24 + rand() * 0.1,
        size: 1.45 + rand() * 1.45,
        accent: rand() > 0.32,
      }
    }

    const holdBeforeMs = 1150
    const morphDurationMs = 1850
    const startTime = performance.now()
    let hasEnteredMorph = false
    let hasFinished = false

    const render = (now: number) => {
      if (cancelled) return
      const elapsed = now - startTime

      ctx.clearRect(0, 0, width, height)

      if (elapsed < holdBeforeMs) {
        rafId = requestAnimationFrame(render)
        return
      }

      if (!hasEnteredMorph) {
        hasEnteredMorph = true
        setPhase('morphing')
      }

      const morphElapsed = elapsed - holdBeforeMs
      const globalT = Math.min(1, morphElapsed / morphDurationMs)

      ctx.save()
      ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter'

      for (let i = 0; i < count; i++) {
        const p = particles[i]
        const localT = Math.max(0, Math.min(1, (globalT - p.delay) / (1 - p.delay)))
        const e =
          localT < 0.5
            ? 4 * localT * localT * localT
            : 1 - Math.pow(-2 * localT + 2, 3) / 2

        const inv = 1 - e
        const x = inv * inv * p.sx + 2 * inv * e * p.ctrlX + e * e * p.tx
        const y = inv * inv * p.sy + 2 * inv * e * p.ctrlY + e * e * p.ty

        const scatterArc = Math.sin(e * Math.PI)
        const radius = p.size * (0.82 + scatterArc * 0.68)

        let r: number
        let g: number
        let b: number
        if (isLight) {
          // Deep slate ink -> cobalt & obsidian ink
          r = Math.round(51 * (1 - e) + (p.accent ? 2 : 15) * e)
          g = Math.round(65 * (1 - e) + (p.accent ? 132 : 23) * e)
          b = Math.round(85 * (1 - e) + (p.accent ? 199 : 42) * e)
        } else {
          r = Math.round(226 * (1 - e) + (p.accent ? 56 : 240) * e)
          g = Math.round(232 * (1 - e) + (p.accent ? 218 : 249) * e)
          b = Math.round(240 * (1 - e) + 255 * e)
        }
        const alpha = isLight ? 0.72 + scatterArc * 0.2 : 0.72 + scatterArc * 0.25

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()

      if (globalT < 1) {
        rafId = requestAnimationFrame(render)
      } else if (!hasFinished) {
        hasFinished = true
        setPhase('after')
      }
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
    }
  }, [reducedMotion, runId, isLight])

  return (
    <div className="flex w-full flex-col items-center">
      <div
        ref={containerRef}
        className="relative flex h-[220px] w-full max-w-[1380px] items-center justify-center sm:h-[260px]"
      >
        {!reducedMotion && (
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500"
            style={{ opacity: phase === 'morphing' ? 1 : 0 }}
          />
        )}

        <AnimatePresence mode="wait">
          {phase === 'before' && (
            <motion.h1
              key="phrase-a"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: reducedMotion ? 0.35 : 0.16 } }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="headline-legibility text-center font-display font-bold tracking-[-0.03em]"
              style={{
                fontSize: 'clamp(2.5rem, 4.4vw, 5.35rem)',
                lineHeight: 1.08,
                color: 'var(--text-secondary)',
              }}
            >
              {PHRASE_A}
            </motion.h1>
          )}

          {phase === 'after' && (
            <motion.h1
              key="phrase-b"
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="headline-legibility text-center font-display font-bold tracking-[-0.032em]"
              style={{
                fontSize: 'clamp(2.5rem, 4.4vw, 5.35rem)',
                lineHeight: 1.08,
                color: 'var(--text-primary)',
              }}
            >
              <span className="text-accent">Insight</span> is the product.
            </motion.h1>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'after' ? 1 : 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mt-4 flex items-center gap-4"
      >
        <span
          className="font-mono text-xs tracking-[0.22em] uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          <span className="line-through opacity-75">CRUD</span>
          <span className="text-accent mx-3">→</span>
          <span className="text-accent font-medium">Insight</span>
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            replay()
          }}
          className="hud-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] tracking-wider transition hover:opacity-100"
          title="Replay particle transition (R)"
        >
          <RotateCcw className="h-3 w-3" />
          Replay (R)
        </button>
      </motion.div>
    </div>
  )
}
