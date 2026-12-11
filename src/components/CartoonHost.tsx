import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Hand, Mail, MapPin, Sparkles } from 'lucide-react';
import type { Profile } from '../types';

interface CartoonHostProps {
  profile: Profile;
  projectCount: number;
  externalTopic?: { id: number; mood: Mood; badge: string; message: string } | null;
}

export type Mood = 'happy' | 'excited' | 'cool' | 'surprised';

interface FloatingBurst {
  id: number;
  text: string;
  color: string;
  x: number;
  y: number;
}

const BOOP_QUIPS: Array<{ burst: string; color: string; mood: Mood; message: string }> = [
  {
    burst: 'BOOP!',
    color: '#FF6B6B',
    mood: 'surprised',
    message: "Whoa! Easy on the nose—I'm still compiling my morning coffee! ☕",
  },
  {
    burst: 'POW!',
    color: '#FFD93D',
    mood: 'cool',
    message: 'Shades on! Ready to ship clean code, smart AI agents, and wild VR worlds. 😎',
  },
  {
    burst: 'YAY!',
    color: '#6BCB77',
    mood: 'excited',
    message: 'Hehe, thanks for stopping by! Scroll down and poke around my favorite builds!',
  },
  {
    burst: 'ZAP!',
    color: '#4ECDC4',
    mood: 'happy',
    message: 'Fun fact: I love turning complex tech into playful, easy-to-use experiences!',
  },
];

const HIGH_FIVE_WORDS = ['CLAP!', 'BOOM!', 'WOOHOO!', 'NICE!', 'RAD!', 'EPIC!'];
const BURST_COLORS = ['#FFD93D', '#FF6B6B', '#4ECDC4', '#6BCB77', '#A66CFF'];

