'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import StavanCover from '@/components/StavanCover';
import { StavanEntry, getYoutubeEmbedUrl } from '@/lib/stavan';

interface Props {
  entry: StavanEntry;
}

const FONT_SIZES = [
  { label: 'S', textClass: 'text-base leading-[1.95]' },
  { label: 'M', textClass: 'text-lg sm:text-xl leading-[2.05]' },
  { label: 'L', textClass: 'text-xl sm:text-2xl leading-[2.15]' },
  { label: 'XL', textClass: 'text-2xl sm:text-[26px] leading-[2.25]' },
];

type ContentBlock =
  | { type: 'mantra'; lines: string[] }
  | { type: 'heading'; text: string }
  | { type: 'anvayarth'; text: string }
  | { type: 'stanza'; lines: string[] };

const HEADING_KEYWORDS =
  /^(?:\([^)]{1,50}\)|जयमाला|दोहा|सोरठा|चौपाई|अडिल्ल|हरिगीतिका|शंभु\s*छन्द|छन्द|अर्घ्य|पूर्णार्घ्य|पुष्पांजलि|अथ\s+.+|इति\s+.+)$/i;

function isMantraLine(line: string): boolean {
  const t = line.trim();
  if (!t) return false;
  if (t.startsWith('ॐ') || t.startsWith('(ॐ')) return true;
  if (
    /निर्वपामीति\s*स्वाहा|संवौषट्|ठः\s*ठः|सन्निहितो\s*भव|पुष्पांजलिं\s*क्षिपेत्|पुष्पाञ्जलिं\s*क्षिपेत्|क्षिपामि|स्वाहा[।|.]?$/i.test(
      t
    )
  ) {
    return true;
  }
  return false;
}

function isHeadingLine(line: string): boolean {
  const t = line.trim();
  if (!t || t.length > 65) return false;
  return HEADING_KEYWORDS.test(t);
}

function isAnvayarthLine(line: string): boolean {
  return /^अन्वयार्थ\s*[:：\-]?/i.test(line.trim());
}

function parseContentBlocks(content: string): ContentBlock[] {
  const rawLines = content.split(/\r?\n/);
  const blocks: ContentBlock[] = [];

  let currentStanza: string[] = [];
  let currentMantra: string[] = [];

  const flushStanza = () => {
    if (currentStanza.length > 0) {
      blocks.push({ type: 'stanza', lines: currentStanza });
      currentStanza = [];
    }
  };

  const flushMantra = () => {
    if (currentMantra.length > 0) {
      blocks.push({ type: 'mantra', lines: currentMantra });
      currentMantra = [];
    }
  };

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (!line) {
      flushStanza();
      flushMantra();
      continue;
    }

    if (isMantraLine(line)) {
      flushStanza();
      currentMantra.push(line);
      continue;
    }

    if (isAnvayarthLine(line)) {
      flushStanza();
      flushMantra();
      blocks.push({ type: 'anvayarth', text: line });
      continue;
    }

    if (isHeadingLine(line)) {
      flushStanza();
      flushMantra();
      blocks.push({ type: 'heading', text: line });
      continue;
    }

    flushMantra();
    currentStanza.push(line);
  }

  flushStanza();
  flushMantra();
  return blocks;
}

