import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useReducedMotion } from '../hooks/useViewport';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() =>
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
      }
      aria-label="Scroll to top"
      className="fixed right-5 bottom-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#68BFFF]/35 bg-[#0D1422]/92 text-[#EAF5FF] shadow-lg transition-colors hover:border-[#68BFFF] hover:bg-[#378BFF]/25"
    >
      <ArrowUp className="h-4 w-4 text-[#68BFFF]" />
    </button>
  );
}
