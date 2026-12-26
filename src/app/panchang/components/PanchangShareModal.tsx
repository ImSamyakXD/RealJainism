'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface ShareKalyanak {
  tirthankar: string;
  kalyanak_type: string;
}

interface ShareParv {
  title: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  displayDate: string;
  month: string;
  paksha: string;
  tithi: string;
  sunrise?: string;
  sunset?: string;
  kalyanaks: ShareKalyanak[];
  todayParvs: ShareParv[];
}

const MONTH_HI: Record<string, string> = {
  chaitra: 'चैत्र',
  vaishakh: 'वैशाख',
  jyeshtha: 'ज्येष्ठ',
  ashadh: 'आषाढ़',
  shravan: 'श्रावण',
  bhadrapada: 'भाद्रपद',
  ashwin: 'आश्विन',
  kartik: 'कार्तिक',
  margashirsha: 'मार्गशीर्ष',
  paush: 'पौष',
  magh: 'माघ',
  phalgun: 'फाल्गुन',
};

const PAKSHA_HI: Record<string, string> = {
  krishna: 'कृष्ण पक्ष',
  shukla: 'शुक्ल पक्ष',
};

const TITHI_HI: Record<string, string> = {
  pratipada: 'प्रतिपदा',
  dwitiya: 'द्वितीया',
  tritiya: 'तृतीया',
  chaturthi: 'चतुर्थी',
  panchami: 'पंचमी',
  shashthi: 'षष्ठी',
  saptami: 'सप्तमी',
  ashtami: 'अष्टमी',
  navami: 'नवमी',
  dashami: 'दशमी',
  ekadashi: 'एकादशी',
  dwadashi: 'द्वादशी',
  trayodashi: 'त्रयोदशी',
  chaturdashi: 'चतुर्दशी',
  purnima: 'पूर्णिमा',
  amavasya: 'अमावस्या',
};

const WEEKDAY_HI: Record<string, string> = {
  sunday: 'रविवार',
  monday: 'सोमवार',
  tuesday: 'मंगलवार',
  wednesday: 'बुधवार',
  thursday: 'गुरुवार',
  friday: 'शुक्रवार',
  saturday: 'शनिवार',
};

function toHindiMonth(m: string): string {
  return MONTH_HI[m.trim().toLowerCase()] || m;
}

function toHindiPaksha(p: string): string {
  return PAKSHA_HI[p.trim().toLowerCase()] || p;
}

function toHindiTithi(t: string): string {
  return t
    .split('-')
    .map((part) => TITHI_HI[part.trim().toLowerCase()] || part.trim())
    .join(' - ');
}

