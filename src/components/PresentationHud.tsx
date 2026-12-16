import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  X,
} from 'lucide-react'
import { SLIDES, TOTAL_SLIDES } from '../data/slides'
import type { PresentationTheme } from '../scene/Starfield'
import { TalkTimer } from './TalkTimer'

interface PresentationHudProps {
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
  const progressPct = ((slideIndex + 1) / TOTAL_SLIDES) * 100
  const formattedIndex = String(slideIndex + 1).padStart(2, '0')
  const formattedTotal = String(TOTAL_SLIDES).padStart(2, '0')
  const isLight = theme === 'light'

  return (
    <>
      {/* Subtle running header on inner slides */}
      {slideIndex > 0 && slideIndex < TOTAL_SLIDES - 1 && (
        <header className="pointer-events-none fixed top-6 left-[7vw] z-20 flex items-center gap-3 opacity-55">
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
            className="glass-card-highlight fixed right-6 bottom-14 left-6 z-40 mx-auto max-w-[920px] rounded-2xl p-6 select-text"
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
        className="fixed right-6 bottom-4 z-30 flex items-center gap-2 opacity-65 transition-opacity duration-300 hover:opacity-100"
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
          <span className="hidden sm:inline">T</span>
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
          <span className="hidden sm:inline">N</span>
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
          <span className="hidden sm:inline">F</span>
        </button>
      </nav>

      {/* Thin progress bar anchored at the bottom edge */}
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={TOTAL_SLIDES}
        aria-valuenow={slideIndex + 1}
        aria-label="Presentation progress"
        className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 h-[3px]"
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
