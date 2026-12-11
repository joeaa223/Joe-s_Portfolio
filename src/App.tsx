import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Gamepad2,
  Github,
  Globe,
  Layers,
  Mail,
  Plus,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import initialProjects from './data/projects.json';
import initialProfile from './data/profile.json';
import type { Profile, Project } from './types';
import { Navbar } from './components/Navbar';
import { CartoonHost, type Mood } from './components/CartoonHost';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailModal } from './components/ProjectDetailModal';

const LocalStudioModal = lazy(() =>
  import('./components/LocalStudioModal').then((m) => ({ default: m.LocalStudioModal }))
);

const IS_DEV = import.meta.env.DEV;

const SKILL_STICKERS: Array<{
  id: string;
  label: string;
  color: string;
  textDark?: boolean;
  rotate: string;
  icon: typeof Cpu;
  mood: Mood;
  badge: string;
  message: string;
}> = [
  {
    id: 'ai',
    label: 'AI & Multi-Agent RAG',
    color: '#A66CFF',
    rotate: '-rotate-2',
    icon: Cpu,
    mood: 'excited',
    badge: 'AI SUPERPOWER! 🤖',
    message:
      'I love building smart RAG & Multi-Agent workflows with LangGraph, Qdrant, and Gemini API — check out ClipOracle below!',
  },
  {
    id: 'vr',
    label: 'VR & Unity XR',
    color: '#4ECDC4',
    textDark: true,
    rotate: 'rotate-1',
    icon: Gamepad2,
    mood: 'cool',
    badge: 'VR BUILDER! 🥽',
    message:
      'I build hands-on Meta Quest 3 experiences in Unity 6 & C#. Click the VR Learning System card to watch the full video demo!',
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Web',
    color: '#6BCB77',
    textDark: true,
    rotate: '-rotate-1',
    icon: Layers,
    mood: 'happy',
    badge: 'FULL-STACK POWER! ⚡',
    message:
      'From React, Vue 3, and TypeScript to Express, MongoDB, and SQLite — I enjoy shipping complete products end-to-end.',
  },
  {
    id: 'craft',
    label: 'Fast Learner & Tinkerer',
    color: '#FFD93D',
    textDark: true,
    rotate: 'rotate-2',
    icon: Zap,
    mood: 'surprised',
    badge: 'ALWAYS CURIOUS! ✨',
    message:
      'Got a wild idea or a tough bug? Count me in! I love experimenting, prototyping fast, and polishing every detail.',
  },
];

