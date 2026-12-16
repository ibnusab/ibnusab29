import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Braces,
  ChevronDown,
  Code2,
  Database,
  GitBranch,
  Layers,
  LayoutTemplate,
  Server,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { SKILLS, type SkillItem } from '../data/skills';
import { useReducedMotion } from '../hooks/useViewport';
import { TechInteractiveGojo } from './TechInteractiveGojo';

function SkillIcon({ id }: { id: string }) {
  const cls = 'h-4 w-4 text-[#68BFFF] sm:h-5 sm:w-5';
  switch (id) {
    case 'html':
      return <Code2 className={cls} />;
    case 'css':
      return <LayoutTemplate className={cls} />;
    case 'javascript':
      return <Braces className={cls} />;
    case 'php':
      return <Server className={cls} />;
    case 'laravel':
      return <Layers className={cls} />;
    case 'flutter':
      return <Smartphone className={cls} />;
    case 'dart':
      return <Terminal className={cls} />;
    case 'mysql':
      return <Database className={cls} />;
    case 'git-github':
      return <GitBranch className={cls} />;
    default:
      return <Code2 className={cls} />;
  }
}

function SkillListRow({
  skill,
  expanded,
  onToggle,
  reducedMotion,
}: {
  skill: SkillItem;
  expanded: boolean;
  onToggle: () => void;
  reducedMotion: boolean;
}) {
  return (
    <article
      className={`group relative transition-colors duration-150 ${
        expanded ? 'bg-[#378BFF]/[0.07]' : 'hover:bg-white/[0.03]'
      }`}
    >
      {/* Active left accent strip */}
      <span
        aria-hidden="true"
        className={`absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-[#68BFFF] transition-opacity duration-200 ${
          expanded ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
        }`}
      />

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left sm:px-5 sm:py-3"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#68BFFF]/20 bg-[#070B14] transition-transform duration-150 group-hover:scale-105 group-hover:border-[#68BFFF]/45 sm:h-9 sm:w-9">
            <SkillIcon id={skill.id} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <h3 className="font-display text-sm font-semibold tracking-tight text-[#EAF5FF] transition-colors group-hover:text-[#68BFFF] sm:text-base">
                {skill.name}
              </h3>
              {!expanded && (
                <p className="hidden truncate text-xs text-[#8E9BB2] md:block">
                  — {skill.description}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <span className="font-mono text-[10px] font-medium tracking-wider text-[#8E9BB2] uppercase sm:text-[11px]">
            {skill.category}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#8E9BB2] transition-transform duration-200 group-hover:text-[#68BFFF] ${
              expanded ? 'rotate-180 text-[#68BFFF]' : ''
            }`}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={reducedMotion ? undefined : { height: 0, opacity: 0 }}
            animate={reducedMotion ? undefined : { height: 'auto', opacity: 1 }}
            exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="pr-4 pb-3 pl-[56px] text-xs leading-relaxed text-[#8E9BB2] sm:pr-6 sm:pb-3.5 sm:pl-[72px] sm:text-sm">
              {skill.description}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

export function SkillsSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="skills"
      className="scroll-mt-16 sm:scroll-mt-20 relative border-t border-white/5 bg-[#070B14] px-4 py-12 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-[#68BFFF] uppercase">
              Technical Arsenal
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#EAF5FF] sm:mt-3 sm:text-4xl">
              Core Technologies &amp; Craft
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#8E9BB2] sm:text-sm">
            A focused toolkit spanning semantic frontend interfaces, server-side Laravel architectures, mobile Flutter apps, and relational databases.
          </p>
        </div>

        {/* Compact Interactive List View */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1422]/80 divide-y divide-white/[0.07] sm:mt-10">
          {SKILLS.map((skill) => (
            <SkillListRow
              key={skill.id}
              skill={skill}
              expanded={expandedId === skill.id}
              onToggle={() =>
                setExpandedId((prev) => (prev === skill.id ? null : skill.id))
              }
              reducedMotion={reducedMotion}
            />
          ))}
        </div>

        {/* Interactive Video-to-3D Gojo Showcase */}
        <TechInteractiveGojo />
      </div>
    </section>
  );
}
