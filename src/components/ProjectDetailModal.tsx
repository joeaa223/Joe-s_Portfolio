import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Code2, Play, Sparkles, X } from 'lucide-react';
import type { Project } from '../types';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const gallery = Array.from(
    new Set([project.coverImage, ...project.screenshots].filter(Boolean))
  );
  const mediaItems: Array<{ type: 'video' | 'image'; src: string }> = [
    ...(project.videoUrl ? [{ type: 'video' as const, src: project.videoUrl }] : []),
    ...gallery.map((src) => ({ type: 'image' as const, src })),
  ];
  const activeMedia = mediaItems[activeImageIndex] || mediaItems[0] || null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/60 p-4 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="comic-box relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-[#FFF8E7]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-[3px] border-[#1A1A1A] bg-[#FFD93D] px-6 py-3.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold text-[#1A1A1A]">
            <span className="rounded-lg border-2 border-[#1A1A1A] bg-white px-2 py-0.5">
              {project.category || 'Project'}
            </span>
            <span>·</span>
            <span>{project.year}</span>
            {project.role && (
              <>
                <span>·</span>
                <span className="hidden sm:inline">{project.role}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="comic-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-[#1A1A1A] hover:bg-[#FF6B6B] hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">
                {project.title}
              </h2>
              <p className="mt-2 text-base font-semibold text-zinc-700">{project.tagline}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="comic-btn font-display inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B6B] px-4 py-2 text-xs font-bold text-white"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="comic-btn font-display inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1A1A1A]"
                >
                  <Code2 className="h-4 w-4" />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          </div>

          {/* Media Gallery (Video + Screenshots) */}
          {activeMedia && (
            <div className="mt-7">
              <div className="comic-box-sm overflow-hidden rounded-2xl bg-white">
                {activeMedia.type === 'video' ? (
                  <video
                    key={activeMedia.src}
                    src={activeMedia.src}
                    poster={project.coverImage || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-[460px] w-full bg-[#1A1A1A]"
                  />
                ) : (
                  <img
                    src={activeMedia.src}
                    alt={project.title}
                    className="max-h-[460px] w-full bg-white object-contain"
                  />
                )}
              </div>

              {mediaItems.length > 1 && (
                <div className="mt-3.5 flex gap-3 overflow-x-auto pb-1">
                  {mediaItems.map((item, idx) => (
                    <button
                      key={`${item.type}-${item.src}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border-[2.5px] border-[#1A1A1A] transition-all ${
                        idx === activeImageIndex
                          ? 'shadow-[3px_3px_0px_#1A1A1A] ring-2 ring-[#FF6B6B]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {item.type === 'video' ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[#FF6B6B] text-white">
                          <Play className="h-4 w-4 fill-current" />
                          <span className="font-mono text-[10px] font-bold">VIDEO</span>
                        </div>
                      ) : (
                        <img src={item.src} alt="" className="h-full w-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Description & Highlights */}
          <div className="mt-8 grid gap-6 md:grid-cols-12">
            <div className="comic-box-sm rounded-2xl bg-white p-5 sm:p-6 md:col-span-7">
              <h3 className="font-display inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A1A1A] bg-[#4ECDC4] px-2.5 py-0.5 text-xs font-bold text-[#1A1A1A]">
                <Sparkles className="h-3.5 w-3.5" />
                Overview
              </h3>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 font-semibold text-zinc-700">
                {project.description || project.tagline}
              </p>

              {project.highlights.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-display inline-block rounded-lg border-2 border-[#1A1A1A] bg-[#FFD93D] px-2.5 py-0.5 text-xs font-bold text-[#1A1A1A]">
                    Key Highlights
                  </h3>
                  <ul className="mt-3.5 space-y-2.5">
                    {project.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed font-semibold text-zinc-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6BCB77]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-6 md:col-span-5">
              {project.techStack.length > 0 && (
                <div className="comic-box-sm rounded-2xl bg-white p-5">
                  <h3 className="font-display inline-block rounded-lg border-2 border-[#1A1A1A] bg-[#A66CFF] px-2.5 py-0.5 text-xs font-bold text-white">
                    Tech Stack
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border-2 border-[#1A1A1A] bg-[#FFF8E7] px-2.5 py-1 font-mono text-xs font-bold text-[#1A1A1A] shadow-[2px_2px_0px_#1A1A1A]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