export function App() {
  const [projects, setProjects] = useState<Project[]>(initialProjects as Project[]);
  const [profile, setProfile] = useState<Profile>(initialProfile as Profile);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeStickerId, setActiveStickerId] = useState<string | null>(null);
  const [hostTopic, setHostTopic] = useState<{
    id: number;
    mood: Mood;
    badge: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    document.title = `${profile.name} — Portfolio`;
  }, [profile.name]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q));
      return matchCategory && matchQuery;
    });
  }, [projects, selectedCategory, searchQuery]);

  const showFeaturedLayout = selectedCategory === 'All' && !searchQuery.trim();

  return (
    <div className="comic-bg min-h-screen text-[#1A1A1A]">
      <Navbar profile={profile} isDev={IS_DEV} onOpenStudio={() => setStudioOpen(true)} />

      <main className="mx-auto max-w-5xl px-5 sm:px-6">
        {/* Interactive Western Cartoon Self-Intro Hero */}
        <CartoonHost
          profile={profile}
          projectCount={projects.length}
          externalTopic={hostTopic}
        />

        {/* Interactive Skill Stickers Strip */}
        <section className="pb-12 sm:pb-16">
          <div className="comic-box-sm rounded-3xl bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-display rounded-lg border-2 border-[#1A1A1A] bg-[#FF6B6B] px-2.5 py-0.5 text-xs font-bold text-white">
                  TAP A STICKER!
                </span>
                <span className="text-xs font-bold text-zinc-500">
                  Click any skill badge and watch my cartoon self react above ↑
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {SKILL_STICKERS.map((sticker) => {
                const Icon = sticker.icon;
                const isPicked = activeStickerId === sticker.id;
                return (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => {
                      setActiveStickerId(sticker.id);
                      setHostTopic({
                        id: Date.now(),
                        mood: sticker.mood,
                        badge: sticker.badge,
                        message: sticker.message,
                      });
                    }}
                    style={{ backgroundColor: sticker.color }}
                    className={`comic-btn font-display inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-transform ${
                      sticker.rotate
                    } ${sticker.textDark ? 'text-[#1A1A1A]' : 'text-white'} ${
                      isPicked ? 'scale-105 ring-4 ring-[#1A1A1A]/15' : ''
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{sticker.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="border-t-[3px] border-dashed border-[#1A1A1A]/20 py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="font-display inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1A1A1A] bg-[#FFD93D] px-3 py-1 text-xs font-bold tracking-wide text-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A]">
                <Sparkles className="h-3.5 w-3.5 text-[#FF6B6B]" />
                SELECTED WORKS
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#1A1A1A] sm:text-4xl">
                Things I&apos;ve Built
              </h2>
            </div>

            {/* Comic Search */}
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1A1A1A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or tech stack..."
                className="comic-box-sm w-full rounded-2xl bg-white py-2.5 pr-4 pl-10 text-xs font-bold text-[#1A1A1A] outline-none placeholder:text-zinc-400 focus:bg-[#FFFDF5]"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`comic-btn font-display cursor-pointer rounded-xl px-4 py-1.5 text-xs font-bold ${
                    active
                      ? 'bg-[#1A1A1A] text-[#FFD93D]'
                      : 'bg-white text-[#1A1A1A] hover:bg-[#FFD93D]'
                  }`}
                >
                  {cat === 'All' ? 'All Projects' : cat}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          {filteredProjects.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
              {filteredProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  featuredLayout={showFeaturedLayout && project.featured && index === 0}
                  onSelect={setActiveProject}
                />
              ))}
            </div>
          ) : (
            <div className="comic-box mt-10 flex flex-col items-center justify-center rounded-3xl bg-white py-16 text-center">
              <p className="font-display text-lg font-bold text-[#1A1A1A]">
                Oops! No matching projects found.
              </p>
              <p className="mt-1 text-xs font-semibold text-zinc-500">
                Try another keyword or clear the filter!
              </p>
              {IS_DEV && (
                <button
                  type="button"
                  onClick={() => setStudioOpen(true)}
                  className="comic-btn font-display mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFD93D] px-4 py-2 text-xs font-bold text-[#1A1A1A]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Upload new project</span>
                </button>
              )}
            </div>
          )}
        </section>

        {/* Cartoon Sign-Off / Contact Footer */}
        <footer id="about" className="py-14 sm:py-20">
          <div className="comic-box relative overflow-hidden rounded-3xl bg-[#FFD93D] p-7 sm:p-10">
            <div className="grid items-center gap-8 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <span className="font-display inline-block -rotate-2 rounded-xl border-2 border-[#1A1A1A] bg-white px-3 py-1 text-xs font-bold text-[#1A1A1A] shadow-[2px_2px_0px_#1A1A1A]">
                  THAT&apos;S ALL FOLKS... OR IS IT?
                </span>
                <h2 className="font-display mt-4 text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">
                  Got a cool project or opportunity? Let&apos;s build something awesome!
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed font-bold text-[#1A1A1A]/75">
                  Whether it&apos;s AI apps, VR experiences, or full-stack web products, I&apos;d
                  love to chat and team up.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:col-span-5 sm:items-end">
                <div className="flex flex-wrap gap-2.5 sm:justify-end">
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="comic-btn font-display inline-flex items-center gap-2 rounded-xl bg-[#FF6B6B] px-5 py-3 text-sm font-bold text-white"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Send Email</span>
                    </a>
                  )}
                  {profile.github && (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noreferrer"
                      className="comic-btn font-display inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#1A1A1A]"
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {profile.website && (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noreferrer"
                      className="comic-btn font-display inline-flex items-center gap-2 rounded-xl bg-[#4ECDC4] px-4 py-3 text-sm font-bold text-[#1A1A1A]"
                    >
                      <Globe className="h-4 w-4" />
                      <span>Website</span>
                    </a>
                  )}
                </div>

                <p className="mt-2 font-mono text-xs font-bold text-[#1A1A1A]/70">
                  © {new Date().getFullYear()} {profile.name} · Crafted with cartoon energy
                </p>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Project Detail Modal */}
      <ProjectDetailModal project={activeProject} onClose={() => setActiveProject(null)} />

      {/* Local Studio Modal (Dev Mode Only) */}
      {IS_DEV && studioOpen && (
        <Suspense fallback={null}>
          <LocalStudioModal
            open={studioOpen}
            projects={projects}
            profile={profile}
            onProjectsChange={setProjects}
            onProfileChange={setProfile}
            onClose={() => setStudioOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
