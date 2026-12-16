import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { ArrowRight, Building2, GraduationCap, Sparkles } from 'lucide-react'
import type { PresentationTheme } from '../scene/Starfield'
import { CountUp } from './CountUp'
import { ParticleTextMorph } from './ParticleTextMorph'

interface SlideDeckContentProps {
  slideIndex: number
  direction: number
  reducedMotion: boolean
  theme: PresentationTheme
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

function makeContainerVariants(reducedMotion: boolean): Variants {
  return {
    initial: (dir: number) => ({
      opacity: 0,
      y: reducedMotion ? 0 : dir >= 0 ? 20 : -20,
    }),
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.25 : 0.65,
        ease: EASE_CINEMA,
        staggerChildren: reducedMotion ? 0 : 0.09,
        delayChildren: reducedMotion ? 0 : 0.06,
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      y: reducedMotion ? 0 : dir >= 0 ? -16 : 16,
      transition: {
        duration: reducedMotion ? 0.2 : 0.36,
        ease: EASE_CINEMA,
      },
    }),
  }
}

function makeItemVariants(reducedMotion: boolean): Variants {
  return {
    initial: { opacity: 0, y: reducedMotion ? 0 : 18 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.2 : 0.62,
        ease: EASE_CINEMA,
      },
    },
  }
}

