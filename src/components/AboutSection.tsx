import { motion } from 'framer-motion';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useViewport';
import { DualGojoShowcase } from './DualGojoShowcase';

export function AboutSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="scroll-mt-16 sm:scroll-mt-20 relative border-t border-white/5 bg-[#0D1422]/45 px-4 py-14 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Biography Column */}
          <motion.div
            initial={reducedMotion ? undefined : { y: 12 }}
            whileInView={reducedMotion ? undefined : { y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-medium tracking-[0.18em] text-[#68BFFF] uppercase">
              About Me
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight font-bold tracking-tight text-[#EAF5FF] sm:text-4xl">
              {PROFILE.aboutTitle}
            </h2>
            <p className="mt-5 text-base leading-relaxed font-medium text-[#EAF5FF]/90 sm:text-lg">
              {PROFILE.aboutLead}
            </p>

            <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#8E9BB2] sm:text-base">
              {PROFILE.aboutParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

          {/* Animated Dual Gojo (Blue + Red -> Hollow Purple) Column */}
          <motion.div
            initial={reducedMotion ? undefined : { y: 12 }}
            whileInView={reducedMotion ? undefined : { y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-5"
          >
            <DualGojoShowcase />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