export default function StavanReaderClient({ entry }: Props) {
  const [fontIdx, setFontIdx] = useState(0);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [showAnvayarth, setShowAnvayarth] = useState(false);

  const embedUrl = getYoutubeEmbedUrl(entry.youtube_url);
  const blocks = useMemo(() => parseContentBlocks(entry.content), [entry.content]);
  const hasAnvayarth = useMemo(() => blocks.some((b) => b.type === 'anvayarth'), [blocks]);

  const getShareInfo = () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareTitle = entry.hindi_title ? `${entry.hindi_title} — ${entry.title}` : entry.title;
    const shareText = `🙏 *${shareTitle}*\nRead on RealJainism:\n${shareUrl}`;
    return { shareUrl, shareTitle, shareText };
  };

  const fallbackCopyUrl = (url: string) => {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, url.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    if (ok) {
      setSharedCopied(true);
      setTimeout(() => setSharedCopied(false), 2000);
    }
  };

  const handleCopyLink = async () => {
    const { shareUrl } = getShareInfo();
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setSharedCopied(true);
        setTimeout(() => setSharedCopied(false), 2000);
        return;
      } catch {
        // fall through
      }
    }
    fallbackCopyUrl(shareUrl);
  };

  const handleShare = async () => {
    const { shareUrl, shareTitle, shareText } = getShareInfo();

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    setShareMenuOpen((prev) => !prev);
  };

  return (
    <article className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
      {/* Back link */}
      <Link
        href="/stavan"
        className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-6"
      >
        <Icon name="ArrowLeftIcon" size={14} />
        <span>All Stavan &amp; Bhakti</span>
      </Link>

      {/* Cover Image or Default Stylish Mesh Gradient Cover */}
      <div className="mb-8">
        <StavanCover
          title={entry.title}
          hindiTitle={entry.hindi_title}
          category={entry.category}
          language={entry.language}
          coverImageUrl={entry.cover_image_url}
          youtubeUrl={entry.youtube_url}
          variant="hero"
        />
      </div>

      {/* Title Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-primary/15 text-primary text-[11px] font-black uppercase tracking-widest">
            {entry.category}
          </span>
          <span className="px-3 py-1 rounded-full bg-card border border-border text-muted-foreground text-[11px] font-bold uppercase tracking-wider">
            {entry.language}
          </span>
          {entry.author && (
            <span className="text-xs text-muted-foreground font-medium">
              • By {entry.author}
            </span>
          )}
        </div>

        {entry.hindi_title && (
          <h1 className="text-3xl sm:text-4xl font-black text-foreground leading-tight mb-2">
            {entry.hindi_title}
          </h1>
        )}
        <h2
          className={
            entry.hindi_title
              ? 'text-base sm:text-lg font-bold text-muted-foreground'
              : 'text-3xl sm:text-4xl font-black text-foreground leading-tight'
          }
        >
          {entry.title}
        </h2>
      </header>

      {/* Reading Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-xl px-4 py-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mr-1">
            Text Size:
          </span>
          <button
            type="button"
            onClick={() => setFontIdx((prev) => Math.max(0, prev - 1))}
            disabled={fontIdx === 0}
            className="px-2.5 py-1 rounded-lg border border-border text-xs font-black hover:bg-muted disabled:opacity-40 transition-colors"
            aria-label="Decrease text size"
          >
            A-
          </button>
          <span className="text-xs font-bold text-primary w-6 text-center">
            {FONT_SIZES[fontIdx].label}
          </span>
          <button
            type="button"
            onClick={() => setFontIdx((prev) => Math.min(FONT_SIZES.length - 1, prev + 1))}
            disabled={fontIdx === FONT_SIZES.length - 1}
            className="px-2.5 py-1 rounded-lg border border-border text-xs font-black hover:bg-muted disabled:opacity-40 transition-colors"
            aria-label="Increase text size"
          >
            A+
          </button>
        </div>

        <div className="relative flex items-center gap-2">
          {hasAnvayarth && (
            <button
              type="button"
              onClick={() => setShowAnvayarth((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                showAnvayarth
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-background/60 border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
              }`}
            >
              <Icon name={showAnvayarth ? 'EyeSlashIcon' : 'EyeIcon'} size={14} />
              <span>{showAnvayarth ? 'Hide अन्वयार्थ' : 'Show अन्वयार्थ'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            className="px-3.5 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 flex items-center gap-1.5 transition-colors"
          >
            <Icon name="ShareIcon" size={14} />
            <span>Share</span>
          </button>

          {shareMenuOpen && (
            <div className="absolute right-0 top-full mt-2 z-30 w-48 rounded-xl border border-border bg-card p-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(getShareInfo().shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShareMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/10 transition-colors"
              >
                <span>Share on WhatsApp</span>
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(getShareInfo().shareUrl)}&text=${encodeURIComponent(getShareInfo().shareTitle)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShareMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-sky-400 hover:bg-sky-500/10 transition-colors"
              >
                <span>Share on Telegram</span>
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors text-left"
              >
                <Icon name={sharedCopied ? 'CheckIcon' : 'LinkIcon'} size={13} />
                <span>{sharedCopied ? 'Link Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Lyrics / Path / Poojan Reading Card */}
      <section
        style={{ fontFamily: 'var(--font-devanagari), var(--font-plus-jakarta), sans-serif' }}
        className="bg-card border border-border rounded-2xl p-6 sm:p-10 shadow-sm"
      >
        <div className={`text-foreground tracking-normal select-text space-y-5 ${FONT_SIZES[fontIdx].textClass}`}>
          {blocks.map((block, idx) => {
            if (block.type === 'heading') {
              return (
                <div key={idx} className="pt-3 pb-1 flex items-center gap-3">
                  <span className="h-px flex-1 bg-border/80" />
                  <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-[0.68em] font-bold tracking-wider">
                    {block.text}
                  </span>
                  <span className="h-px flex-1 bg-border/80" />
                </div>
              );
            }

            if (block.type === 'anvayarth') {
              if (!showAnvayarth) return null;
              return (
                <div
                  key={idx}
                  style={{ fontFamily: 'var(--font-plus-jakarta), serif' }}
                  className="my-2 rounded-r-xl bg-muted/40 border-l-2 border-amber-400/50 px-4 py-2.5 text-[0.72em] leading-[1.75] italic font-normal text-muted-foreground"
                >
                  {block.text}
                </div>
              );
            }

            if (block.type === 'mantra') {
              return (
                <div
                  key={idx}
                  className="my-3 rounded-xl bg-primary/[0.06] border-l-2 border-primary/60 px-4 py-2.5 text-[0.76em] leading-[1.75] italic text-amber-200/90 font-normal"
                >
                  {block.lines.map((mLine, mIdx) => (
                    <p key={mIdx} className={mIdx > 0 ? 'mt-1' : ''}>
                      {mLine}
                    </p>
                  ))}
                </div>
              );
            }

            return (
              <div key={idx} className="font-medium space-y-1">
                {block.lines.map((sLine, sIdx) => (
                  <p key={sIdx}>{sLine}</p>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      {/* Optional Meaning / Arth */}
      {entry.meaning && (
        <section className="mt-6 bg-card/70 border border-border rounded-2xl p-6 sm:p-8">
          <p className="text-[11px] font-black uppercase tracking-widest text-primary mb-3">
            Meaning / भावार्थ
          </p>
          <p className="whitespace-pre-line text-sm sm:text-base text-muted-foreground leading-relaxed font-medium">
            {entry.meaning}
          </p>
        </section>
      )}

      {/* YouTube Embed at the Bottom */}
      {embedUrl && (
        <section className="mt-10 bg-card border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Icon name="PlayCircleIcon" size={20} className="text-red-500" />
            <h3 className="text-sm font-black uppercase tracking-wider text-foreground">
              Listen &amp; Watch Video
            </h3>
          </div>
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
            <iframe
              src={embedUrl}
              title={entry.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          </div>
        </section>
      )}
    </article>
  );
}
