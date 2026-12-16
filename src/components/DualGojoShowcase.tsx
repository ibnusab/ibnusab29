import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useViewport';

type DualBeat = 'blue' | 'red' | 'clash' | 'fusion';

const BEAT_ORDER: DualBeat[] = ['blue', 'red', 'clash', 'fusion'];

const BEAT_META: Record<
  DualBeat,
  { label: string; accent: string; glow: string }
> = {
  blue: {
    label: 'Lapse · Blue',
    accent: '#68BFFF',
    glow: 'radial-gradient(circle at 44% 52%, rgba(55, 139, 255, 0.42), transparent 64%)',
  },
  red: {
    label: 'Reversal · Red',
    accent: '#FF4D6D',
    glow: 'radial-gradient(circle at 56% 50%, rgba(239, 68, 68, 0.42), transparent 64%)',
  },
  clash: {
    label: 'Dual Resonance',
    accent: '#93C5FD',
    glow: 'radial-gradient(circle at 28% 52%, rgba(55, 139, 255, 0.34), transparent 52%), radial-gradient(circle at 72% 52%, rgba(239, 68, 68, 0.34), transparent 52%)',
  },
  fusion: {
    label: 'Hollow Purple · Fusion',
    accent: '#C084FC',
    glow: 'radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.52), rgba(55, 139, 255, 0.16) 45%, transparent 72%)',
  },
};

const SPARKS = [
  { id: 1, x: '18%', delay: 0, dur: 3.1, size: 3 },
  { id: 2, x: '29%', delay: 0.7, dur: 2.6, size: 4 },
  { id: 3, x: '42%', delay: 1.4, dur: 3.4, size: 2.5 },
  { id: 4, x: '54%', delay: 0.3, dur: 2.8, size: 3.5 },
  { id: 5, x: '66%', delay: 1.1, dur: 3.2, size: 3 },
  { id: 6, x: '77%', delay: 0.5, dur: 2.5, size: 4 },
  { id: 7, x: '84%', delay: 1.8, dur: 3.0, size: 2.5 },
  { id: 8, x: '36%', delay: 2.1, dur: 2.9, size: 3 },
];