export function CartoonHost({ profile, projectCount, externalTopic }: CartoonHostProps) {
  const [mood, setMood] = useState<Mood>('happy');
  const [activePrompt, setActivePrompt] = useState<string>('intro');
  const [speechBadge, setSpeechBadge] = useState<string>('NICE TO MEET YOU!');
  const [speechText, setSpeechText] = useState<string>(
    `Hey there! I'm ${profile.name} — a ${profile.role} based in ${profile.location || 'Earth'}. Welcome to my interactive playground! Pick a question below or click me to say hi.`
  );
  const [boopIndex, setBoopIndex] = useState(0);
  const [bursts, setBursts] = useState<FloatingBurst[]>([]);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [highFives, setHighFives] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('portfolio_high_fives');
      return saved ? Math.max(12, Number(saved)) : 12;
    } catch {
      return 12;
    }
  });

  const avatarRef = useRef<HTMLDivElement | null>(null);

  // Sync external skill-sticker clicks
  useEffect(() => {
    if (!externalTopic) return;
    setMood(externalTopic.mood);
    setSpeechBadge(externalTopic.badge);
    setSpeechText(externalTopic.message);
    setActivePrompt('');
  }, [externalTopic]);

  // Cartoon eyes follow the cursor!
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!avatarRef.current) return;
      const rect = avatarRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.38;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(5.5, Math.hypot(dx, dy) / 35);
      setEyeOffset({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
      });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const spawnBurst = (text: string, color: string) => {
    const id = Date.now() + Math.random();
    const x = 18 + Math.random() * 64;
    const y = 8 + Math.random() * 28;
    setBursts((prev) => [...prev, { id, text, color, x, y }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 950);
  };

  const handleBoopAvatar = () => {
    const quip = BOOP_QUIPS[boopIndex % BOOP_QUIPS.length];
    setBoopIndex((i) => i + 1);
    setMood(quip.mood);
    setSpeechBadge(quip.burst);
    setSpeechText(quip.message);
    setActivePrompt('');
    spawnBurst(quip.burst, quip.color);
  };

  const handleHighFive = () => {
    const next = highFives + 1;
    setHighFives(next);
    try {
      localStorage.setItem('portfolio_high_fives', String(next));
    } catch {
      // ignore storage errors
    }
    const word = HIGH_FIVE_WORDS[next % HIGH_FIVE_WORDS.length];
    const color = BURST_COLORS[next % BURST_COLORS.length];
    setMood('excited');
    setSpeechBadge('HIGH-FIVE! ✋');
    setSpeechText(
      `Boom! High-five #${next} received! Your good vibes just gave my code +10% extra speed.`
    );
    spawnBurst(word, color);
  };

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setMood('cool');
      setSpeechBadge('EMAIL COPIED!');
      setSpeechText(`Got it! ${profile.email} is on your clipboard — drop me a hello anytime!`);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const prompts = [
    {
      id: 'intro',
      label: '👋 Who are you?',
      mood: 'happy' as Mood,
      badge: 'NICE TO MEET YOU!',
      text: `Hey there! I'm ${profile.name} — a ${profile.role} from ${profile.location || 'Malaysia'}. I love crafting playful, practical software that solves real-world problems.`,
    },
    {
      id: 'build',
      label: '🚀 What do you build?',
      mood: 'excited' as Mood,
      badge: `${projectCount} FEATURED BUILDS!`,
      text: `I build across AI Multi-Agent apps, immersive Meta Quest VR experiences, and full-stack web platforms. Scroll down to test live demos or watch the VR walkthrough!`,
    },
    {
      id: 'vibe',
      label: '🎮 My dev vibe',
      mood: 'cool' as Mood,
      badge: 'CURIOUS BUILDER',
      text: `Fast prototyper, detail-obsessed debugger, and big fan of clean UX. Whether it's RAG pipelines, Unity XR, or Vue/React UIs, I enjoy learning by building real things.`,
    },
    {
      id: 'hire',
      label: '☕ Work together?',
      mood: 'excited' as Mood,
      badge: profile.availability || 'OPEN TO OPPORTUNITIES!',
      text: `Yes please! I'm currently ${profile.availability?.toLowerCase() || 'open to new opportunities'}. Shoot me an email or hit that High-Five button to say hi!`,
    },
  ];

  return (
    <section className="relative pt-10 pb-12 sm:pt-14 sm:pb-16">
      {/* Decorative comic stars */}
      <div className="pointer-events-none absolute top-6 right-4 hidden rotate-12 select-none text-3xl sm:block">
        ✦
      </div>

      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Interactive Western Cartoon Character */}
        <div className="relative flex flex-col items-center lg:col-span-5">
          <div
            ref={avatarRef}
            onClick={handleBoopAvatar}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleBoopAvatar();
            }}
            title="Click me to say hi!"
            className="comic-box group relative flex h-72 w-72 cursor-pointer items-center justify-center overflow-visible rounded-[2.25rem] bg-[#4ECDC4] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.97] sm:h-80 sm:w-80"
          >
            {/* Comic burst background rays */}
            <div className="pointer-events-none absolute inset-3 rounded-[1.75rem] border-2 border-dashed border-[#1A1A1A]/20" />

            {/* Floating comic pop words */}
            {bursts.map((b) => (
              <span
                key={b.id}
                style={{ left: `${b.x}%`, top: `${b.y}%`, backgroundColor: b.color }}
                className="animate-pop-burst font-display pointer-events-none absolute z-30 -translate-x-1/2 rounded-xl border-2 border-[#1A1A1A] px-2.5 py-1 text-sm font-bold tracking-wide text-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A]"
              >
                {b.text}
              </span>
            ))}

            {/* Click hint sticker */}
            <span className="font-display absolute -top-4 -right-3 z-20 rotate-6 rounded-full border-2 border-[#1A1A1A] bg-[#FFD93D] px-3 py-1 text-xs font-bold text-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A] transition-transform group-hover:scale-110">
              CLICK ME!
            </span>

            {/* Custom Western Cartoon SVG Character */}
            <svg
              viewBox="0 0 260 260"
              className="animate-cartoon-float h-64 w-64 select-none sm:h-72 sm:w-72"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Soft shadow */}
              <ellipse cx="130" cy="236" rx="64" ry="12" fill="#1A1A1A" fillOpacity="0.18" />

              {/* Waving Left Arm */}
              <g className="animate-cartoon-wave">
                <path
                  d="M66 172 C40 162, 26 138, 34 114"
                  stroke="#1A1A1A"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <path
                  d="M66 172 C40 162, 26 138, 34 114"
                  stroke="#FF6B6B"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Cartoon Hand */}
                <circle cx="34" cy="108" r="14" fill="#FFE0BD" stroke="#1A1A1A" strokeWidth="4" />
                {/* Motion lines */}
                <path d="M14 96 L20 100" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" />
                <path d="M18 82 L24 89" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" />
              </g>

              {/* Hoodie Body */}
              <path
                d="M72 228 C72 178, 92 162, 130 162 C168 162, 188 178, 188 228 Z"
                fill="#FF6B6B"
                stroke="#1A1A1A"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Hoodie Collar & Strings */}
              <path
                d="M104 166 Q130 184 156 166"
                fill="#FFD93D"
                stroke="#1A1A1A"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <line x1="118" y1="176" x2="115" y2="202" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="142" y1="176" x2="145" y2="202" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
              {/* Hoodie Pocket / Code Badge */}
              <rect
                x="110"
                y="194"
                width="40"
                height="20"
                rx="6"
                fill="#FFF8E7"
                stroke="#1A1A1A"
                strokeWidth="3"
              />
              <text
                x="130"
                y="208"
                textAnchor="middle"
                fill="#1A1A1A"
                fontSize="11"
                fontWeight="800"
                fontFamily="monospace"
              >
                &lt;/&gt;
              </text>

              {/* Headphones Band */}
              <path
                d="M68 118 C68 62, 192 62, 192 118"
                stroke="#1A1A1A"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M68 118 C68 62, 192 62, 192 118"
                stroke="#FFD93D"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Left & Right Ear Cups */}
              <rect x="56" y="102" width="18" height="36" rx="9" fill="#FFD93D" stroke="#1A1A1A" strokeWidth="4" />
              <rect x="186" y="102" width="18" height="36" rx="9" fill="#FFD93D" stroke="#1A1A1A" strokeWidth="4" />

              {/* Head */}
              <rect
                x="74"
                y="68"
                width="112"
                height="102"
                rx="46"
                fill="#FFE0BD"
                stroke="#1A1A1A"
                strokeWidth="4.5"
              />

              {/* Cartoon Hair Tuft */}
              <path
                d="M78 100 C74 68, 102 48, 134 52 C156 54, 178 64, 184 96 C168 82, 152 78, 132 82 C116 85, 96 84, 78 100 Z"
                fill="#1A1A1A"
                stroke="#1A1A1A"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              {/* Playful Cowlick */}
              <path
                d="M124 54 C122 36, 144 34, 146 52"
                fill="#1A1A1A"
                stroke="#1A1A1A"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Cheek Blush */}
              <ellipse cx="95" cy="134" rx="9" ry="5" fill="#FF8E8E" fillOpacity="0.65" />
              <ellipse cx="165" cy="134" rx="9" ry="5" fill="#FF8E8E" fillOpacity="0.65" />

              {/* Eyes (Cool Shades vs Cursor-Tracking Cartoon Eyes) */}
              {mood === 'cool' ? (
                <g>
                  <rect x="86" y="103" width="38" height="24" rx="6" fill="#1A1A1A" stroke="#1A1A1A" strokeWidth="3" />
                  <rect x="136" y="103" width="38" height="24" rx="6" fill="#1A1A1A" stroke="#1A1A1A" strokeWidth="3" />
                  <line x1="124" y1="112" x2="136" y2="112" stroke="#1A1A1A" strokeWidth="4" />
                  <path d="M93 110 L104 110 L96 120" stroke="#FFD93D" strokeWidth="3" strokeLinecap="round" />
                  <path d="M143 110 L154 110 L146 120" stroke="#FFD93D" strokeWidth="3" strokeLinecap="round" />
                </g>
              ) : (
                <g>
                  {/* Eye Whites */}
                  <ellipse
                    cx="108"
                    cy="115"
                    rx="14"
                    ry={mood === 'surprised' ? 17 : 15}
                    fill="#FFFFFF"
                    stroke="#1A1A1A"
                    strokeWidth="3.5"
                  />
                  <ellipse
                    cx="152"
                    cy="115"
                    rx="14"
                    ry={mood === 'surprised' ? 17 : 15}
                    fill="#FFFFFF"
                    stroke="#1A1A1A"
                    strokeWidth="3.5"
                  />
                  {/* Cursor-tracking pupils */}
                  <circle
                    cx={108 + eyeOffset.x}
                    cy={115 + eyeOffset.y}
                    r={mood === 'surprised' ? 4.5 : 6}
                    fill="#1A1A1A"
                  />
                  <circle
                    cx={152 + eyeOffset.x}
                    cy={115 + eyeOffset.y}
                    r={mood === 'surprised' ? 4.5 : 6}
                    fill="#1A1A1A"
                  />
                  {/* Eye Shine */}
                  <circle cx={105 + eyeOffset.x} cy={112 + eyeOffset.y} r="2.2" fill="#FFFFFF" />
                  <circle cx={149 + eyeOffset.x} cy={112 + eyeOffset.y} r="2.2" fill="#FFFFFF" />

                  {/* Eyebrows */}
                  <path
                    d={mood === 'surprised' ? 'M95 92 Q108 84 120 92' : 'M96 95 Q108 90 120 96'}
                    stroke="#1A1A1A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d={mood === 'surprised' ? 'M140 92 Q152 84 165 92' : 'M140 96 Q152 90 164 95'}
                    stroke="#1A1A1A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Cute Cartoon Nose */}
              <path
                d="M128 124 Q134 128 128 132"
                stroke="#1A1A1A"
                strokeWidth="3.2"
                strokeLinecap="round"
              />

              {/* Expressive Mouth */}
              {mood === 'excited' && (
                <path
                  d="M110 139 Q130 162 150 139 Z"
                  fill="#FF6B6B"
                  stroke="#1A1A1A"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
              )}
              {mood === 'surprised' && (
                <ellipse
                  cx="130"
                  cy="145"
                  rx="8"
                  ry="10"
                  fill="#FF6B6B"
                  stroke="#1A1A1A"
                  strokeWidth="3.5"
                />
              )}
              {(mood === 'happy' || mood === 'cool') && (
                <path
                  d="M112 141 Q130 156 148 141"
                  stroke="#1A1A1A"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </div>

          {/* Interactive High-Five Button right under avatar */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleHighFive}
              className="comic-btn font-display inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FFD93D] px-4 py-2 text-sm font-bold text-[#1A1A1A]"
            >
              <Hand className="h-4 w-4" />
              <span>High-Five!</span>
              <span className="rounded-full border-2 border-[#1A1A1A] bg-white px-2 py-0.5 font-mono text-xs">
                {highFives}
              </span>
            </button>

            {profile.availability && (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1A1A1A] bg-[#6BCB77] px-3.5 py-2 text-xs font-extrabold text-[#1A1A1A] shadow-[3px_3px_0px_#1A1A1A]">
                <Sparkles className="h-3.5 w-3.5" />
                {profile.availability}
              </span>
            )}
          </div>
        </div>

        {/* Right: Self-Introduction Speech Bubble & Interactive Q&A */}
        <div className="lg:col-span-7">
          {/* Comic Speech Bubble */}
          <div className="comic-box relative rounded-3xl bg-white p-6 sm:p-8">
            {/* Speech bubble pointer tail on desktop */}
            <div className="hidden lg:block">
              <div className="absolute top-14 -left-[18px] h-0 w-0 border-y-[14px] border-r-[18px] border-y-transparent border-r-[#1A1A1A]" />
              <div className="absolute top-[59px] -left-[13px] h-0 w-0 border-y-[11px] border-r-[15px] border-y-transparent border-r-white" />
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-display inline-block -rotate-1 rounded-lg border-2 border-[#1A1A1A] bg-[#FFD93D] px-3 py-0.5 text-xs font-bold tracking-wide text-[#1A1A1A]">
                {speechBadge}
              </span>
              {profile.location && (
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#1A1A1A] bg-[#FFF8E7] px-2.5 py-0.5 text-xs font-bold text-[#1A1A1A]">
                  <MapPin className="h-3.5 w-3.5 text-[#FF6B6B]" />
                  {profile.location}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1A1A1A] sm:text-5xl">
              Hi! I&apos;m{' '}
              <span className="relative inline-block">
                <span className="relative z-10">{profile.name}</span>
                <span className="absolute right-0 bottom-1 left-0 -z-0 h-3 rounded bg-[#FFD93D]" />
              </span>
            </h1>
            <p className="mt-1.5 text-sm font-extrabold uppercase tracking-wider text-[#FF6B6B]">
              {profile.role}
            </p>

            {/* Dynamic conversational speech text */}
            <p className="mt-4 min-h-[4.5rem] text-base leading-relaxed font-semibold text-zinc-700 sm:text-lg">
              &ldquo;{speechText}&rdquo;
            </p>

            {/* Interactive "Ask Me" Chips */}
            <div className="mt-6 border-t-2 border-dashed border-zinc-200 pt-4">
              <p className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Ask me something →
              </p>
              <div className="flex flex-wrap gap-2">
                {prompts.map((item) => {
                  const isActive = activePrompt === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActivePrompt(item.id);
                        setMood(item.mood);
                        setSpeechBadge(item.badge);
                        setSpeechText(item.text);
                      }}
                      className={`comic-btn cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors ${
                        isActive
                          ? 'bg-[#1A1A1A] text-[#FFD93D]'
                          : 'bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#FFD93D]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="comic-btn font-display inline-flex items-center gap-2 rounded-xl bg-[#FF6B6B] px-5 py-2.5 text-sm font-bold text-white"
              >
                <span>Explore My Projects</span>
                <span>↓</span>
              </a>

              {profile.email && (
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="comic-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#1A1A1A]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4 text-[#6BCB77]" />
                      <span>Copied Email!</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 text-[#FF6B6B]" />
                      <span>{profile.email}</span>
                      <Copy className="h-3.5 w-3.5 text-zinc-400" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
