import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { useReducedMotion } from '../hooks/useViewport';
import { useDelayedVideoLoop } from '../hooks/useDelayedVideoLoop';
import { ProjectBlueprint } from './ProjectBlueprint';

const PROJECT_SHOWCASE_VIDEO_SRC =
  '/assets/aistudio/ssstik.io_1797420780325__1__47c12315.mp4';

function ProjectListRow({
  project,
  index,
  onSelect,
}: {
  project: ProjectItem;
  index: number;
  onSelect: (project: ProjectItem) => void;
}) {
  return (
    <article className="group relative flex items-center justify-between gap-3 px-3.5 py-3 transition-colors duration-150 hover:bg-white/[0.03] sm:gap-5 sm:px-5 sm:py-4">
      <span
        aria-hidden="true"
        className="absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-full bg-[#68BFFF] opacity-0 transition-opacity duration-200 group-hover:opacity-80"
      />

      {/* Primary Interactive Row Trigger (Blueprint Thumbnail + Title + Summary) */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left sm:gap-4"
      >
        <div className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-lg border border-[#68BFFF]/25 bg-[#060D1A] transition-transform duration-200 group-hover:scale-[1.03] sm:h-14 sm:w-[88px]">
          <ProjectBlueprint
            variant={project.blueprint}
            title={project.name}
            previewImage={project.previewImage}
            previewLayout={project.previewLayout}
            mode="thumb"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-mono text-[10px] text-[#8E9BB2] tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="truncate font-display text-sm font-semibold tracking-tight text-[#EAF5FF] transition-colors group-hover:text-[#68BFFF] sm:text-base">
              {project.name}
            </h3>
            <span className="font-mono text-[10px] font-medium text-[#68BFFF] tabular-nums sm:text-[11px]">
              {project.category} · {project.year}
            </span>
          </div>

          <p className="mt-0.5 line-clamp-1 text-xs text-[#8E9BB2]">
            {project.summary}
          </p>

          <p className="mt-1 hidden truncate font-mono text-[11px] text-[#EAF5FF]/55 sm:block">
            {project.techStack.join(' · ')}
          </p>
        </div>
      </button>

      {/* External Link Icon (only when project has a live link) */}
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.liveLabel ?? 'Open link'} for ${project.name}`}
          title={project.liveLabel ?? 'Open Link'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#070B14]/80 text-[#68BFFF] transition-colors hover:border-[#68BFFF] hover:bg-[#378BFF]/20"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      )}
    </article>
  );
}

function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ProjectItem | null;
  onClose: () => void;
}) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B14]/85 p-4 sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 12 }}
            animate={reducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#68BFFF]/25 bg-[#0D1422] shadow-2xl"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#070B14]/90 text-[#EAF5FF] transition-colors hover:border-[#68BFFF] hover:text-[#68BFFF]"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Blueprint & Design View Header */}
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#060D1A]">
              <ProjectBlueprint
                variant={project.blueprint}
                title={project.name}
                previewImage={project.previewImage}
                secondaryPreviewImage={project.secondaryPreviewImage}
                previewLayout={project.previewLayout}
                mode="detail"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-medium text-[#68BFFF]">
                <span>{project.category}</span>
                <span aria-hidden="true" className="text-[#8E9BB2]">
                  ·
                </span>
                <span className="font-mono text-[#8E9BB2] tabular-nums">{project.year}</span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-2 font-display text-2xl font-bold text-[#EAF5FF] sm:text-3xl"
              >
                {project.name}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-[#8E9BB2] sm:text-base">
                {project.fullDescription}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <h4 className="text-xs font-semibold tracking-wider text-[#EAF5FF] uppercase">
                  Key Features
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-[#8E9BB2]">
                  {project.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#68BFFF]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <h4 className="text-xs font-semibold tracking-wider text-[#EAF5FF] uppercase">
                  Technology Stack
                </h4>
                <p className="mt-2 text-sm font-medium text-[#68BFFF]">
                  {project.techStack.join('  ·  ')}
                </p>
              </div>

              {project.liveUrl && (
                <div className="mt-7 border-t border-white/10 pt-5">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#378BFF] px-5 py-2.5 text-sm font-semibold text-[#EAF5FF] transition-colors hover:bg-[#68BFFF] hover:text-[#070B14] sm:w-auto"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{project.liveLabel ?? 'Open Project Link'}</span>
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProjectsShowcaseVideo() {
  const reducedMotion = useReducedMotion();
  const { videoRef, isResting, handleEnded } = useDelayedVideoLoop(2200);

  return (
    <motion.div
      data-testid="projects-video-showcase"
      data-resting={isResting ? 'true' : 'false'}
      initial={reducedMotion ? undefined : { opacity: 0, y: 14 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mt-8 overflow-hidden rounded-2xl border border-[#68BFFF]/20 bg-[#0D1422]/85 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:mt-10 sm:p-8"
    >
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8">
        <div className="flex flex-col items-start md:col-span-7">
          <p className="text-xs font-medium tracking-[0.18em] text-[#68BFFF] uppercase">
            Limitless Craft
          </p>
          <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#EAF5FF] sm:text-3xl">
            Learning, Building, Improving
          </h3>
          <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#8E9BB2] sm:text-sm">
            As an Information Systems student and beginner programmer, every project is a step toward writing cleaner code, designing clearer layouts, and solving real everyday problems.
          </p>
        </div>

        <div className="flex justify-center md:col-span-5 md:justify-end">
          <div className="relative aspect-square w-full max-w-[290px] overflow-hidden rounded-2xl border border-[#68BFFF]/25 bg-[#070B14] shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:max-w-[330px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(55,139,255,0.22)_0%,rgba(192,132,252,0.1)_42%,rgba(7,11,20,0.95)_80%)]"
            />
            <video
              ref={videoRef}
              src={PROJECT_SHOWCASE_VIDEO_SRC}
              autoPlay
              muted
              playsInline
              preload="auto"
              onEnded={handleEnded}
              aria-label="Gojo Satoru Limitless and Hollow Purple anime showcase"
              className={`relative z-10 h-full w-full object-cover object-center will-change-[opacity] transition-opacity duration-700 ease-in-out ${
                isResting ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_36px_14px_#070B14]"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  return (
    <section
      id="projects"
      className="scroll-mt-16 sm:scroll-mt-20 relative border-t border-white/5 bg-[#0D1422]/35 px-4 py-12 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-[#68BFFF] uppercase">
              Selected Works
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-[-0.01em] text-[#EAF5FF] sm:mt-3 sm:text-4xl">
              Featured Software Projects
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#8E9BB2] sm:text-sm">
            Practice web, mobile, and desktop projects along with UI blueprint and design views.
          </p>
        </div>

        {/* Compact Interactive Project List View */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1422]/80 divide-y divide-white/[0.07] sm:mt-10">
          {PROJECTS.map((project, idx) => (
            <ProjectListRow
              key={project.id}
              project={project}
              index={idx}
              onSelect={setSelectedProject}
            />
          ))}
        </div>

        {/* Bottom Visual Showcase Video */}
        <ProjectsShowcaseVideo />
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
