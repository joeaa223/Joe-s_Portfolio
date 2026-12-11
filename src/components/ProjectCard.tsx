import { ArrowUpRight, Code2, Image as ImageIcon, Play, Star } from 'lucide-react';
import type { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  featuredLayout?: boolean;
  onSelect: (project: Project) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'AI Web App': '#A66CFF',
  'Immersive Education': '#4ECDC4',
  'Web App': '#6BCB77',
  'Dev Tool': '#FFD93D',
  'Open Source': '#FF6B6B',
};

export function ProjectCard({ project, featuredLayout = false, onSelect }: ProjectCardProps) {
  const cover = project.coverImage || project.screenshots[0] || '';
  const badgeColor = CATEGORY_COLORS[project.category] || '#FFD93D';
  const darkBadgeText = badgeColor === '#FFD93D' || badgeColor === '#4ECDC4' || badgeColor === '#6BCB77';

  return (
    <article
      onClick={() => onSelect(project)}
      className={`comic-box group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl bg-white transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[9px_9px_0px_#1A1A1A] ${
        featuredLayout ? 'md:col-span-2 md:grid md:grid-cols-12' : ''
      }`}
    >
      {/* Image area */}
      <div
        className={`relative overflow-hidden border-b-[3px] border-[#1A1A1A] bg-[#FFF2CC] ${
          featuredLayout
            ? 'aspect-[16/10] md:col-span-7 md:aspect-auto md:min-h-[320px] md:border-r-[3px] md:border-b-0'
            : 'aspect-[16/10]'
        }`}
      >
        {/* Top-left comic stickers */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
          <span
            style={{ backgroundColor: badgeColor }}
            className={`font-display rounded-xl border-2 border-[#1A1A1A] px-2.5 py-0.5 text-xs font-bold shadow-[2px_2px_0px_#1A1A1A] ${
              darkBadgeText ? 'text-[#1A1A1A]' : 'text-white'
            }`}
          >
            {project.category || 'Project'}
          </span>

          {project.featured && (
            <span className="font-display inline-flex items-center gap-1 rounded-xl border-2 border-[#1A1A1A] bg-[#FFD93D] px-2.5 py-0.5 text-xs font-bold text-[#1A1A1A] shadow-[2px_2px_0px_#1A1A1A]">
              <Star className="h-3 w-3 fill-[#1A1A1A]" />
              FEATURED
            </span>
          )}
        </div>

        {/* Video indicator sticker */}
        {project.videoUrl && (
          <span className="font-display absolute right-3 bottom-3 z-10 inline-flex items-center gap-1 rounded-full border-2 border-[#1A1A1A] bg-[#FF6B6B] px-3 py-1 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1A1A]">
            <Play className="h-3 w-3 fill-white" />
            VIDEO DEMO
          </span>
        )}

        {cover ? (
          <img
            src={cover}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-500">
            <ImageIcon className="h-8 w-8 stroke-[2]" />
            <span className="font-mono text-xs font-bold">NO PREVIEW</span>
          </div>
        )}
      </div>

      {/* Content area */}
      <div
        className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
          featuredLayout ? 'md:col-span-5 md:p-7' : ''
        }`}
      >
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-zinc-500">{project.year}</span>
            {project.role && (
              <span className="truncate rounded-md bg-[#FFF8E7] px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-600">
                {project.role.split('(')[0].trim()}
              </span>
            )}
          </div>

          <h3 className="font-display text-xl font-bold tracking-tight text-[#1A1A1A] transition-colors group-hover:text-[#FF6B6B]">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed font-semibold text-zinc-600">
            {project.tagline}
          </p>
        </div>

        <div className="mt-5">
          {project.techStack.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {project.techStack.slice(0, featuredLayout ? 6 : 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border-2 border-[#1A1A1A] bg-[#FFF8E7] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A1A1A]"
                >
                  {tech}
                </span>
              ))}
              {project.techStack.length > (featuredLayout ? 6 : 4) && (
                <span className="rounded-lg border-2 border-[#1A1A1A] bg-[#FFD93D] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A1A1A]">
                  +{project.techStack.length - (featuredLayout ? 6 : 4)}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-zinc-200 pt-4">
            <span className="font-display inline-flex items-center gap-1 text-sm font-bold text-[#1A1A1A] group-hover:text-[#FF6B6B]">
              <span>Open Case</span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </span>

            <div className="flex items-center gap-2">
              {project.videoUrl && !project.liveUrl && (
                <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#1A1A1A] bg-[#4ECDC4] px-2.5 py-1 text-[11px] font-extrabold text-[#1A1A1A]">
                  <Play className="h-3 w-3 fill-[#1A1A1A]" />
                  <span>Watch</span>
                </span>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="comic-btn inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#1A1A1A]"
                  title="Source Code"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Code</span>
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="comic-btn inline-flex items-center gap-1 rounded-lg bg-[#FFD93D] px-2.5 py-1 text-[11px] font-extrabold text-[#1A1A1A]"
                  title="Live Demo"
                >
                  <span>Demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
