import { useEffect, useState } from 'react'

interface CountUpProps {
  target: number
  suffix?: string
  durationMs?: number
  reducedMotion: boolean
  className?: string
}

export function CountUp({
  target,
  suffix = '+',
  durationMs = 1500,
  reducedMotion,
  className,
}: CountUpProps) {
  const [value, setValue] = useState(reducedMotion ? target : 0)

  useEffect(() => {
    if (reducedMotion) {
      setValue(target)
      return
    }

    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(1, elapsed / durationMs)
      // Smooth easeOutQuart
      const eased = 1 - Math.pow(1 - progress, 4)
      setValue(Math.round(eased * target))
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, durationMs, reducedMotion])

  return (
    <span className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {value.toLocaleString()}
      {suffix}
    </span>
  )
}
