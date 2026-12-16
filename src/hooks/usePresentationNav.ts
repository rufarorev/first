import { useCallback, useEffect, useRef, useState } from 'react'
import { TOTAL_SLIDES } from '../data/slides'
import type { PresentationTheme } from '../scene/Starfield'

function parseHashToSlideIndex(): number {
  if (typeof window === 'undefined') return 0
  const raw = window.location.hash.replace(/^#/, '').trim()
  const parsed = Number.parseInt(raw, 10)
  if (Number.isNaN(parsed)) return 0
  return Math.max(0, Math.min(TOTAL_SLIDES - 1, parsed - 1))
}

export function usePresentationNav() {
  const [slideIndex, setSlideIndex] = useState<number>(() => parseHashToSlideIndex())
  const [direction, setDirection] = useState<number>(1)
  const [notesOpen, setNotesOpen] = useState<boolean>(false)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [theme, setTheme] = useState<PresentationTheme>('light')
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const goToSlide = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex))
    setSlideIndex((prev) => {
      if (clamped === prev) return prev
      setDirection(clamped > prev ? 1 : -1)
      return clamped
    })
  }, [])

  const nextSlide = useCallback(() => {
    setSlideIndex((prev) => {
      if (prev >= TOTAL_SLIDES - 1) return prev
      setDirection(1)
      return prev + 1
    })
  }, [])

  const prevSlide = useCallback(() => {
    setSlideIndex((prev) => {
      if (prev <= 0) return prev
      setDirection(-1)
      return prev - 1
    })
  }, [])

  const toggleNotes = useCallback(() => {
    setNotesOpen((open) => !open)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        // Ignore browser permission rejection
      })
    } else {
      try {
        const orientation = screen.orientation as ScreenOrientation & { unlock?: () => void }
        orientation?.unlock?.()
      } catch {
        // Ignore
      }
      document.exitFullscreen?.().catch(() => {
        // Ignore
      })
    }
  }, [])

  const openLandscapeFullscreen = useCallback(async (): Promise<boolean> => {
    let locked = false
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen()
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>
      }
      if (orientation?.lock) {
        await orientation.lock('landscape')
        locked = true
      }
    } catch {
      // Browsers like iOS Safari don't allow programmatic orientation lock
    }
    return locked
  }, [])

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f6f7f9' : '#05060a')
    }
  }, [theme])

  // Sync URL hash (#1 .. #10)
  useEffect(() => {
    const targetHash = `#${slideIndex + 1}`
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash)
    }
  }, [slideIndex])

  // Listen to manual hash changes or browser back/forward
  useEffect(() => {
    const onHashChange = () => {
      const target = parseHashToSlideIndex()
      goToSlide(target)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [goToSlide])

  // Track prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Track fullscreen state
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
        case 'Enter':
          e.preventDefault()
          nextSlide()
          break
        case 'ArrowLeft':
        case 'PageUp':
        case 'Backspace':
          e.preventDefault()
          prevSlide()
          break
        case 'Home':
          e.preventDefault()
          goToSlide(0)
          break
        case 'End':
          e.preventDefault()
          goToSlide(TOTAL_SLIDES - 1)
          break
        case 'f':
        case 'F':
          e.preventDefault()
          toggleFullscreen()
          break
        case 'n':
        case 'N':
          e.preventDefault()
          toggleNotes()
          break
        case 't':
        case 'T':
          e.preventDefault()
          toggleTheme()
          break
        case 'Escape':
          if (notesOpen) {
            e.preventDefault()
            setNotesOpen(false)
          }
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goToSlide, nextSlide, prevSlide, toggleFullscreen, toggleNotes, toggleTheme, notesOpen])

  // Touch swipe gestures
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }, [])

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const start = touchStartRef.current
      touchStartRef.current = null
      const t = e.changedTouches[0]
      if (!start || !t) return

      const dx = t.clientX - start.x
      const dy = t.clientY - start.y
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) nextSlide()
        else prevSlide()
      }
    },
    [nextSlide, prevSlide],
  )

  // Click navigation (left 22% goes back, right 78% advances)
  const handleStageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('[data-no-slide-nav="true"]') || target?.closest('button, a')) {
        return
      }
      if (e.clientX < window.innerWidth * 0.22) {
        prevSlide()
      } else {
        nextSlide()
      }
    },
    [nextSlide, prevSlide],
  )

  return {
    slideIndex,
    direction,
    notesOpen,
    isFullscreen,
    theme,
    reducedMotion,
    goToSlide,
    nextSlide,
    prevSlide,
    toggleNotes,
    toggleTheme,
    toggleFullscreen,
    openLandscapeFullscreen,
    handleTouchStart,
    handleTouchEnd,
    handleStageClick,
  }
}
