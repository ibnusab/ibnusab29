import { useCallback, useEffect, useRef, useState } from 'react';

export const DEFAULT_VIDEO_LOOP_PAUSE_MS = 2200;

export function useDelayedVideoLoop(pauseMs: number = DEFAULT_VIDEO_LOOP_PAUSE_MS) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const [isResting, setIsResting] = useState(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const handleEnded = useCallback(() => {
    clearTimer();
    setIsResting(true);

    timerRef.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video) {
        setIsResting(false);
        return;
      }
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsResting(false);
          })
          .catch(() => {
            setIsResting(false);
          });
      } else {
        setIsResting(false);
      }
    }, pauseMs);
  }, [clearTimer, pauseMs]);

  return {
    videoRef,
    isResting,
    handleEnded,
  };
}
