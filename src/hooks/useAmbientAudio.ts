import { useCallback, useEffect, useRef, useState } from 'react';

export const AMBIENT_AUDIO_SRC =
  '/assets/aistudio/ssstik.io_1797418692911_c25f9cc8.mp3';

export function useAmbientAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const attemptPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current) return false;

    try {
      audio.volume = 0.5;
      if (audio.paused) {
        await audio.play();
      }
      setIsPlaying(!audio.paused);
      return !audio.paused;
    } catch {
      setIsPlaying(false);
      return false;
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    void attemptPlay();

    const unlockEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'touchstart',
      'click',
    ];

    const handleFirstGesture = () => {
      if (userPausedRef.current) return;
      void attemptPlay().then((started) => {
        if (started) {
          unlockEvents.forEach((evt) =>
            window.removeEventListener(evt, handleFirstGesture),
          );
        }
      });
    };

    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, handleFirstGesture, { passive: true }),
    );

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      unlockEvents.forEach((evt) =>
        window.removeEventListener(evt, handleFirstGesture),
      );
    };
  }, [attemptPlay]);

  const toggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      void attemptPlay();
    }
  }, [attemptPlay]);

  return {
    audioRef,
    isPlaying,
    toggleAudio,
  };
}
