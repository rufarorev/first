import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Maximize2,
  Minimize2,
  Moon,
  RotateCw,
  Sun,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SLIDES, TOTAL_SLIDES } from '../data/slides'
import type { PresentationTheme } from '../scene/Starfield'
import { TalkTimer } from './TalkTimer'

export interface PresentationHudProps {
  slideIndex: number
  notesOpen: boolean
  isFullscreen: boolean
  theme: PresentationTheme
  onPrev: () => void
  onNext: () => void
  onToggleNotes: () => void
  onToggleTheme: () => void
  onToggleFullscreen: () => void
}

/** Thin progress bar + running header inside the 16:9 slide frame */
export function SlideFrameChrome({
  slideIndex,
  theme,
}: {
  slideIndex: number
  theme: PresentationTheme
}) {
  const progressPct = ((slideIndex + 1) / TOTAL_SLIDES) * 100
  const isLight = theme === 'light'

  return (
    <>
      {slideIndex > 0 && slideIndex < TOTAL_SLIDES - 1 && (
        <header className="pointer-events-none absolute top-6 left-[7cqw] z-20 flex items-center gap-3 opacity-55">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
          <span
            className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            GCI World · Rufaro Mugabe
          </span>
        </header>
      )}

      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={TOTAL_SLIDES}
        aria-valuenow={slideIndex + 1}
        aria-label="Presentation progress"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 h-[3px]"
        style={{ backgroundColor: 'var(--progress-track)' }}
      >
        <div
          className="progress-glow h-full transition-[width] duration-500 ease-out"
          style={{
            width: `${progressPct}%`,
            background: isLight
              ? 'linear-gradient(to right, #0369a1, #0284c7, #d97706)'
              : 'linear-gradient(to right, #0ea5e9, #22d3ee, #fbbf24)',
          }}
        />
      </div>
    </>
  )
}

