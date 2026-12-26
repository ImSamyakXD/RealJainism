'use client';

import React from 'react';
import Icon from '@/components/ui/AppIcon';

interface StavanCoverProps {
  title: string;
  hindiTitle?: string | null;
  category: string;
  language: string;
  coverImageUrl?: string | null;
  youtubeUrl?: string | null;
  variant?: 'card' | 'hero';
}

const MESH_PALETTES: Record<string, string[]> = {
  poojan: [
    'radial-gradient(at 15% 20%, rgba(234, 88, 12, 0.55) 0px, transparent 55%), radial-gradient(at 85% 15%, rgba(217, 119, 6, 0.5) 0px, transparent 50%), radial-gradient(at 75% 85%, rgba(153, 27, 27, 0.65) 0px, transparent 55%), radial-gradient(at 20% 80%, rgba(120, 53, 15, 0.7) 0px, transparent 55%), linear-gradient(135deg, #1f0d06 0%, #3b1708 50%, #1a0b07 100%)',
    'radial-gradient(at 80% 25%, rgba(245, 158, 11, 0.48) 0px, transparent 52%), radial-gradient(at 20% 25%, rgba(180, 83, 9, 0.55) 0px, transparent 52%), radial-gradient(at 50% 85%, rgba(127, 29, 29, 0.6) 0px, transparent 58%), linear-gradient(135deg, #1c0f08 0%, #381c0c 55%, #160a06 100%)',
    'radial-gradient(at 25% 15%, rgba(225, 29, 72, 0.42) 0px, transparent 52%), radial-gradient(at 80% 75%, rgba(217, 119, 6, 0.5) 0px, transparent 55%), radial-gradient(at 15% 85%, rgba(146, 64, 14, 0.6) 0px, transparent 55%), linear-gradient(135deg, #210b10 0%, #3b180e 50%, #180a08 100%)',
  ],
  stotra: [
    'radial-gradient(at 20% 20%, rgba(99, 102, 241, 0.48) 0px, transparent 55%), radial-gradient(at 85% 20%, rgba(217, 119, 6, 0.45) 0px, transparent 52%), radial-gradient(at 70% 85%, rgba(109, 40, 217, 0.55) 0px, transparent 58%), linear-gradient(135deg, #0d0b21 0%, #1e1538 55%, #120d1d 100%)',
    'radial-gradient(at 75% 20%, rgba(168, 85, 247, 0.45) 0px, transparent 55%), radial-gradient(at 20% 75%, rgba(200, 150, 90, 0.45) 0px, transparent 55%), radial-gradient(at 85% 85%, rgba(49, 46, 129, 0.65) 0px, transparent 55%), linear-gradient(135deg, #100b1e 0%, #24163b 55%, #120d1c 100%)',
  ],
  stuti: [
    'radial-gradient(at 20% 25%, rgba(245, 158, 11, 0.52) 0px, transparent 55%), radial-gradient(at 85% 30%, rgba(200, 150, 90, 0.48) 0px, transparent 52%), radial-gradient(at 50% 85%, rgba(146, 64, 14, 0.65) 0px, transparent 58%), linear-gradient(135deg, #1c1207 0%, #33200a 55%, #140d06 100%)',
    'radial-gradient(at 80% 20%, rgba(234, 179, 8, 0.42) 0px, transparent 52%), radial-gradient(at 20% 75%, rgba(194, 65, 12, 0.55) 0px, transparent 55%), linear-gradient(135deg, #1c1008 0%, #351b0b 55%, #160c06 100%)',
  ],
  path: [
    'radial-gradient(at 20% 20%, rgba(16, 185, 129, 0.4) 0px, transparent 55%), radial-gradient(at 85% 25%, rgba(200, 150, 90, 0.42) 0px, transparent 52%), radial-gradient(at 70% 85%, rgba(6, 95, 70, 0.65) 0px, transparent 58%), linear-gradient(135deg, #071914 0%, #0f2c23 55%, #091410 100%)',
    'radial-gradient(at 75% 20%, rgba(20, 184, 166, 0.42) 0px, transparent 55%), radial-gradient(at 20% 80%, rgba(180, 83, 9, 0.42) 0px, transparent 55%), linear-gradient(135deg, #09181b 0%, #112a2e 55%, #0b1416 100%)',
  ],
  aarti: [
    'radial-gradient(at 20% 20%, rgba(244, 63, 94, 0.5) 0px, transparent 55%), radial-gradient(at 82% 22%, rgba(251, 191, 36, 0.48) 0px, transparent 52%), radial-gradient(at 65% 85%, rgba(159, 18, 57, 0.65) 0px, transparent 58%), linear-gradient(135deg, #22080e 0%, #3f101b 55%, #19070b 100%)',
    'radial-gradient(at 78% 20%, rgba(251, 146, 60, 0.48) 0px, transparent 55%), radial-gradient(at 22% 78%, rgba(225, 29, 72, 0.5) 0px, transparent 55%), radial-gradient(at 80% 85%, rgba(136, 19, 55, 0.6) 0px, transparent 55%), linear-gradient(135deg, #240910 0%, #3d121c 55%, #18080c 100%)',
  ],
  bhajan: [
    'radial-gradient(at 20% 20%, rgba(56, 189, 248, 0.44) 0px, transparent 55%), radial-gradient(at 85% 25%, rgba(245, 158, 11, 0.38) 0px, transparent 52%), radial-gradient(at 70% 85%, rgba(30, 64, 175, 0.65) 0px, transparent 58%), linear-gradient(135deg, #081326 0%, #112545 55%, #091120 100%)',
    'radial-gradient(at 80% 20%, rgba(59, 130, 246, 0.48) 0px, transparent 55%), radial-gradient(at 20% 80%, rgba(14, 165, 233, 0.38) 0px, transparent 55%), radial-gradient(at 75% 85%, rgba(30, 58, 138, 0.62) 0px, transparent 55%), linear-gradient(135deg, #091529 0%, #13294b 55%, #08101f 100%)',
  ],
  others: [
    'radial-gradient(at 25% 20%, rgba(190, 24, 93, 0.45) 0px, transparent 55%), radial-gradient(at 80% 25%, rgba(200, 150, 90, 0.45) 0px, transparent 52%), radial-gradient(at 60% 85%, rgba(88, 28, 135, 0.55) 0px, transparent 58%), linear-gradient(135deg, #190a16 0%, #2e1125 55%, #140912 100%)',
  ],
};

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export default function StavanCover({
  title,
  hindiTitle,
  category,
  language,
  coverImageUrl,
  youtubeUrl,
  variant = 'card',
}: StavanCoverProps) {
  const isHero = variant === 'hero';

  if (coverImageUrl) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-muted ${
          isHero ? 'h-56 sm:h-72 rounded-2xl border border-border shadow-sm' : 'h-44'
        }`}
      >
        <img
          src={coverImageUrl}
          alt={hindiTitle || title}
          loading={isHero ? 'eager' : 'lazy'}
          decoding="async"
          className={`w-full h-full object-cover ${
            isHero ? '' : 'group-hover:scale-105 transition-transform duration-500'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        {!isHero && (
          <>
            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-full bg-background/90 backdrop-blur-sm text-[10px] font-black uppercase tracking-widest text-primary">
                {category}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-background/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-foreground">
                {language}
              </span>
            </div>
            {youtubeUrl && (
              <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-red-600/90 text-white text-[10px] font-bold flex items-center gap-1">
                <Icon name="PlayIcon" size={10} /> Video
              </span>
            )}
          </>
        )}
      </div>
    );
  }

  const palettes = MESH_PALETTES[category] || MESH_PALETTES.others;
  const meshBackground = palettes[hashString(`${category}:${title}`) % palettes.length];
  const displayName = hindiTitle || title;

  return (
    <div
      style={{ background: meshBackground }}
      className={`relative w-full overflow-hidden select-none flex flex-col justify-between ${
        isHero
          ? 'min-h-[210px] sm:min-h-[250px] p-6 sm:p-10 rounded-2xl border border-white/10 shadow-md'
          : 'h-44 p-4'
      }`}
    >
      {/* Subtle decorative inner border */}
      <div
        className={`pointer-events-none absolute inset-2.5 rounded-xl border border-white/10 ${
          isHero ? 'inset-3.5' : 'inset-2.5'
        }`}
      />

      {/* Subtle sacred mandala/starburst watermark */}
      <svg
        viewBox="0 0 120 120"
        width={176}
        height={176}
        className="pointer-events-none absolute -right-8 -bottom-8 w-44 h-44 text-amber-200/[0.07]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <circle cx="60" cy="60" r="48" />
        <circle cx="60" cy="60" r="34" strokeDasharray="3 3" />
        <circle cx="60" cy="60" r="18" />
        <path d="M60 6 L68 52 L114 60 L68 68 L60 114 L52 68 L6 60 L52 52 Z" />
      </svg>

      {/* Top badges */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-[10px] font-black uppercase tracking-widest text-amber-200">
            {category}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-black/25 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-wider text-amber-50/85">
            {language}
          </span>
        </div>

        {youtubeUrl && !isHero && (
          <span className="px-2 py-0.5 rounded-full bg-red-600/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
            <Icon name="PlayIcon" size={10} /> Video
          </span>
        )}
      </div>

      {/* Stylish Devanagari / Display Title */}
      <div className="relative z-10 my-auto py-2 text-center px-2">
        <p
          style={{
            fontFamily: 'var(--font-yatra-one), var(--font-devanagari), serif',
            textShadow: '0 2px 14px rgba(0, 0, 0, 0.55)',
          }}
          className={`text-amber-50 tracking-wide leading-snug line-clamp-2 ${
            isHero ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-[26px]'
          }`}
        >
          {displayName}
        </p>
        {hindiTitle && (
          <p
            className={`mt-1 font-bold uppercase tracking-[0.16em] text-amber-200/75 line-clamp-1 ${
              isHero ? 'text-xs sm:text-sm' : 'text-[10px]'
            }`}
          >
            {title}
          </p>
        )}
      </div>

      <div className="relative z-10 h-1" />
    </div>
  );
}