export function DualGojoShowcase() {
  const reducedMotion = useReducedMotion();
  const [beat, setBeat] = useState<DualBeat>('fusion');
  const [autoPlay, setAutoPlay] = useState(true);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    if (reducedMotion || !autoPlay) return;
    const id = window.setInterval(() => {
      setBeat((prev) => {
        const nextIdx = (BEAT_ORDER.indexOf(prev) + 1) % BEAT_ORDER.length;
        return BEAT_ORDER[nextIdx];
      });
    }, 2700);
    return () => window.clearInterval(id);
  }, [autoPlay, reducedMotion]);

  const meta = BEAT_META[beat];

  // Keyframe transforms for flipped Blue Gojo (left -> inward) and Red Gojo (right -> inward)
  const blueAnim =
    beat === 'blue'
      ? { x: '-4%', scale: 1.05, opacity: 1, rotate: 0 }
      : beat === 'red'
        ? { x: '-26%', scale: 0.9, opacity: 0.14, rotate: -2 }
        : beat === 'clash'
          ? { x: '-18%', scale: 0.98, opacity: 0.95, rotate: -1 }
          : { x: '-13%', scale: 1.03, opacity: 0.9, rotate: 0 };

  const redAnim =
    beat === 'red'
      ? { x: '0%', scale: 1.06, opacity: 1, rotate: 0 }
      : beat === 'blue'
        ? { x: '26%', scale: 0.9, opacity: 0.14, rotate: 2 }
        : beat === 'clash'
          ? { x: '18%', scale: 0.98, opacity: 0.95, rotate: 1 }
          : { x: '13%', scale: 1.03, opacity: 0.9, rotate: 0 };

  const transitionSpec = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const };

  const sparkColor =
    beat === 'blue'
      ? '#68BFFF'
      : beat === 'red'
        ? '#FF4D6D'
        : beat === 'fusion'
          ? '#D8B4FE'
          : '#93C5FD';

  return (
    <div
      data-testid="about-dual-gojo"
      data-beat={beat}
      className="relative h-[280px] w-full overflow-hidden rounded-2xl border border-[#68BFFF]/20 bg-[#070B14] select-none sm:h-[380px]"
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -py * 8, ry: px * 10 });
      }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      {/* Dynamic Atmospheric Aura Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ background: meta.glow }}
      />

      {/* Rotating Infinity Energy Rings */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox="0 0 400 400"
          className="h-[115%] w-[115%] opacity-55"
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={
            reducedMotion ? undefined : { duration: 22, repeat: Infinity, ease: 'linear' }
          }
          aria-hidden="true"
        >
          <circle
            cx="200"
            cy="200"
            r="164"
            fill="none"
            stroke={beat === 'red' ? '#FF4D6D' : '#68BFFF'}
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeDasharray="10 8"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="58"
            fill="none"
            stroke={beat === 'fusion' ? '#C084FC' : '#378BFF'}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            transform="rotate(-24 200 200)"
          />
        </motion.svg>
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox="0 0 400 400"
          className="h-[105%] w-[105%] opacity-50"
          animate={reducedMotion ? undefined : { rotate: -360 }}
          transition={
            reducedMotion ? undefined : { duration: 16, repeat: Infinity, ease: 'linear' }
          }
          aria-hidden="true"
        >
          <ellipse
            cx="200"
            cy="200"
            rx="142"
            ry="52"
            fill="none"
            stroke={beat === 'blue' ? '#68BFFF' : '#FF4D6D'}
            strokeOpacity="0.4"
            strokeWidth="1.2"
            transform="rotate(28 200 200)"
          />
        </motion.svg>
      </div>

      {/* Interactive 3D Parallax Stage for Both Gojo Artworks */}
      <div
        className="relative h-full w-full transition-transform duration-200 ease-out"
        style={{
          perspective: '900px',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* GOJO BLUE (Lapse: Blue — mirrored horizontally so palm reaches inward toward center) */}
        <motion.div
          animate={blueAnim}
          transition={transitionSpec}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{
            mixBlendMode: 'screen',
            maskImage:
              'radial-gradient(ellipse 84% 84% at 48% 42%, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 92%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 84% at 48% 42%, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 92%)',
          }}
        >
          <img
            src="/assets/aistudio/image_37c0d05f.png"
            alt="Gojo Satoru invoking Cursed Technique Lapse Blue"
            className="h-full w-full -scale-x-100 object-cover object-[50%_18%]"
            draggable={false}
          />
        </motion.div>

        {/* GOJO RED (Reversal: Red — vertical image mask removes bottom scrub line cleanly) */}
        <motion.div
          animate={redAnim}
          transition={transitionSpec}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{
            mixBlendMode: 'screen',
            maskImage:
              'radial-gradient(ellipse 84% 78% at 50% 38%, rgba(0,0,0,1) 44%, rgba(0,0,0,0) 90%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 78% at 50% 38%, rgba(0,0,0,1) 44%, rgba(0,0,0,0) 90%)',
          }}
        >
          <img
            src="/assets/aistudio/image_c4498b83.png"
            alt="Gojo Satoru invoking Cursed Technique Reversal Red"
            className="h-full w-full object-cover object-top"
            style={{
              maskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 63%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 63%)',
            }}
            draggable={false}
          />
        </motion.div>

        {/* Center Convergence / Hollow Purple Core Flare during Clash & Fusion */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: beat === 'fusion' ? 0.92 : beat === 'clash' ? 0.5 : 0,
            scale: beat === 'fusion' ? 1.15 : 0.72,
          }}
          transition={transitionSpec}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ mixBlendMode: 'screen' }}
        >
          <div className="h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(243,232,255,0.95)_0%,rgba(168,85,247,0.72)_32%,rgba(55,139,255,0.22)_62%,transparent_76%)] sm:h-48 sm:w-48" />
        </motion.div>
      </div>

      {/* Floating Cursed Energy Sparks */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {SPARKS.map((spark) => (
            <motion.span
              key={spark.id}
              className="absolute bottom-4 rounded-full"
              style={{
                left: spark.x,
                width: spark.size,
                height: spark.size,
                backgroundColor: sparkColor,
                boxShadow: `0 0 10px ${sparkColor}`,
              }}
              animate={{
                y: [0, -220],
                opacity: [0, 0.85, 0],
                scale: [0.6, 1.15, 0.4],
              }}
              transition={{
                duration: spark.dur,
                delay: spark.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Bottom Edge Gradient for Legible Controls */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#070B14] via-[#070B14]/70 to-transparent"
      />

      {/* Top-Left Technique Label */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2">
        <span
          className="rounded-md border border-white/10 bg-[#070B14]/75 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.16em] uppercase sm:text-[11px]"
          style={{ color: meta.accent }}
        >
          {meta.label}
        </span>
      </div>

      {/* Bottom Interactive Controls + Profile Caption */}
      <div className="absolute right-3 bottom-3 left-3 z-10 flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-medium text-[#8E9BB2]">
          {PROFILE.name}
          <span className="hidden sm:inline"> · {PROFILE.location}</span>
        </span>

        <div
          className="flex shrink-0 items-center gap-0.5 rounded-lg border border-white/10 bg-[#070B14]/90 p-1 sm:gap-1"
          role="group"
          aria-label="Gojo dual technique animation mode"
        >
          {(['blue', 'red', 'fusion'] as const).map((mode) => {
            const active = beat === mode && !autoPlay;
            const highlight = beat === mode;
            const activeClass =
              mode === 'blue'
                ? 'bg-[#378BFF]/30 text-[#EAF5FF]'
                : mode === 'red'
                  ? 'bg-[#EF4444]/30 text-[#FFE4E6]'
                  : 'bg-[#A855F7]/30 text-[#F3E8FF]';
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setBeat(mode);
                  setAutoPlay(false);
                }}
                aria-pressed={active}
                className={`rounded-md px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors sm:px-2 ${
                  highlight ? activeClass : 'text-[#8E9BB2] hover:text-[#EAF5FF]'
                }`}
              >
                {mode === 'blue' ? 'Blue' : mode === 'red' ? 'Red' : 'Fusion'}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setAutoPlay((prev) => !prev)}
            aria-pressed={autoPlay}
            className={`rounded-md px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors sm:px-2 ${
              autoPlay
                ? 'bg-[#A855F7]/30 text-[#F3E8FF]'
                : 'text-[#8E9BB2] hover:text-[#EAF5FF]'
            }`}
          >
            Auto
          </button>
        </div>
      </div>
    </div>
  );
}
