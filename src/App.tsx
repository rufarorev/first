import { lazy, Suspense, useEffect, useState } from 'react'
import {
  MobileBottomDock,
  MobilePortraitGate,
  MobileTopBar,
  PresentationHud,
  SlideFrameChrome,
} from './components/PresentationHud'
import { SceneErrorBoundary } from './components/SceneErrorBoundary'
import { SlideDeckContent } from './components/SlideDeckContent'
import { usePresentationNav } from './hooks/usePresentationNav'
import type { PresentationTheme } from './scene/Starfield'

// Lazy-load the heavy WebGL / Three.js scene for fast initial paint
const PresentationScene = lazy(() => import('./scene/PresentationScene'))

const VIRTUAL_W = 1280
const VIRTUAL_H = 720

function useStageDimensions() {
  const [dims, setDims] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : VIRTUAL_W,
    vh: typeof window !== 'undefined' ? window.innerHeight : VIRTUAL_H,
  }))

  useEffect(() => {
    const onResize = () => {
      setDims({ vw: window.innerWidth, vh: window.innerHeight })
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const { vw, vh } = dims
  const aspect = vw / Math.max(1, vh)

  // Portrait / square screens get the portrait gate (or teleprompter when Notes is enabled)
  const isPortraitShell = aspect < 1.32
  // Landscape phones (<1024px wide) scale the 1280x720 UI cleanly to fill the landscape viewport
  const isScaledUi = isPortraitShell || vw < 1024

  if (!isScaledUi) {
    return {
      isPortraitShell: false,
      isScaledUi: false,
      stageW: vw,
      stageH: vh,
      uiScale: 1,
    }
  }

  if (isPortraitShell) {
    const maxStageH = vh * 0.55
    const stageW = Math.min(vw, maxStageH * (16 / 9))
    const stageH = stageW * (9 / 16)
    return {
      isPortraitShell: true,
      isScaledUi: true,
      stageW,
      stageH,
      uiScale: stageW / VIRTUAL_W,
    }
  }

  // Landscape mobile: fill maximum 16:9 area inside landscape viewport cleanly
  const stageW = Math.min(vw, vh * (16 / 9))
  const stageH = stageW * (9 / 16)
  return {
    isPortraitShell: false,
    isScaledUi: true,
    stageW,
    stageH,
    uiScale: stageW / VIRTUAL_W,
  }
}

function SceneFallback({ theme }: { theme: PresentationTheme }) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          theme === 'light'
            ? 'radial-gradient(ellipse 60% 55% at 62% 48%, rgba(2, 132, 199, 0.08), #f6f7f9 74%)'
            : 'radial-gradient(ellipse 60% 55% at 62% 48%, rgba(34, 211, 238, 0.12), #05060a 74%)',
      }}
    />
  )
}

export default function App() {
  const {
    slideIndex,
    direction,
    notesOpen,
    isFullscreen,
    theme,
    reducedMotion,
    nextSlide,
    prevSlide,
    toggleNotes,
    toggleTheme,
    toggleFullscreen,
    openLandscapeFullscreen,
    handleTouchStart,
    handleTouchEnd,
    handleStageClick,
  } = usePresentationNav()

  const { isPortraitShell, isScaledUi, stageW, stageH, uiScale } = useStageDimensions()

  // Portrait phone default: show ONLY the clean Fullscreen Landscape button (no slide),
  // with a discreet Presenter Teleprompter button to open portrait notes mode.
  if (isPortraitShell && !notesOpen) {
    return (
      <div className="relative h-screen w-screen overflow-hidden">
        <MobilePortraitGate
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenTeleprompter={toggleNotes}
          onOpenLandscapeFullscreen={openLandscapeFullscreen}
        />
      </div>
    )
  }

  return (
    <div
      onClick={handleStageClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative flex h-screen w-screen overflow-hidden ${
        isPortraitShell ? 'flex-col items-center justify-between' : 'items-center justify-center'
      }`}
      style={{
        backgroundColor: isScaledUi ? 'var(--letterbox-bg)' : 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Mobile Portrait Teleprompter Top Bar */}
      {isPortraitShell && (
        <MobileTopBar
          slideIndex={slideIndex}
          notesOpen={notesOpen}
          isFullscreen={isFullscreen}
          theme={theme}
          onToggleNotes={toggleNotes}
          onToggleTheme={toggleTheme}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {/* 16:9 presentation stage */}
      <div
        id="presentation-stage"
        className="relative shrink-0 overflow-hidden"
        style={{
          width: isScaledUi ? `${stageW}px` : '100vw',
          height: isScaledUi ? `${stageH}px` : '100vh',
          backgroundColor: 'var(--bg-canvas)',
          boxShadow: isScaledUi
            ? theme === 'light'
              ? '0 16px 40px -16px rgba(15, 23, 42, 0.18)'
              : '0 16px 40px -16px rgba(0, 0, 0, 0.85)'
            : undefined,
        }}
      >
        {/* Persistent morphing 3D Three.js scene at native 16:9 pixel size */}
        <SceneErrorBoundary>
          <Suspense fallback={<SceneFallback theme={theme} />}>
            <PresentationScene
              slideIndex={slideIndex}
              reducedMotion={reducedMotion}
              theme={theme}
            />
          </Suspense>
        </SceneErrorBoundary>

        {/* Subtle studio vignette & fine paper/film grain */}
        <div className="bg-vignette pointer-events-none absolute inset-0 z-[1]" />
        <div className="bg-grain pointer-events-none absolute inset-0 z-[2]" />

        {/* Slide typography layer: native 1:1 on desktop, proportionally scaled 1280×720 on mobile */}
        <div
          className="stage-ui-container absolute top-0 left-0 z-10"
          style={
            isScaledUi
              ? {
                  width: `${VIRTUAL_W}px`,
                  height: `${VIRTUAL_H}px`,
                  transform: `scale(${uiScale})`,
                  transformOrigin: 'top left',
                }
              : {
                  width: '100%',
                  height: '100%',
                }
          }
        >
          <SlideDeckContent
            slideIndex={slideIndex}
            direction={direction}
            reducedMotion={reducedMotion}
            theme={theme}
          />

          {isPortraitShell ? (
            <SlideFrameChrome slideIndex={slideIndex} theme={theme} />
          ) : (
            <PresentationHud
              slideIndex={slideIndex}
              notesOpen={notesOpen}
              isFullscreen={isFullscreen}
              theme={theme}
              onPrev={prevSlide}
              onNext={nextSlide}
              onToggleNotes={toggleNotes}
              onToggleTheme={toggleTheme}
              onToggleFullscreen={toggleFullscreen}
            />
          )}
        </div>
      </div>

      {/* Mobile Portrait Teleprompter Bottom Dock */}
      {isPortraitShell && (
        <MobileBottomDock
          slideIndex={slideIndex}
          notesOpen={notesOpen}
          theme={theme}
          onPrev={prevSlide}
          onNext={nextSlide}
          onToggleNotes={toggleNotes}
        />
      )}
    </div>
  )
}
