import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { PROFILE, type SocialLink } from '../data/profile';
import { validateContactForm, type ContactFormInput } from '../utils/portfolioLogic';
import { useReducedMotion } from '../hooks/useViewport';
import { SceneErrorBoundary } from './3d/SceneErrorBoundary';

const DomainSphereScene = lazy(() =>
  import('./3d/DomainSphereScene').then((mod) => ({ default: mod.DomainSphereScene })),
);

const GOJO_CONTACT_CUTOUT_SRC =
  '/assets/aistudio/6145c8ba89f7fdfe1e9ba80f2b61052a.jpg_Cutout_53b82ed5.png';

function SocialIcon({ id }: { id: SocialLink['id'] }) {
  const cls = 'h-5 w-5 text-[#68BFFF]';
  switch (id) {
    case 'email':
      return <Mail className={cls} />;
    case 'github':
      return <Github className={cls} />;
    case 'instagram':
      return <Instagram className={cls} />;
    case 'linkedin':
      return <Linkedin className={cls} />;
  }
}

export function ContactModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setErrors({});
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B14]/88 p-4 sm:p-6"
          onClick={resetAndClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
        >
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 14, scale: 0.98 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl border border-[#68BFFF]/25 bg-[#0D1422] p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close contact dialog"
              className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#070B14] text-[#EAF5FF] transition-colors hover:border-[#68BFFF] hover:text-[#68BFFF]"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-medium tracking-[0.18em] text-[#68BFFF] uppercase">
              Direct Inquiry
            </p>
            <h3
              id="contact-modal-title"
              className="mt-2 font-display text-2xl font-bold text-[#EAF5FF]"
            >
              Send a Message
            </h3>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#68BFFF]/30 bg-[#070B14] p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#378BFF]/20 text-[#68BFFF]">
                    <Check className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-base font-semibold text-[#EAF5FF]">
                      Message Prepared
                    </p>
                    <p className="text-xs text-[#8E9BB2]">
                      Thank you, {form.name}. You can also reach {PROFILE.email} directly.
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#378BFF] px-4 py-2 text-xs font-semibold text-[#EAF5FF] hover:bg-[#68BFFF] hover:text-[#070B14]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Open Email Client</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({ name: '', email: '', subject: '', message: '' });
                    }}
                    className="inline-flex min-h-[42px] items-center rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#EAF5FF] hover:border-[#68BFFF]/50"
                  >
                    Send Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#EAF5FF]">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ibnu Sabrian"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-[#EAF5FF] placeholder:text-[#8E9BB2]/50 focus:border-[#68BFFF] focus:outline-none"
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#EAF5FF]">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-[#EAF5FF] placeholder:text-[#8E9BB2]/50 focus:border-[#68BFFF] focus:outline-none"
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-[#EAF5FF]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Web Development Collaboration"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-[#EAF5FF] placeholder:text-[#8E9BB2]/50 focus:border-[#68BFFF] focus:outline-none"
                  />
                  {errors.subject && <p className="mt-1 text-xs text-rose-400">{errors.subject}</p>}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#EAF5FF]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell me about your project or idea..."
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-[#EAF5FF] placeholder:text-[#8E9BB2]/50 focus:border-[#68BFFF] focus:outline-none"
                  />
                  {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#378BFF] px-5 py-3 text-sm font-semibold text-[#EAF5FF] transition-colors hover:bg-[#68BFFF] hover:text-[#070B14]"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ContactSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="contact"
      className="scroll-mt-16 sm:scroll-mt-20 relative overflow-hidden border-t border-white/5 bg-[#070B14] px-4 pt-16 pb-0 sm:px-8 sm:pt-28 sm:pb-0 lg:px-12"
    >
      {/* 3D Glowing Infinity Sphere Backdrop */}
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <DomainSphereScene />
        </Suspense>
      </SceneErrorBoundary>

      {/* Subtle readability scrim over 3D backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(7,11,20,0.42)_0%,rgba(7,11,20,0.88)_75%)]"
      />

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        <motion.div
          initial={reducedMotion ? undefined : { y: 12 }}
          whileInView={reducedMotion ? undefined : { y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-xs font-medium tracking-[0.2em] text-[#68BFFF] uppercase">
            Unlimited Void · Contact
          </p>

          <h2 className="mx-auto mt-3 max-w-3xl font-display text-2xl leading-[1.12] font-bold tracking-tight text-[#EAF5FF] sm:mt-4 sm:text-5xl">
            {PROFILE.contactHeadline}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-[#8E9BB2] sm:mt-5 sm:text-base">
            {PROFILE.contactSubcopy}
          </p>
        </motion.div>

        {/* Compact Interactive Contact Link List */}
        <div className="mx-auto mt-8 max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0D1422]/85 text-left divide-y divide-white/[0.07] sm:mt-10">
          {PROFILE.socials.map((item) => (
            <a
              key={item.id}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className="group flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-[#378BFF]/[0.08] sm:px-5 sm:py-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#68BFFF]/20 bg-[#070B14] transition-transform duration-150 group-hover:scale-105 group-hover:border-[#68BFFF]/45 sm:h-9 sm:w-9">
                  <SocialIcon id={item.id} />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-[#EAF5FF] transition-colors group-hover:text-[#68BFFF]">
                    {item.label}
                  </p>
                  <p className="truncate text-[11px] text-[#8E9BB2] sm:text-xs">
                    {item.handle}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8E9BB2] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#68BFFF]" />
            </a>
          ))}
        </div>

        {/* Full-HD Transparent Gojo Satoru Cutout anchored cleanly at bottom of Contact */}
        <motion.div
          data-testid="contact-gojo-cutout"
          initial={reducedMotion ? undefined : { opacity: 0, y: 18 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-8 flex w-full max-w-[210px] justify-center sm:mt-10 sm:max-w-[248px] lg:max-w-[272px]"
        >
          {/* Subtle Infinity glow behind cutout */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[82%] rounded-full bg-[radial-gradient(ellipse_at_bottom,rgba(55,139,255,0.28)_0%,rgba(192,132,252,0.12)_48%,transparent_76%)] blur-xl"
          />

          <motion.img
            src={GOJO_CONTACT_CUTOUT_SRC}
            alt="Gojo Satoru signature Limitless stance"
            loading="lazy"
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [0, -5, 0],
                  }
            }
            transition={
              reducedMotion
                ? undefined
                : {
                    duration: 4.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
            className="relative z-10 block h-auto w-full select-none object-contain drop-shadow-[0_0_24px_rgba(104,191,255,0.22)]"
          />

          {/* Seamless bottom fade merging cutout lower edge cleanly into the #070B14 footer border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-24px] bottom-0 z-20 h-14 bg-gradient-to-t from-[#070B14] via-[#070B14]/75 to-transparent sm:h-16"
          />
        </motion.div>
      </div>
    </section>
  );
}
