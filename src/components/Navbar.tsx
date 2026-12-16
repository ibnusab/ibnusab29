import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { computeScrollProgress } from '../utils/portfolioLogic';
import { useReducedMotion } from '../hooks/useViewport';

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  onContactClick: () => void;
  soundPlaying: boolean;
  onToggleSound: () => void;
}

export function Navbar({
  onContactClick,
  soundPlaying,
  onToggleSound,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      setProgress(
        computeScrollProgress(
          y,
          document.documentElement.scrollHeight,
          window.innerHeight,
        ),
      );
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-200 ${
          scrolled ? 'px-3 pt-2 sm:px-6 sm:pt-3' : 'px-3 pt-3 sm:px-6 sm:pt-5'
        }`}
      >
        {/* Top scroll progress indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-[#378BFF] via-[#68BFFF] to-[#EAF5FF] transition-transform duration-100"
          style={{ transform: `scaleX(${progress})` }}
        />

        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-xl border transition-all duration-200 sm:gap-8 ${
            scrolled
              ? 'border-[#68BFFF]/20 bg-[#070B14]/92 px-3.5 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.45)] sm:px-6 sm:py-2.5'
              : 'border-white/10 bg-[#0D1422]/82 px-3.5 py-2 sm:px-6 sm:py-3'
          }`}
        >
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#home');
            }}
            className="font-display text-xs font-semibold tracking-[0.16em] text-[#EAF5FF] whitespace-nowrap shrink-0 sm:text-base"
          >
            {PROFILE.brand}
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.href);
                }}
                className="group relative py-1 text-sm font-medium text-[#8E9BB2] transition-colors duration-150 hover:text-[#EAF5FF] whitespace-nowrap shrink-0"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-[1.5px] origin-left scale-x-0 bg-[#68BFFF] transition-transform duration-200 group-hover:scale-x-100"
                />
              </a>
            ))}
          </nav>

          {/* Zone 3: Sound Toggle + Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundPlaying}
              aria-label={soundPlaying ? 'Mute background sound' : 'Play background sound'}
              title={soundPlaying ? 'Mute background sound' : 'Play background sound'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors duration-150 sm:h-9 sm:w-9 ${
                soundPlaying
                  ? 'border-[#68BFFF]/45 bg-[#378BFF]/18 text-[#68BFFF]'
                  : 'border-white/10 bg-[#0D1422] text-[#8E9BB2] hover:border-[#68BFFF]/40 hover:text-[#EAF5FF]'
              }`}
            >
              {soundPlaying ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onContactClick}
              className="hidden rounded-lg border border-[#68BFFF]/40 bg-[#378BFF]/18 px-4 py-2 text-xs font-semibold tracking-wide text-[#EAF5FF] transition-colors duration-150 hover:border-[#68BFFF] hover:bg-[#378BFF]/30 whitespace-nowrap shrink-0 md:inline-flex"
            >
              Contact Me
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0D1422] text-[#EAF5FF] transition-colors hover:border-[#68BFFF]/40 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Right Slide-In Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation drawer">
            {/* Dark Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#070B14]/75"
              aria-hidden="true"
            />

            {/* Right Sidebar Panel */}
            <motion.aside
              initial={reducedMotion ? { opacity: 0 } : { x: '100%' }}
              animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: reducedMotion ? 0.01 : 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 right-0 bottom-0 flex w-[min(80vw,310px)] flex-col justify-between border-l border-[#68BFFF]/20 bg-[#070B14] p-5 shadow-[-16px_0_48px_rgba(0,0,0,0.65)]"
            >
              <div className="overflow-y-auto">
                {/* Sidebar Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-display text-xs font-semibold tracking-[0.16em] text-[#EAF5FF]">
                    {PROFILE.brand}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0D1422] text-[#EAF5FF] transition-colors hover:border-[#68BFFF]/45 hover:text-[#68BFFF]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Sidebar Links */}
                <nav className="mt-6 flex flex-col gap-1.5" aria-label="Mobile navigation">
                  {NAV_ITEMS.map((item, idx) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(item.href);
                      }}
                      className="group flex min-h-[46px] items-center justify-between rounded-lg px-3.5 text-base font-medium text-[#EAF5FF] transition-colors hover:bg-[#0D1422] hover:text-[#68BFFF]"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-[#8E9BB2] transition-colors group-hover:text-[#68BFFF] tabular-nums">
                        0{idx + 1}
                      </span>
                    </a>
                  ))}
                </nav>
              </div>

              {/* Sidebar Footer */}
              <div className="border-t border-white/10 pt-4">
                <p className="text-center text-xs text-[#8E9BB2]">
                  {PROFILE.kicker}
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