export function SlideDeckContent({
  slideIndex,
  direction,
  reducedMotion,
  theme,
}: SlideDeckContentProps) {
  const containerVariants = makeContainerVariants(reducedMotion)
  const itemVariants = makeItemVariants(reducedMotion)
  const isLight = theme === 'light'

  const renderSlide = () => {
    switch (slideIndex) {
      /* 1. TITLE & SPEAKER INTRODUCTION */
      case 0:
        return (
          <div className="flex h-full w-full items-center px-[7vw]">
            <div className="max-w-[56vw] min-w-[340px]">
              <motion.p variants={itemVariants} className="slide-eyebrow mb-5">
                GCI World · Final Lecture · Alumni Flash Talk
              </motion.p>

              <motion.h1
                variants={itemVariants}
                className="slide-h1-hero headline-legibility"
              >
                One Dataset.
                <br />
                <span className="text-accent">A Thousand Possibilities.</span>
              </motion.h1>

              <motion.div
                variants={itemVariants}
                className="glass-card mt-9 max-w-[660px] rounded-2xl p-5 sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  {/* Speaker Portrait */}
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border sm:h-28 sm:w-28" style={{ borderColor: 'var(--card-border)' }}>
                    <img
                      src="/images/rufaro.png"
                      alt="Rufaro Mugabe"
                      className="h-full w-full scale-125 object-cover object-[50%_45%]"
                    />
                  </div>

                  {/* Speaker Identity & Affiliation */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2
                        className="font-display text-[clamp(1.3rem,1.6vw,1.8rem)] font-bold tracking-tight"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Rufaro Mugabe
                      </h2>
                      <span
                        className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase"
                        style={{
                          borderColor: isLight
                            ? 'rgba(2, 132, 199, 0.35)'
                            : 'rgba(34, 211, 238, 0.45)',
                          backgroundColor: isLight
                            ? 'rgba(2, 132, 199, 0.08)'
                            : 'rgba(34, 211, 238, 0.14)',
                          color: 'var(--accent-primary-strong)',
                        }}
                      >
                        GCI World Alumnus
                      </span>
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-[1.35fr_0.9fr]">
                      <div>
                        <span
                          className="block font-mono text-[10px] tracking-[0.18em] uppercase"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Current Affiliation
                        </span>
                        <span
                          className="mt-0.5 block text-[clamp(0.88rem,1.02vw,1.05rem)] font-medium"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Harare Institute of Technology
                        </span>
                      </div>

                      <div>
                        <span
                          className="block font-mono text-[10px] tracking-[0.18em] uppercase"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          GCI World Cohort
                        </span>
                        <span
                          className="mt-0.5 block text-[clamp(0.88rem,1.02vw,1.05rem)] font-semibold"
                          style={{ color: 'var(--accent-secondary)' }}
                        >
                          September 2025
                        </span>
                      </div>
                    </div>

                    <div
                      className="mt-3.5 flex items-center gap-2.5 border-t pt-3"
                      style={{ borderColor: 'var(--card-border)' }}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-black p-0.5">
                        <img
                          src="/images/aft-logo.png"
                          alt="Afrainity Technologies"
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span
                        className="text-xs font-medium tracking-tight sm:text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        CTO, Afrainity Technologies
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )

      /* 2. ONE DATASET */
      case 1:
        return (
          <div className="flex h-full w-full items-center px-[7vw]">
            <div className="max-w-[52vw] min-w-[320px]">
              <motion.p variants={itemVariants} className="slide-eyebrow mb-5">
                01 · Same Rows. Same Columns.
              </motion.p>

              <motion.h1
                variants={itemVariants}
                className="slide-h1-hero headline-legibility"
              >
                <CountUp
                  target={7000}
                  suffix="+"
                  durationMs={1450}
                  reducedMotion={reducedMotion}
                  className="text-accent"
                />{' '}
                <span className="block">participants.</span>
              </motion.h1>

              <motion.div
                variants={itemVariants}
                className="glass-card mt-10 inline-flex flex-col gap-2 rounded-2xl px-7 py-5"
              >
                <span className="slide-eyebrow text-xs">One shared dataset</span>
                <span
                  className="font-display text-[clamp(1.5rem,2.3vw,2.6rem)] font-semibold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Employee Turnover
                </span>
              </motion.div>
            </div>
          </div>
        )

      /* 3. KEY LESSON */
      case 2:
        return (
          <div className="flex h-full w-full flex-col justify-start px-[7vw] pt-[8.5vh]">
            <div className="max-w-[60vw]">
              <motion.p variants={itemVariants} className="slide-eyebrow mb-4">
                Key Lesson
              </motion.p>

              <motion.h1
                variants={itemVariants}
                className="slide-h1-compact headline-legibility"
              >
                We can share the same data and still come up with{' '}
                <span className="text-accent">completely new ideas</span> for our
                communities.
              </motion.h1>
            </div>

            <motion.div
              variants={itemVariants}
              className="mt-auto mb-[10vh] max-w-[26rem]"
            >
              <div
                className="glass-card inline-flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
                <span>
                  1 dataset <span className="text-accent mx-1.5">→</span> 5 distinct
                  business proposals
                </span>
              </div>
            </motion.div>
          </div>
        )

      /* 4. WHAT I'VE BEEN BUILDING */
      case 3:
        return (
          <div className="flex h-full w-full items-center px-[7vw]">
            <div className="w-full max-w-[50vw] min-w-[340px]">
              <motion.div
                variants={itemVariants}
                className="mb-4 flex items-center gap-3"
              >
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-black p-1 shadow-sm">
                  <img
                    src="/images/aft-logo.png"
                    alt="Afrainity Technologies"
                    className="h-full w-full object-contain"
                  />
                </span>
                <p className="slide-eyebrow">What I&apos;ve Been Building</p>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="slide-h1 headline-legibility"
              >
                CTO,
                <br />
                <span className="text-accent">Afrainity Technologies</span>
              </motion.h1>

              <motion.div
                variants={itemVariants}
                className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2"
              >
                {/* Mutumwa AI card */}
                <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: 'var(--card-border)',
                        backgroundColor: isLight
                          ? 'rgba(15, 23, 42, 0.04)'
                          : 'rgba(15, 23, 42, 0.7)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Building2 className="h-5 w-5" />
                    </span>
                    <span
                      className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Product 01
                    </span>
                  </div>
                  <div className="mt-7">
                    <h2
                      className="font-display text-[clamp(1.4rem,1.8vw,2.05rem)] font-bold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Mutumwa AI
                    </h2>
                    <p
                      className="mt-2 text-[clamp(0.95rem,1.05vw,1.1rem)] leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Customer service platform
                    </p>
                  </div>
                </div>

                {/* Dzidzo SMS highlighted focus card */}
                <div className="glass-card-highlight flex flex-col justify-between rounded-2xl p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: isLight
                          ? 'rgba(2, 132, 199, 0.35)'
                          : 'rgba(34, 211, 238, 0.5)',
                        backgroundColor: isLight
                          ? 'rgba(2, 132, 199, 0.1)'
                          : 'rgba(34, 211, 238, 0.15)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <span
                      className="rounded-full border px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase"
                      style={{
                        borderColor: isLight
                          ? 'rgba(180, 83, 9, 0.32)'
                          : 'rgba(251, 191, 36, 0.45)',
                        backgroundColor: isLight
                          ? 'rgba(245, 158, 11, 0.12)'
                          : 'rgba(251, 191, 36, 0.15)',
                        color: 'var(--accent-secondary)',
                      }}
                    >
                      Today&apos;s Focus
                    </span>
                  </div>
                  <div className="mt-7">
                    <h2
                      className="font-display text-[clamp(1.45rem,1.9vw,2.15rem)] font-bold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Dzidzo SMS
                    </h2>
                    <p
                      className="mt-2 text-[clamp(0.95rem,1.08vw,1.15rem)] leading-relaxed font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      School management system
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )

      /* 5. WHERE GCI SHOWS UP */
      case 4:
        return (
          <div className="flex h-full w-full flex-col items-center justify-start px-[6vw] pt-[11vh]">
            <motion.p variants={itemVariants} className="slide-eyebrow mb-4 text-center">
              Where GCI Shows Up
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="slide-h1 headline-legibility text-center"
            >
              The Weekly Workflow
            </motion.h1>

            <motion.div
              variants={itemVariants}
              className="mt-10 flex w-full max-w-[1320px] flex-col items-stretch justify-center gap-4 md:flex-row md:gap-5"
            >
              {[
                {
                  num: '01',
                  label: 'Clean the data',
                  color: isLight ? '#0369a1' : '#7dd3fc',
                },
                {
                  num: '02',
                  label: 'Ask sharp questions',
                  color: isLight ? '#0284c7' : '#67e8f9',
                },
                {
                  num: '03',
                  label: 'Turn findings into decisions',
                  color: isLight ? '#b45309' : '#fcd34d',
                },
              ].map((step, idx) => (
                <div
                  key={step.num}
                  className="flex w-full items-center gap-4 md:w-auto md:flex-1"
                >
                  <div className="glass-card flex h-full w-full flex-col justify-center gap-2.5 rounded-2xl px-6 py-5">
                    <span
                      className="font-mono text-xs font-semibold tracking-[0.22em]"
                      style={{ color: step.color }}
                    >
                      STEP {step.num}
                    </span>
                    <span
                      className="font-display text-[clamp(1.2rem,1.5vw,1.72rem)] leading-snug font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {step.label}
                    </span>
                  </div>

                  {idx < 2 && (
                    <ArrowRight
                      className="hidden h-6 w-6 shrink-0 md:block"
                      style={{ color: 'var(--accent-primary)', opacity: 0.75 }}
                    />
                  )}
                </div>
              ))}
            </motion.div>
          </div>
        )

      /* 6. OUR EDGE */
      case 5:
        return (
          <div className="flex h-full w-full flex-col items-center justify-start px-[6vw] pt-[9.5vh]">
            <motion.p variants={itemVariants} className="slide-eyebrow mb-4 text-center">
              Our Edge
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="slide-h1 headline-legibility max-w-[1180px] text-center"
            >
              Most systems store records.
              <br />
              <span className="text-accent">We answer questions.</span>
            </motion.h1>

            <motion.div
              variants={itemVariants}
              className="mt-12 grid w-full max-w-[1280px] grid-cols-1 gap-5 md:grid-cols-3"
            >
              {[
                {
                  tag: 'Performance',
                  question: 'How is this class doing vs last term?',
                },
                {
                  tag: 'Early Signal',
                  question: 'Which students are at risk of dropping out?',
                },
                {
                  tag: 'Root Cause',
                  question: 'Why do some students not finish?',
                },
              ].map((card, i) => (
                <div
                  key={card.tag}
                  className={`rounded-2xl p-7 ${
                    i === 1 ? 'glass-card-highlight' : 'glass-card'
                  }`}
                >
                  <span className="slide-eyebrow text-[11px]">
                    0{i + 1} · {card.tag}
                  </span>
                  <p
                    className="mt-4 font-display text-[clamp(1.25rem,1.55vw,1.8rem)] leading-snug font-semibold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    &ldquo;{card.question}&rdquo;
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        )

      /* 7. JUST LIKE GCI */
      case 6:
        return (
          <div className="flex h-full w-full flex-col items-center justify-start px-[7vw] pt-[10vh]">
            <motion.p variants={itemVariants} className="slide-eyebrow mb-4 text-center">
              The Same Feedback Loop
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="slide-h1-compact headline-legibility max-w-[1160px] text-center"
            >
              <span className="text-accent">GCI</span> studies its own data to
              improve every year.
              <br />
              We do the same for{' '}
              <span className="text-accent-secondary">schools.</span>
            </motion.h1>
          </div>
        )

      /* 8. THE NEW DIRECTION */
      case 7:
        return (
          <div className="flex h-full w-full flex-col items-center justify-center px-[6vw]">
            <motion.p variants={itemVariants} className="slide-eyebrow mb-6 text-center">
              The New Direction
            </motion.p>

            <ParticleTextMorph reducedMotion={reducedMotion} theme={theme} />
          </div>
        )

      /* 9. MY ASK TO YOU */
      case 8:
        return (
          <div className="relative flex h-full w-full flex-col items-center justify-center px-[6vw]">
            {[
              { label: 'Your community', pos: 'md:top-[16vh] md:left-[10vw]' },
              { label: 'Your school', pos: 'md:top-[16vh] md:right-[10vw]' },
              { label: 'A family business', pos: 'md:bottom-[17vh] md:left-[10vw]' },
              { label: 'A company you admire', pos: 'md:bottom-[17vh] md:right-[10vw]' },
            ].map((item) => (
              <motion.div
                key={item.label}
                variants={itemVariants}
                className={`glass-card hidden items-center gap-2.5 rounded-full px-6 py-3 md:absolute md:flex ${item.pos}`}
              >
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: 'var(--accent-primary)' }}
                />
                <span
                  className="text-[clamp(0.95rem,1.08vw,1.15rem)] font-medium tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.label}
                </span>
              </motion.div>
            ))}

            <div className="text-veil flex flex-col items-center rounded-3xl px-10 py-8">
              <motion.p variants={itemVariants} className="slide-eyebrow mb-4 text-center">
                My Ask To You
              </motion.p>

              <motion.h1
                variants={itemVariants}
                className="slide-h1-hero headline-legibility text-center"
              >
                Pick one problem. <span className="text-accent">Start.</span>
              </motion.h1>
            </div>

            <motion.div
              variants={itemVariants}
              className="mt-10 grid w-full max-w-[540px] grid-cols-2 gap-3 md:hidden"
            >
              {[
                'Your community',
                'Your school',
                'A family business',
                'A company you admire',
              ].map((label) => (
                <div
                  key={label}
                  className="glass-card flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-center"
                >
                  <Sparkles
                    className="h-3 w-3 shrink-0"
                    style={{ color: 'var(--accent-primary)' }}
                  />
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        )

      /* 10. CLOSING */
      case 9:
      default:
        return (
          <div className="flex h-full w-full flex-col items-center justify-center px-[7vw] text-center">
            <div className="text-veil flex max-w-[1160px] flex-col items-center rounded-3xl px-8 py-10">
              <motion.p variants={itemVariants} className="slide-eyebrow mb-6">
                GCI World · Class of 2026
              </motion.p>

              <motion.h1
                variants={itemVariants}
                className="slide-h1-hero headline-legibility"
              >
                One dataset.
                <br />
                A thousand possibilities.
                <br />
                <span className="text-accent">Go find yours.</span>
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="mt-9 text-[clamp(1.2rem,1.6vw,1.75rem)] font-normal tracking-tight"
                style={{ color: 'var(--text-secondary)' }}
              >
                Thank you, and congratulations.
              </motion.p>

              <motion.div
                variants={itemVariants}
                className="text-accent-secondary mt-6 flex items-center gap-3 font-mono text-xs font-medium tracking-[0.24em] uppercase"
              >
                <span
                  className="h-px w-8 opacity-60"
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                />
                <span>Rufaro Mugabe</span>
                <span
                  className="h-px w-8 opacity-60"
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                />
              </motion.div>
            </div>
          </div>
        )
    }
  }

  return (
    <main
      className="relative z-10 h-full w-full"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait" custom={direction}>
        <motion.section
          key={slideIndex}
          custom={direction}
          variants={containerVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="h-full w-full"
        >
          {renderSlide()}
        </motion.section>
      </AnimatePresence>
    </main>
  )
}
