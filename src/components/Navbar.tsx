import { FolderKanban, Sparkles } from 'lucide-react';
import type { Profile } from '../types';

interface NavbarProps {
  profile: Profile;
  isDev: boolean;
  onOpenStudio: () => void;
}

export function Navbar({ profile, isDev, onOpenStudio }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-[#1A1A1A] bg-[#FFF8E7]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-18 max-w-5xl items-center justify-between px-5 sm:px-6">
        <a
          href="#"
          className="font-display hover-wiggle inline-flex items-center gap-2 rounded-xl border-[2.5px] border-[#1A1A1A] bg-[#FFD93D] px-3.5 py-1.5 text-base font-bold tracking-tight text-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A]"
        >
          <Sparkles className="h-4 w-4 text-[#FF6B6B]" />
          <span>{profile.name}</span>
        </a>

        <nav className="flex items-center gap-2.5 text-sm font-extrabold sm:gap-3">
          <a
            href="#projects"
            className="rounded-xl border-2 border-transparent px-3 py-1.5 text-[#1A1A1A] transition-all hover:border-[#1A1A1A] hover:bg-white hover:shadow-[2px_2px_0px_#1A1A1A]"
          >
            Projects
          </a>
          <a
            href="#about"
            className="rounded-xl border-2 border-transparent px-3 py-1.5 text-[#1A1A1A] transition-all hover:border-[#1A1A1A] hover:bg-white hover:shadow-[2px_2px_0px_#1A1A1A]"
          >
            Say Hi
          </a>
          {isDev && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="comic-btn font-display inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#A66CFF] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>Studio</span>
              <span className="rounded-md border border-[#1A1A1A] bg-[#FFD93D] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1A1A1A]">
                LOCAL
              </span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
