import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useViewport';

interface LoadingScreenProps {
  onComplete?: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    return true;
  });

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    const duration = reducedMotion ? 80 : 620;
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [visible, reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070B14]"
          aria-label="Loading portfolio"
          role="status"
        >
          <div className="relative flex flex-col items-center gap-5">
            <svg viewBox="0 0 120 120" className="h-20 w-20" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#378BFF"
                strokeOpacity="0.25"
                strokeWidth="1.5"
              />
              <circle
                cx="60"
                cy="60"
                r="34"
                fill="none"
                stroke="#68BFFF"
                strokeWidth="1.5"
                strokeDasharray="64 150"
              />
              <circle cx="60" cy="60" r="8" fill="#EAF5FF" />
            </svg>
            <div className="text-center">
              <p className="font-display text-lg font-semibold tracking-[0.22em] text-[#EAF5FF]">
                {PROFILE.brand}
              </p>
              <p className="mt-1 text-xs tracking-wider text-[#8E9BB2]">
                {PROFILE.kicker}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
