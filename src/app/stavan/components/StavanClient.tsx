'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import StavanCover from '@/components/StavanCover';
import { STAVAN_CATEGORIES, StavanEntry } from '@/lib/stavan';

interface Props {
  initialEntries: StavanEntry[];
}

export default function StavanClient({ initialEntries }: Props) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const languages = useMemo(() => {
    const set = new Set<string>();
    initialEntries.forEach((item) => {
      if (item.language) set.add(item.language);
    });
    return Array.from(set);
  }, [initialEntries]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: initialEntries.length };
    initialEntries.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [initialEntries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialEntries.filter((entry) => {
      if (activeTab !== 'all' && entry.category !== activeTab) return false;
      if (languageFilter !== 'all' && entry.language.toLowerCase() !== languageFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        (entry.hindi_title || '').toLowerCase().includes(q) ||
        (entry.content || '').toLowerCase().includes(q) ||
        (entry.author || '').toLowerCase().includes(q)
      );
    });
  }, [initialEntries, activeTab, languageFilter, query]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:py-16">
      {/* Header */}
      <div className="mb-10">
        <p className="text-motto text-primary mb-3 opacity-70">Devotion &amp; Recitation</p>
        <h1 className="text-section-xl text-foreground uppercase">
          Stavan <span className="gold-gradient-text">&amp; Bhakti.</span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground font-medium max-w-2xl leading-relaxed">
          Sacred Jain Stuti, Path, Stotra, Poojan, Aarti, Bhajan, and devotional hymns in Hindi and English — designed for peaceful, distraction-free reading.
        </p>
      </div>

      {/* Category Sections (Default: All) */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-border pb-4">
        {STAVAN_CATEGORIES.map((tab) => {
          const count = categoryCounts[tab.value] || 0;
          const isActive = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] ${isActive ? 'opacity-90' : 'opacity-60'}`}>
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Language Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Icon
            name="MagnifyingGlassIcon"
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Stuti, Path, Stotra, Poojan, Aarti, Bhajan in Hindi or English..."
            className="w-full bg-card border border-border rounded-full pl-11 pr-5 py-3 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          />
        </div>

        {languages.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setLanguageFilter('all')}
              className={`px-3.5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                languageFilter === 'all'
                  ? 'bg-foreground text-background'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              All Languages
            </button>
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguageFilter(lang)}
                className={`px-3.5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                  languageFilter === lang
                    ? 'bg-foreground text-background'
                    : 'bg-card border border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Result count */}
      <p className="mb-6 text-xs font-black uppercase tracking-widest text-muted-foreground">
        Showing {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
      </p>

      {/* Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((entry) => (
            <Link
              key={entry.id}
              href={`/stavan/${entry.slug}`}
              className="group bg-card border border-border rounded-2xl overflow-hidden card-hover flex flex-col justify-between transition-all hover:border-primary/50"
            >
              <div>
                {/* Cover Image or Default Stylish Mesh Gradient Cover */}
                <StavanCover
                  title={entry.title}
                  hindiTitle={entry.hindi_title}
                  category={entry.category}
                  language={entry.language}
                  coverImageUrl={entry.cover_image_url}
                  youtubeUrl={entry.youtube_url}
                  variant="card"
                />

                {/* Title & Author */}
                <div className="p-5">
                  {entry.hindi_title && (
                    <h2 className="text-lg font-extrabold text-foreground leading-snug mb-1 group-hover:text-primary transition-colors">
                      {entry.hindi_title}
                    </h2>
                  )}
                  <h3
                    className={`${
                      entry.hindi_title
                        ? 'text-xs font-bold text-muted-foreground'
                        : 'text-base font-black text-foreground group-hover:text-primary transition-colors'
                    } leading-snug`}
                  >
                    {entry.title}
                  </h3>

                  {entry.author && (
                    <p className="text-[11px] text-muted-foreground font-medium mt-1.5">
                      by {entry.author}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-5 pb-4 pt-2 border-t border-border/60 flex items-center justify-between text-xs font-black uppercase tracking-wider text-primary">
                <span>Read Full Text</span>
                <Icon
                  name="ArrowRightIcon"
                  size={14}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card border border-border rounded-2xl">
          <Icon name="MagnifyingGlassIcon" size={32} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-sm font-bold text-muted-foreground">
            No results found. Try switching tabs or clearing your search.
          </p>
        </div>
      )}

      {/* Community note */}
      <p className="text-center text-xs text-muted-foreground pt-10 font-medium">
        More Stuti, Path, Stotra, Poojan, Aarti &amp; Bhajan being added regularly. Connect with our{' '}
        <a
          href="https://t.me/real_jainism"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:text-accent transition-colors"
        >
          Telegram channel
        </a>{' '}
        to suggest one.
      </p>
    </div>
  );
}