/** Desktop fullscreen HUD (floats unobtrusively inside the full-viewport stage) */
export function PresentationHud({
  slideIndex,
  notesOpen,
  isFullscreen,
  theme,
  onPrev,
  onNext,
  onToggleNotes,
  onToggleTheme,
  onToggleFullscreen,
}: PresentationHudProps) {
  const current = SLIDES[slideIndex]
  const next = SLIDES[slideIndex + 1]
  const formattedIndex = String(slideIndex + 1).padStart(2, '0')
  const formattedTotal = String(TOTAL_SLIDES).padStart(2, '0')
  const isLight = theme === 'light'

  return (
    <>
      <SlideFrameChrome slideIndex={slideIndex} theme={theme} />

      {/* Clean 5-minute countdown timer (top-right) */}
      <TalkTimer slideIndex={slideIndex} theme={theme} />

      {/* Speaker Notes overlay (toggle via 'N') */}
      <AnimatePresence>
        {notesOpen && (
          <motion.aside
            data-no-slide-nav="true"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Speaker notes"
            className="glass-card-highlight absolute right-6 bottom-14 left-6 z-40 mx-auto max-w-[920px] rounded-2xl p-6 select-text"
          >
            <div
              className="flex items-start justify-between gap-4 border-b pb-3"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold"
                  style={{
                    borderColor: isLight
                      ? 'rgba(2, 132, 199, 0.35)'
                      : 'rgba(34, 211, 238, 0.4)',
                    backgroundColor: isLight
                      ? 'rgba(2, 132, 199, 0.08)'
                      : 'rgba(34, 211, 238, 0.15)',
                    color: 'var(--accent-primary-strong)',
                  }}
                >
                  SLIDE {formattedIndex} / {formattedTotal}
                </span>
                <span
                  className="font-display text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {current.title}
                </span>
                <span className="text-accent-secondary font-mono text-xs font-medium">
                  {current.pacing}
                </span>
              </div>

              <button
                type="button"
                onClick={onToggleNotes}
                className="cursor-pointer rounded-lg p-1 transition hover:opacity-75"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Close speaker notes"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p
              className="mt-4 text-[17px] leading-relaxed font-normal"
              style={{ color: 'var(--text-primary)' }}
            >
              {current.notes}
            </p>

            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 font-mono text-[11px]"
              style={{
                borderColor: 'var(--card-border)',
                color: 'var(--text-muted)',
              }}
            >
              <span>
                {next ? (
                  <>
                    NEXT:{' '}
                    <span
                      className="font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {next.shortLabel}
                    </span>
                  </>
                ) : (
                  <span className="text-accent font-medium">FINAL SLIDE</span>
                )}
              </span>
              <span>
                ← / → / Space: Navigate · C: Timer · N: Notes · T: Theme · F: Fullscreen
              </span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Quiet bottom-right controls + slide counter */}
      <nav
        data-no-slide-nav="true"
        aria-label="Presentation controls"
        className="absolute right-6 bottom-4 z-30 flex items-center gap-2 opacity-65 transition-opacity duration-300 hover:opacity-100"
      >
        <div className="hud-pill flex items-center gap-1 rounded-full px-2 py-1">
          <button
            type="button"
            onClick={onPrev}
            disabled={slideIndex === 0}
            aria-label="Previous slide"
            className="cursor-pointer rounded-full p-1 transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-25"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span
            id="slide-counter"
            className="px-2 font-mono text-xs font-medium tracking-[0.16em]"
          >
            <span className="text-accent">{formattedIndex}</span>
            <span className="mx-1 opacity-40">/</span>
            <span className="opacity-65">{formattedTotal}</span>
          </span>

          <button
            type="button"
            onClick={onNext}
            disabled={slideIndex === TOTAL_SLIDES - 1}
            aria-label="Next slide"
            className="cursor-pointer rounded-full p-1 transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-25"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          id="toggle-theme-btn"
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode (T)`}
          title={`Switch to ${isLight ? 'dark' : 'light'} mode (T)`}
          className="hud-pill flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[11px] transition hover:opacity-100"
        >
          {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          <span>T</span>
        </button>

        <button
          id="toggle-notes-btn"
          type="button"
          onClick={onToggleNotes}
          aria-label="Toggle speaker notes (N)"
          title="Speaker notes (N)"
          className="hud-pill flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[11px] transition"
          style={
            notesOpen
              ? {
                  borderColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-strong)',
                }
              : undefined
          }
        >
          <FileText className="h-3.5 w-3.5" />
          <span>N</span>
        </button>

        <button
          id="toggle-fullscreen-btn"
          type="button"
          onClick={onToggleFullscreen}
          aria-label="Toggle fullscreen (F)"
          title="Fullscreen (F)"
          className="hud-pill flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[11px] transition"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span>F</span>
        </button>
      </nav>
    </>
  )
}

/** Mobile / Portrait Top Action Bar — floats cleanly OUTSIDE & ABOVE the 16:9 slide */
export function MobileTopBar({
  slideIndex,
  notesOpen,
  isFullscreen,
  theme,
  onToggleNotes,
  onToggleTheme,
  onToggleFullscreen,
}: Omit<PresentationHudProps, 'onPrev' | 'onNext'>) {
  const isLight = theme === 'light'

  return (
    <div
      id="mobile-top-bar"
      data-no-slide-nav="true"
      className="z-30 flex w-full shrink-0 items-center justify-between gap-2 px-4 pt-3 pb-2"
    >
      <TalkTimer slideIndex={slideIndex} theme={theme} inline />

      <div className="flex items-center gap-2">
        <button
          id="toggle-notes-btn"
          type="button"
          onClick={onToggleNotes}
          aria-label="Toggle speaker notes"
          className="hud-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-medium shadow-sm transition"
          style={
            notesOpen
              ? {
                  borderColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-strong)',
                }
              : undefined
          }
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Notes</span>
        </button>

        <button
          id="toggle-theme-btn"
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
          className="hud-pill flex cursor-pointer items-center justify-center rounded-full p-2 shadow-sm transition"
        >
          {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </button>

        <button
          id="toggle-fullscreen-btn"
          type="button"
          onClick={onToggleFullscreen}
          aria-label="Toggle fullscreen"
          className="hud-pill flex cursor-pointer items-center justify-center rounded-full p-2 shadow-sm transition"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  )
}

/** Mobile Portrait Gate — clean full-screen prompt with Open Fullscreen Landscape button; long-press (750ms) opens Presenter Teleprompter */
export function MobilePortraitGate({
  theme,
  onToggleTheme,
  onOpenTeleprompter,
  onOpenLandscapeFullscreen,
}: {
  theme: PresentationTheme
  onToggleTheme: () => void
  onOpenTeleprompter: () => void
  onOpenLandscapeFullscreen: () => Promise<boolean>
}) {
  const [rotateHint, setRotateHint] = useState(false)
  const [pressing, setPressing] = useState(false)
  const holdTimerRef = useRef<number | null>(null)
  const longPressTriggeredRef = useRef(false)
  const isLight = theme === 'light'

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
    setPressing(false)
  }

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current)
      }
    }
  }, [])

  const handlePointerDown = () => {
    longPressTriggeredRef.current = false
    setPressing(true)
    holdTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true
      holdTimerRef.current = null
      setPressing(false)
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(25)
      }
      onOpenTeleprompter()
    }, 750)
  }

  const handleLandscapeClick = async () => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false
      return
    }
    const locked = await onOpenLandscapeFullscreen()
    if (!locked) {
      setRotateHint(true)
      window.setTimeout(() => setRotateHint(false), 4000)
    }
  }

  return (
    <div
      id="mobile-portrait-gate"
      data-no-slide-nav="true"
      className="relative flex h-full w-full flex-col items-center justify-between px-6 py-8 text-center"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Top quiet header + theme toggle */}
      <div className="flex w-full items-center justify-between">
        <span
          className="font-mono text-[10px] font-medium tracking-[0.22em] uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          GCI World · Final Lecture
        </span>
        <button
          id="toggle-theme-btn"
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
          className="hud-pill flex cursor-pointer items-center justify-center rounded-full p-2 shadow-sm transition"
        >
          {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Center prompt: presentation title + prominent Fullscreen Landscape CTA */}
      <div className="mx-auto flex w-full max-w-[340px] flex-col items-center">
        <p className="slide-eyebrow mb-3 text-[11px]">Rufaro Mugabe</p>
        <h1
          className="font-display text-3xl leading-tight font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          One Dataset.
          <br />
          <span className="text-accent">A Thousand Possibilities.</span>
        </h1>

        <button
          id="mobile-landscape-btn"
          type="button"
          onPointerDown={handlePointerDown}
          onPointerUp={clearHoldTimer}
          onPointerLeave={clearHoldTimer}
          onPointerCancel={clearHoldTimer}
          onContextMenu={(e) => e.preventDefault()}
          onClick={handleLandscapeClick}
          className={`mt-9 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-6 py-4 font-display text-base font-semibold shadow-lg transition-transform duration-150 select-none ${
            pressing ? 'scale-[0.97]' : 'active:scale-[0.98]'
          }`}
          style={{
            backgroundColor: isLight ? '#0b1120' : '#22d3ee',
            color: isLight ? '#ffffff' : '#05060a',
            touchAction: 'manipulation',
            WebkitTouchCallout: 'none',
          }}
        >
          <RotateCw className="h-4 w-4" />
          <span>Open Fullscreen Landscape</span>
        </button>

        <p
          className="mt-4 min-h-[20px] font-mono text-[11px]"
          style={{
            color: rotateHint ? 'var(--accent-primary-strong)' : 'var(--text-muted)',
          }}
        >
          {rotateHint
            ? 'Rotate your phone sideways to view fullscreen'
            : 'Best experienced in landscape fullscreen'}
        </p>
      </div>

      {/* Balanced bottom spacer */}
      <div className="h-6" aria-hidden="true" />
    </div>
  )
}

/** Mobile / Portrait Bottom Companion Dock — readable Speaker Notes + thumb-friendly Prev/Next in Teleprompter mode */
export function MobileBottomDock({
  slideIndex,
  notesOpen,
  theme,
  onPrev,
  onNext,
  onToggleNotes,
}: Pick<
  PresentationHudProps,
  'slideIndex' | 'notesOpen' | 'theme' | 'onPrev' | 'onNext' | 'onToggleNotes'
>) {
  const current = SLIDES[slideIndex]
  const next = SLIDES[slideIndex + 1]
  const formattedIndex = String(slideIndex + 1).padStart(2, '0')
  const formattedTotal = String(TOTAL_SLIDES).padStart(2, '0')
  const isLight = theme === 'light'

  return (
    <div
      id="mobile-bottom-dock"
      data-no-slide-nav="true"
      className="z-30 flex min-h-0 w-full flex-1 flex-col justify-between gap-3 px-4 pt-3 pb-4"
    >
      {/* Native-size, easily readable Speaker Notes card right below the 16:9 slide */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {notesOpen && (
            <motion.aside
              key={`notes-${slideIndex}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.22 }}
              aria-label="Speaker notes"
              className="glass-card-highlight mx-auto flex w-full max-w-[600px] flex-col rounded-2xl p-4 select-text"
            >
              <div
                className="flex items-center justify-between gap-2 border-b pb-2.5"
                style={{ borderColor: 'var(--card-border)' }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      borderColor: isLight
                        ? 'rgba(2, 132, 199, 0.35)'
                        : 'rgba(34, 211, 238, 0.4)',
                      backgroundColor: isLight
                        ? 'rgba(2, 132, 199, 0.08)'
                        : 'rgba(34, 211, 238, 0.15)',
                      color: 'var(--accent-primary-strong)',
                    }}
                  >
                    {formattedIndex} / {formattedTotal}
                  </span>
                  <span
                    className="font-display text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {current.title}
                  </span>
                  <span className="text-accent-secondary font-mono text-xs font-medium">
                    {current.pacing}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onToggleNotes}
                  className="cursor-pointer rounded-lg p-1"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label="Exit teleprompter"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p
                className="mt-3 text-[15px] leading-relaxed font-normal"
                style={{ color: 'var(--text-primary)' }}
              >
                {current.notes}
              </p>

              <div
                className="mt-3 border-t pt-2.5 font-mono text-[11px]"
                style={{
                  borderColor: 'var(--card-border)',
                  color: 'var(--text-muted)',
                }}
              >
                {next ? (
                  <>
                    NEXT:{' '}
                    <span
                      className="font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {next.shortLabel}
                    </span>
                  </>
                ) : (
                  <span className="text-accent font-medium">FINAL SLIDE</span>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Thumb-friendly Prev / Counter / Next bar */}
      <nav
        aria-label="Slide navigation"
        className="mx-auto flex w-full max-w-[600px] shrink-0 items-center justify-between gap-3"
      >
        <button
          type="button"
          onClick={onPrev}
          disabled={slideIndex === 0}
          aria-label="Previous slide"
          className="hud-pill flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-mono text-xs font-semibold shadow-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Prev</span>
        </button>

        <span
          id="slide-counter"
          className="hud-pill rounded-xl px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.14em]"
        >
          <span className="text-accent">{formattedIndex}</span>
          <span className="mx-1 opacity-40">/</span>
          <span className="opacity-65">{formattedTotal}</span>
        </span>

        <button
          type="button"
          onClick={onNext}
          disabled={slideIndex === TOTAL_SLIDES - 1}
          aria-label="Next slide"
          className="hud-pill flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-mono text-xs font-semibold shadow-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  )
}