function toHindiDate(displayDate: string): string {
  const weekday = displayDate.split(',')[0]?.trim().toLowerCase() || '';
  const hiDay = WEEKDAY_HI[weekday];
  return hiDay ? `${hiDay} · ${displayDate}` : displayDate;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export default function PanchangShareModal({
  isOpen,
  onClose,
  displayDate,
  month,
  paksha,
  tithi,
  sunrise,
  sunset,
  kalyanaks,
  todayParvs,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const hiMonth = useMemo(() => toHindiMonth(month), [month]);
  const hiPaksha = useMemo(() => toHindiPaksha(paksha), [paksha]);
  const hiTithi = useMemo(() => toHindiTithi(tithi), [tithi]);
  const bilingualDate = useMemo(() => toHindiDate(displayDate), [displayDate]);

  const shareText = useMemo(() => {
    const lines = [
      '॥ जय जिनेन्द्र ॥  *आज का जैन पंचांग*',
      `${bilingualDate}`,
      '',
      `*माह / Month:* ${hiMonth} (${month})`,
      `*पक्ष / Paksha:* ${hiPaksha} (${paksha})`,
      `*तिथि / Tithi:* ${hiTithi} (${tithi})`,
    ];

    if (sunrise || sunset) {
      lines.push(`*सूर्योदय / Sunrise:* ${sunrise || '—'}  |  *सूर्यास्त / Sunset:* ${sunset || '—'}`);
    }

    if (kalyanaks.length > 0) {
      lines.push('');
      lines.push('*तीर्थंकर कल्याणक / Kalyanak:*');
      kalyanaks.forEach((k) => lines.push(`• ${k.tirthankar} — ${k.kalyanak_type}`));
    }

    if (todayParvs.length > 0) {
      lines.push('');
      lines.push('*विशेष पर्व / Parv:*');
      todayParvs.forEach((p) => lines.push(`• ${p.title}`));
    }

    lines.push('');
    lines.push('https://realjainism.bot.cd');
    return lines.join('\n');
  }, [bilingualDate, hiMonth, month, hiPaksha, paksha, hiTithi, tithi, sunrise, sunset, kalyanaks, todayParvs]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    async function renderCard() {
      const rootStyles = getComputedStyle(document.body);
      const yatraVar = rootStyles.getPropertyValue('--font-yatra-one').trim();
      const devVar = rootStyles.getPropertyValue('--font-devanagari').trim();
      const sansVar = rootStyles.getPropertyValue('--font-plus-jakarta').trim();

      const yatraFont = yatraVar ? `${yatraVar}, "Yatra One", serif` : `"Yatra One", serif`;
      const devFont = devVar ? `${devVar}, "Noto Sans Devanagari", sans-serif` : `"Noto Sans Devanagari", sans-serif`;
      const sansFont = sansVar ? `${sansVar}, "Plus Jakarta Sans", sans-serif` : `"Plus Jakarta Sans", sans-serif`;

      // Ensure Next.js Google Fonts (Yatra One, Noto Sans Devanagari, Plus Jakarta Sans) are actively loaded for Canvas
      if (document.fonts) {
        try {
          await Promise.all([
            document.fonts.load(`400 52px ${yatraFont}`, 'आज का पंचांग जय जिनेन्द्र'),
            document.fonts.load(`700 28px ${devFont}`, 'कृष्ण शुक्ल पक्ष माह'),
            document.fonts.load(`700 24px ${sansFont}`, 'RealJainism'),
            document.fonts.ready,
          ]);
        } catch {
          // ignore font load errors
        }
      }
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const W = 1080;
      const H = 1350;
      canvas.width = W;
      canvas.height = H;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Warm Saffron-Ivory-Gold Gradient Background (Handcrafted Poster Feel)
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#FFFDF7');
      bgGrad.addColorStop(0.45, '#FDF3DF');
      bgGrad.addColorStop(1, '#F7DFB9');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft warm saffron corner tint
      const topGlow = ctx.createRadialGradient(W / 2, 0, 40, W / 2, 0, 720);
      topGlow.addColorStop(0, 'rgba(217, 119, 6, 0.14)');
      topGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, W, H);

      // 2. Classic Double Ornamental Border
      drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 28);
      ctx.strokeStyle = '#9A3412';
      ctx.lineWidth = 4;
      ctx.stroke();

      drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 20);
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 3. Top Header Band (Deep Maroon -> Saffron Gradient)
      const headerX = 64;
      const headerY = 64;
      const headerW = W - 128;
      const headerH = 195;
      drawRoundedRect(ctx, headerX, headerY, headerW, headerH, 20);
      const headerGrad = ctx.createLinearGradient(headerX, headerY, headerX + headerW, headerY + headerH);
      headerGrad.addColorStop(0, '#5C140E');
      headerGrad.addColorStop(0.55, '#8A2312');
      headerGrad.addColorStop(1, '#B45309');
      ctx.fillStyle = headerGrad;
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FDE68A';
      ctx.font = `400 34px ${yatraFont}`;
      ctx.fillText('॥ जय जिनेन्द्र ॥', W / 2, headerY + 56);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `400 52px ${yatraFont}`;
      ctx.fillText('आज का पंचांग', W / 2, headerY + 120);

      ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
      ctx.font = `700 22px ${sansFont}`;
      ctx.fillText(bilingualDate, W / 2, headerY + 168);

      // 4. Main Tithi Section (Clean Editorial Card)
      const cardX = 64;
      const cardY = 286;
      const cardW = W - 128;
      const cardH = 385;

      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Maah & Paksha Row (Bilingual)
      ctx.fillStyle = '#9A3412';
      ctx.font = `800 30px ${devFont}`;
      ctx.fillText(`${hiMonth} माह   •   ${hiPaksha}`, W / 2, cardY + 68);

      ctx.fillStyle = '#78350F';
      ctx.font = `700 22px ${sansFont}`;
      ctx.fillText(`${month.toUpperCase()} MAAH   ·   ${paksha.toUpperCase()} PAKSHA`, W / 2, cardY + 106);

      // Subtle hairline divider
      ctx.beginPath();
      ctx.moveTo(cardX + 120, cardY + 132);
      ctx.lineTo(cardX + cardW - 120, cardY + 132);
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Today's Tithi Label
      ctx.fillStyle = '#B45309';
      ctx.font = `700 20px ${sansFont}`;
      ctx.fillText('आज की तिथि  ·  TODAY’S TITHI', W / 2, cardY + 174);

      // Big Stylish Hindi Tithi (Yatra One)
      const hiFontSize = hiTithi.length > 14 ? 64 : 84;
      ctx.fillStyle = '#4A120C';
      ctx.font = `400 ${hiFontSize}px ${yatraFont}`;
      ctx.fillText(hiTithi, W / 2, cardY + 268);

      // English Tithi Subtitle
      ctx.fillStyle = '#9A3412';
      ctx.font = `800 30px ${sansFont}`;
      ctx.fillText(tithi, W / 2, cardY + 324);

      // 5. Sunrise & Sunset Bar
      let nextY = cardY + cardH + 28;
      if (sunrise || sunset) {
        const boxW = (cardW - 22) / 2;
        const boxH = 104;

        // Sunrise
        drawRoundedRect(ctx, cardX, nextY, boxW, boxH, 18);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#9A3412';
        ctx.font = `700 20px ${devFont}`;
        ctx.fillText('सूर्योदय  ·  SUNRISE', cardX + boxW / 2, nextY + 38);
        ctx.fillStyle = '#29120A';
        ctx.font = `800 30px ${sansFont}`;
        ctx.fillText(sunrise || '—', cardX + boxW / 2, nextY + 80);

        // Sunset
        const rightX = cardX + boxW + 22;
        drawRoundedRect(ctx, rightX, nextY, boxW, boxH, 18);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.28)';
        ctx.stroke();

        ctx.fillStyle = '#9A3412';
        ctx.font = `700 20px ${devFont}`;
        ctx.fillText('सूर्यास्त  ·  SUNSET', rightX + boxW / 2, nextY + 38);
        ctx.fillStyle = '#29120A';
        ctx.font = `800 30px ${sansFont}`;
        ctx.fillText(sunset || '—', rightX + boxW / 2, nextY + 80);

        nextY += boxH + 26;
      }

      // 6. Kalyanak & Parv Highlights
      const drawHighlightBox = (
        heading: string,
        items: string[],
        accentColor: string,
        bgColor: string
      ) => {
        if (items.length === 0 || nextY > H - 210) return;

        ctx.font = `700 24px ${devFont}`;
        const wrappedLines: string[] = [];
        items.slice(0, 3).forEach((item) => {
          wrappedLines.push(...wrapText(ctx, `• ${item}`, cardW - 68));
        });

        const boxH = Math.min(210, 64 + wrappedLines.length * 34 + 20);
        drawRoundedRect(ctx, cardX, nextY, cardW, boxH, 20);
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = accentColor;
        ctx.font = `800 20px ${devFont}`;
        ctx.fillText(heading, cardX + 28, nextY + 38);

        ctx.fillStyle = '#29120A';
        ctx.font = `700 24px ${devFont}`;
        wrappedLines.slice(0, 4).forEach((line, i) => {
          ctx.fillText(line, cardX + 28, nextY + 78 + i * 34);
        });

        ctx.textAlign = 'center';
        nextY += boxH + 20;
      };

      if (kalyanaks.length > 0) {
        drawHighlightBox(
          'तीर्थंकर कल्याणक  ·  TIRTHANKAR KALYANAK',
          kalyanaks.map((k) => `${k.tirthankar} — ${k.kalyanak_type}`),
          '#7E22CE',
          'rgba(243, 232, 255, 0.85)'
        );
      }

      if (todayParvs.length > 0) {
        drawHighlightBox(
          'आज का विशेष पर्व  ·  TODAY’S PARV',
          todayParvs.map((p) => p.title),
          '#047857',
          'rgba(209, 250, 229, 0.85)'
        );
      }

      // 7. Footer
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7C2D12';
      ctx.font = `400 28px ${yatraFont}`;
      ctx.fillText('सम्यग्दर्शनज्ञानचारित्राणि मोक्षमार्गः', W / 2, H - 115);

      ctx.fillStyle = '#9A3412';
      ctx.font = `700 22px ${sansFont}`;
      ctx.fillText('realjainism.bot.cd', W / 2, H - 72);

      if (!cancelled) {
        setImageUrl(canvas.toDataURL('image/png'));
      }
    }

    renderCard();
    return () => {
      cancelled = true;
    };
  }, [isOpen, bilingualDate, hiMonth, month, hiPaksha, paksha, hiTithi, tithi, sunrise, sunset, kalyanaks, todayParvs]);

  if (!isOpen) return null;

  const getPngFile = async (): Promise<File | null> => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) return resolve(null);
        resolve(new File([blob], `realjainism-panchang-${tithi.toLowerCase()}.png`, { type: 'image/png' }));
      }, 'image/png');
    });
  };

  const handleNativeShare = async () => {
    setSharing(true);
    try {
      const file = await getPngFile();
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `आज का जैन पंचांग — ${hiTithi}`,
          text: shareText,
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: `आज का जैन पंचांग — ${hiTithi}`,
          text: shareText,
        });
        return;
      }
      handleDownload();
      handleCopyText();
    } catch {
      // User cancelled
    } finally {
      setSharing(false);
    }
  };

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `jain-panchang-${month.toLowerCase()}-${tithi.toLowerCase()}.png`;
    a.click();
  };

  const fallbackCopyText = (text: string) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyText = async () => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        return;
      } catch {
        // fall through to textarea fallback
      }
    }
    fallbackCopyText(shareText);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Share Panchang Card"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl max-h-[92dvh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close share modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Icon name="XMarkIcon" size={18} />
        </button>

        <div className="mb-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-primary">
            Share To Groups
          </p>
          <h3 className="text-lg font-black text-foreground">
            पंचांग शेयर कार्ड (Hindi &amp; English)
          </h3>
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="rounded-2xl overflow-hidden border border-border bg-black/20 mb-4 flex items-center justify-center">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`Panchang card for ${hiTithi}`}
              className="w-full max-h-[380px] object-contain"
            />
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
              Generating card...
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleNativeShare}
            disabled={sharing || !imageUrl}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-accent px-4 py-3 text-xs font-black uppercase tracking-wider shadow-md transition-all disabled:opacity-50"
          >
            <Icon name="ShareIcon" size={15} />
            <span>{sharing ? 'Preparing...' : 'Share Image + Text to Groups'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 px-3 py-2.5 text-xs font-bold transition-all"
            >
              <span>WhatsApp Text</span>
              <Icon name="ArrowTopRightOnSquareIcon" size={13} />
            </a>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!imageUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-muted/60 border border-border text-foreground hover:bg-muted px-3 py-2.5 text-xs font-bold transition-all"
            >
              <Icon name="ArrowDownTrayIcon" size={14} />
              <span>Save Image</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyText}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background/50 hover:bg-muted px-3 py-2 text-[11px] font-bold text-muted-foreground hover:text-foreground transition-all"
          >
            <Icon name={copied ? 'CheckIcon' : 'DocumentDuplicateIcon'} size={13} />
            <span>{copied ? 'Panchang Text Copied!' : 'Copy Formatted Text'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
