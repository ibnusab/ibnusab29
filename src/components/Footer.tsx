import { PROFILE } from '../data/profile';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070B14] px-4 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-display text-sm font-semibold tracking-[0.14em] text-[#EAF5FF]">
            {PROFILE.brand}
          </p>
          <p className="mt-1 text-xs text-[#8E9BB2]">{PROFILE.footerTagline}</p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#8E9BB2]" aria-label="Footer navigation">
          <a href="#home" className="hover:text-[#EAF5FF]">
            Home
          </a>
          <a href="#about" className="hover:text-[#EAF5FF]">
            About
          </a>
          <a href="#skills" className="hover:text-[#EAF5FF]">
            Skills
          </a>
          <a href="#projects" className="hover:text-[#EAF5FF]">
            Projects
          </a>
          <a href="#contact" className="hover:text-[#EAF5FF]">
            Contact
          </a>
        </nav>

        <p className="text-xs text-[#8E9BB2]">{PROFILE.copyright}</p>
      </div>
    </footer>
  );
}
