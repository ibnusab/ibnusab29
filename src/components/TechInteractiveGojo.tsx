import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';
import { useInViewport, useReducedMotion } from '../hooks/useViewport';
import { SceneErrorBoundary } from './3d/SceneErrorBoundary';

const SkillGojoOrbitCanvas = lazy(() =>
  import('./3d/SkillGojoOrbitCanvas').then((mod) => ({
    default: mod.SkillGojoOrbitCanvas,
  })),
);

const TECH_VIDEO_SRC =
  '/assets/aistudio/WhatsApp_Video_2026-12-16_at_18.19.34_4c2589bf.mp4';

// Stop right before the final mobile screen-capture frame (~16s+) so transitions stay spotless
const VIDEO_END_CUTOFF_SEC = 15.2;

export function TechInteractiveGojo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasPlayedOnceRef = useRef(false);
  const inViewport = useInViewport(containerRef, '120px');
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<'video' | '3d'>(() =>
    reducedMotion ? '3d' : 'video',
  );

  // Auto-start video cleanly when user scrolls to the Tech showcase
  useEffect(() => {
    if (reducedMotion || mode !== 'video' || !inViewport) return;
    const video = videoRef.current;
    if (!video) return;

    if (!hasPlayedOnceRef.current) {
      hasPlayedOnceRef.current = true;
      video.currentTime = 0;
    }
    void video.play().catch(() => {
      // Fallback gracefully to interactive 3D if playback is prevented
      setMode('3d');
    });
  }, [inViewport, mode, reducedMotion]);

  return (
    <div
      ref={containerRef}
      data-testid="tech-gojo-stage"
      data-mode={mode}
      className="mt-8 sm:mt-10"
    >
      <div className="relative h-[235px] w-full overflow-hidden rounded-2xl border border-[#68BFFF]/20 bg-[#070B14] shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:h-[340px] lg:h-[420px]">
        {/* Layer 1: Interactive 3D Gojo Orbit (pre-mounted while visible for seamless zero-flash crossfade) */}
        <div
          className={`absolute inset-0 will-change-[opacity] transition-opacity duration-700 ease-out ${
            mode === '3d'
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
        >
          {inViewport && (
            <SceneErrorBoundary
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[#070B14] text-xs text-[#8E9BB2]">
                  Interactive 3D view unavailable.
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center bg-[#070B14] text-xs text-[#8E9BB2]">
                    Loading 3D Interactive View...
                  </div>
                }
              >
                <SkillGojoOrbitCanvas active={inViewport && mode === '3d'} />
              </Suspense>
            </SceneErrorBoundary>
          )}
        </div>

        {/* Layer 2: Entrance Pose Video (crops top recorder pill cleanly and transitions smoothly at end) */}
        <div
          className={`absolute inset-0 will-change-[opacity] transition-opacity duration-700 ease-out ${
            mode === 'video'
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
        >
          <video
            ref={videoRef}
            src={TECH_VIDEO_SRC}
            muted
            playsInline
            preload="auto"
            aria-label="Gojo Satoru animated pose transitioning to interactive 3D"
            onTimeUpdate={(e) => {
              if (e.currentTarget.currentTime >= VIDEO_END_CUTOFF_SEC) {
                e.currentTarget.pause();
                setMode('3d');
              }
            }}
            onEnded={() => setMode('3d')}
            className="h-full w-full scale-[1.1] object-cover object-[50%_58%]"
          />
        </div>

        {/* Subtle dark edge vignette merging stage seamlessly into #070B14 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_38px_14px_#070B14] sm:shadow-[inset_0_0_52px_20px_#070B14]"
        />

        {/* Minimal Bottom Interaction Hint (only in 3D mode, plain text without pill badge) */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-20 sm:bottom-3.5 sm:left-4">
          <span
            className={`text-[11px] font-medium tracking-wide text-[#8E9BB2] transition-opacity duration-500 ${
              mode === '3d' ? 'opacity-90' : 'opacity-0'
            }`}
          >
            Drag or move cursor to rotate 3D
          </span>
        </div>

        {/* Switch to interactive 3D shortcut (only visible while entrance video plays) */}
        {mode === 'video' && (
          <div className="absolute right-2.5 bottom-2.5 z-20 sm:right-3 sm:bottom-3">
            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setMode('3d');
              }}
              aria-label="Switch to interactive 3D rotation"
              title="Switch to 3D"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#070B14]/85 text-[#EAF5FF] transition-colors hover:border-[#68BFFF]/60 hover:text-[#68BFFF] sm:h-10 sm:w-10"
            >
              <Box className="h-4 w-4 text-[#68BFFF]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
