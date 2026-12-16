import { Suspense, lazy, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useViewport';
import type { HollowPurplePhaseId } from './3d/hollowPurpleTimeline';

const GojoScene = lazy(() =>
  import('./3d/GojoScene').then((mod) => ({ default: mod.GojoScene })),
);

export function HeroSection() {
  const [eyesRevealed, setEyesRevealed] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [phase, setPhase] = useState<{ id: HollowPurplePhaseId; label: string }>({
    id: 'invocation',
    label: 'Invocation',
  });
  const reducedMotion = useReducedMotion();

  const handleExploreWork = () => {
    const el = document.querySelector('#projects');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const fadeProps = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section
      id="home"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#070B14] px-4 pt-[72px] pb-6 sm:px-8 sm:pt-24 lg:px-12"
    >
      {/* Atmospheric radial light gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_42%,rgba(55,139,255,0.16),transparent_58%)]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-10">
        {/* LEFT SIDE (Desktop) / SECOND (Mobile): Typographic Hierarchy & CTAs */}
        <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
          <motion.p
            {...fadeProps(0.04)}
            className="font-mono text-xs font-medium tracking-[0.12em] text-[#68BFFF] sm:text-sm"
          >
            {PROFILE.kicker}
          </motion.p>

          <motion.h1
            {...fadeProps(0.1)}
            className="mt-2 font-display text-[clamp(1.85rem,4.5vw,4.1rem)] leading-[1.08] font-bold tracking-[-0.015em] text-[#EAF5FF] sm:mt-3"
          >
            {PROFILE.headlinePrefix}{' '}
            <span className="infinity-gradient-text inline">
              {PROFILE.name}.
            </span>
          </motion.h1>

          <motion.p
            {...fadeProps(0.14)}
            className="mt-2 font-display text-sm font-medium text-[#EAF5FF]/90 sm:mt-2.5 sm:text-xl"
          >
            {PROFILE.subtitle}
          </motion.p>

          <motion.p
            {...fadeProps(0.18)}
            className="mt-2.5 max-w-xl text-xs leading-relaxed text-[#8E9BB2] sm:mt-3 sm:text-base"
          >
            {PROFILE.heroIntro}
          </motion.p>

          {/* Clean static availability text without decorative pulsing dots */}
          <motion.p
            {...fadeProps(0.22)}
            className="mt-3 flex items-center gap-2 text-[11px] font-medium tracking-wide text-[#8E9BB2] sm:mt-4 sm:gap-2.5 sm:text-xs"
          >
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 shrink-0 rotate-45 border border-[#68BFFF] bg-[#68BFFF]/40 sm:h-2 sm:w-2"
            />
            <span>{PROFILE.availability}</span>
          </motion.p>

          {/* Primary CTA: Clean single button balanced across mobile and desktop */}
          <motion.div
            {...fadeProps(0.26)}
            className="mt-5 flex w-full items-center sm:mt-8 sm:w-auto"
          >
            <button
              type="button"
              onClick={handleExploreWork}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#378BFF] px-6 py-2.5 text-xs font-semibold text-[#EAF5FF] shadow-[0_8px_28px_rgba(55,139,255,0.28)] transition-all duration-150 hover:bg-[#68BFFF] hover:text-[#070B14] whitespace-nowrap sm:w-auto sm:px-7 sm:py-3 sm:text-sm"
            >
              <span>Explore My Work</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </motion.div>
        </div>

        {/* RIGHT SIDE (Desktop) / FIRST (Mobile): Seamless 3D Gojo Hollow Purple Experience */}
        <motion.div
          {...fadeProps(0.16)}
          className="order-1 relative flex flex-col items-center lg:order-2 lg:col-span-6"
        >
          <div
            data-phase={phase.id}
            className="relative h-[270px] w-full overflow-hidden rounded-2xl bg-[#070B14] sm:h-[380px] lg:h-[560px]"
          >
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[#070B14] text-xs tracking-wider text-[#8E9BB2]">
                  Initializing 3D Scene...
                </div>
              }
            >
              <GojoScene
                eyesRevealed={eyesRevealed}
                replayNonce={replayNonce}
                onPhaseChange={setPhase}
              />
            </Suspense>

            {/* Subtle edge vignette melting canvas seamlessly into #070B14 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 shadow-[inset_0_0_40px_18px_#070B14] sm:shadow-[inset_0_0_54px_24px_#070B14]"
            />

            {/* Compact Bottom Dock: Technique Phase Label + Replay + Blindfold/Six Eyes Toggle */}
            <div className="absolute right-2.5 bottom-2.5 left-2.5 z-20 flex items-center justify-between gap-2 sm:right-3 sm:bottom-3 sm:left-3">
              <span className="hidden font-mono text-[11px] tracking-[0.18em] text-[#C084FC]/90 uppercase sm:inline-block">
                {phase.label}
              </span>

              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReplayNonce((n) => n + 1)}
                  aria-label="Replay Hollow Purple animation"
                  title="Replay Hollow Purple animation"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#070B14]/90 text-[#EAF5FF] transition-colors hover:border-[#C084FC]/60 hover:text-[#C084FC] shrink-0 sm:h-10 sm:w-10"
                >
                  <RotateCcw className="h-4 w-4 text-[#C084FC]" />
                </button>

                <button
                  type="button"
                  onClick={() => setEyesRevealed((prev) => !prev)}
                  aria-pressed={eyesRevealed}
                  aria-label={eyesRevealed ? 'Wear Blindfold' : 'Reveal Six Eyes'}
                  title={eyesRevealed ? 'Wear Blindfold' : 'Reveal Six Eyes'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#68BFFF]/30 bg-[#070B14]/90 text-[#EAF5FF] transition-colors hover:border-[#68BFFF] hover:text-[#68BFFF] shrink-0 sm:h-10 sm:w-10"
                >
                  {eyesRevealed ? (
                    <EyeOff className="h-4 w-4 text-[#68BFFF]" />
                  ) : (
                    <Eye className="h-4 w-4 text-[#68BFFF]" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="relative z-10 mx-auto mt-6 flex w-full max-w-6xl justify-center">
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            document.querySelector('#about')?.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth',
            });
          }}
          className="inline-flex min-h-[40px] items-center gap-2 px-3 py-1 text-[11px] font-medium tracking-[0.22em] text-[#8E9BB2] uppercase transition-colors hover:text-[#68BFFF]"
        >
          <span>Scroll to Explore</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#68BFFF]" />
        </a>
      </div>
    </section>
  );
}
