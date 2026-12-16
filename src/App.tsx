import { lazy, Suspense } from 'react'
import { PresentationHud } from './components/PresentationHud'
import { SceneErrorBoundary } from './components/SceneErrorBoundary'
import { SlideDeckContent } from './components/SlideDeckContent'
import { usePresentationNav } from './hooks/usePresentationNav'
import type { PresentationTheme } from './scene/Starfield'

// Lazy-load the heavy WebGL / Three.js scene for fast initial paint
const PresentationScene = lazy(() => import('./scene/PresentationScene'))

function SceneFallback({ theme }: { theme: PresentationTheme }) {
  return (
    <div
      className="pointer-events-none fixed inset-0"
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
    handleTouchStart,
    handleTouchEnd,
    handleStageClick,
  } = usePresentationNav()

  return (
    <div
      onClick={handleStageClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-screen w-screen overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Persistent morphing 3D Three.js background scene */}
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
      <div className="bg-vignette pointer-events-none fixed inset-0 z-[1]" />
      <div className="bg-grain pointer-events-none fixed inset-0 z-[2]" />

      {/* Active slide typography & frosted editorial cards */}
      <SlideDeckContent
        slideIndex={slideIndex}
        direction={direction}
        reducedMotion={reducedMotion}
        theme={theme}
      />

      {/* Minimal HUD: progress bar, counter, theme toggle, speaker notes, fullscreen */}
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
    </div>
  )
}
