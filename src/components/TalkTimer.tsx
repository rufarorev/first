import { Pause, Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PresentationTheme } from '../scene/Starfield'

interface TalkTimerProps {
  slideIndex: number
  theme: PresentationTheme
  durationSeconds?: number
  inline?: boolean
}

const DEFAULT_DURATION_SECONDS = 5 * 60 // 5-minute flash talk

export function TalkTimer({
  slideIndex,
  theme,
  durationSeconds = DEFAULT_DURATION_SECONDS,
  inline = false,
}: TalkTimerProps) {
  const [remaining, setRemaining] = useState<number>(durationSeconds)
  const [running, setRunning] = useState<boolean>(false)
  const hasAutoStartedRef = useRef<boolean>(false)

  const toggleRunning = useCallback(() => {
    setRunning((prev) => {
      if (!prev && remaining <= 0) {
        setRemaining(durationSeconds)
        return true
      }
      return !prev
    })
  }, [durationSeconds, remaining])

  const resetTimer = useCallback(() => {
    setRunning(false)
    setRemaining(durationSeconds)
    hasAutoStartedRef.current = false
  }, [durationSeconds])

  // Auto-start gently when advancing past the title slide for the first time
  useEffect(() => {
    if (slideIndex >= 1 && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true
      setRunning(true)
    }
  }, [slideIndex])

  // Keyboard shortcut: C to play/pause, Shift+C to reset
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault()
        if (e.shiftKey) {
          resetTimer()
        } else {
          toggleRunning()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [resetTimer, toggleRunning])

  // Drift-free 250ms tick while running
  useEffect(() => {
    if (!running) return
    const startedAt = Date.now()
    const initialRemaining = remaining

    const interval = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - startedAt) / 1000)
      const next = Math.max(0, initialRemaining - elapsedSec)
      setRemaining(next)
      if (next <= 0) {
        setRunning(false)
        window.clearInterval(interval)
      }
    }, 250)

    return () => window.clearInterval(interval)
    // Intentionally only re-anchor interval when running state changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  const progress = Math.max(0, Math.min(1, remaining / durationSeconds))

  const isLight = theme === 'light'
  const isFinished = remaining === 0
  const isFinalMinute = remaining > 0 && remaining <= 60

  const ringColor = isFinished
    ? isLight
      ? '#dc2626'
      : '#fb7185'
    : isFinalMinute
      ? isLight
        ? '#d97706'
        : '#fbbf24'
      : isLight
        ? '#0284c7'
        : '#22d3ee'

  const radius = 8
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - progress)

  return (
    <div
      id="talk-timer"
      data-no-slide-nav="true"
      aria-label="5-minute talk countdown timer"
      className={`hud-pill flex items-center gap-2.5 rounded-full px-3.5 py-1.5 shadow-sm transition-opacity duration-300 ${
        inline
          ? 'relative opacity-100'
          : 'absolute top-5 right-6 z-30 opacity-75 hover:opacity-100'
      }`}
      style={
        isFinished
          ? { borderColor: isLight ? 'rgba(220, 38, 38, 0.45)' : 'rgba(251, 113, 133, 0.5)' }
          : isFinalMinute
            ? { borderColor: isLight ? 'rgba(217, 119, 6, 0.45)' : 'rgba(251, 191, 36, 0.5)' }
            : undefined
      }
    >
      {/* Clean circular countdown ring */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        className="-rotate-90 shrink-0"
        aria-hidden="true"
      >
        <circle
          cx="10"
          cy="10"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity={isLight ? 0.12 : 0.16}
          strokeWidth="2"
        />
        <circle
          cx="10"
          cy="10"
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.35s linear, stroke 0.3s ease' }}
        />
      </svg>

      {/* Monospace tabular countdown readout */}
      <span
        className={`font-mono text-xs font-semibold tracking-[0.14em] ${
          isFinished ? 'animate-pulse' : ''
        }`}
        style={{
          fontVariantNumeric: 'tabular-nums',
          color: isFinished || isFinalMinute ? ringColor : 'var(--text-primary)',
        }}
      >
        {formatted}
      </span>

      <span
        className="h-3 w-px opacity-20"
        style={{ backgroundColor: 'currentColor' }}
        aria-hidden="true"
      />

      {/* Play / Pause */}
      <button
        id="timer-toggle-btn"
        type="button"
        onClick={toggleRunning}
        aria-label={running ? 'Pause countdown (C)' : 'Start countdown (C)'}
        title={running ? 'Pause timer (C)' : 'Start timer (C)'}
        className="cursor-pointer rounded-full p-1 transition hover:opacity-75"
        style={{ color: running ? ringColor : 'var(--text-muted)' }}
      >
        {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
      </button>

      {/* Reset to 05:00 */}
      <button
        id="timer-reset-btn"
        type="button"
        onClick={resetTimer}
        aria-label="Reset countdown to 5 minutes (Shift+C)"
        title="Reset timer (Shift+C)"
        className="cursor-pointer rounded-full p-1 transition hover:opacity-75"
        style={{ color: 'var(--text-muted)' }}
      >
        <RotateCcw className="h-3 w-3" />
      </button>
    </div>
  )
}
