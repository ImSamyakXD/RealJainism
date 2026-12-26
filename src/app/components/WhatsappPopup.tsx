'use client';

import React, { useEffect, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCvsGiBqbr62yuPGZ2O';
const STORAGE_KEY = 'realjainism_whatsapp_popup_dismissed';

export default function WhatsappPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const dismissed = localStorage.getItem(STORAGE_KEY);
      if (!dismissed) {
        timer = setTimeout(() => setVisible(true), 900);
      }
    } catch {
      timer = setTimeout(() => setVisible(true), 900);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 w-[calc(100vw-5.75rem)] max-w-[310px] animate-in fade-in slide-in-from-bottom-4 duration-300"
      role="dialog"
      aria-label="WhatsApp Channel for Daily Panchang"
    >
      <div className="relative overflow-hidden rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-[#071f17] via-[#0b2b20] to-[#061812] p-4 text-white shadow-[0_18px_50px_-12px_rgba(16,185,129,0.42)] backdrop-blur-md">
        {/* Subtle emerald ambient glow */}
        <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-emerald-400/20 blur-2xl" />

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss WhatsApp popup"
          className="absolute right-2.5 top-2.5 rounded-full p-1 text-emerald-200/70 transition-colors hover:bg-emerald-400/15 hover:text-white"
        >
          <Icon name="XMarkIcon" size={14} />
        </button>

        <div className="relative z-10 flex items-start gap-3">
          {/* WhatsApp Icon */}
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-md shadow-emerald-500/30 ring-1 ring-white/20">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="currentColor" aria-hidden="true">
              <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2Zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5-4.375-5.156-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.328-.313.516-.156.188-.328.406-.469.547-.156.156-.313.328-.141.641.172.313.781 1.281 1.672 2.078 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.25.688-.156.281.094 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438Z" />
            </svg>
          </div>

          <div className="min-w-0 pr-4">
            <span className="inline-block rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-emerald-300 border border-emerald-400/25">
              WhatsApp Channel
            </span>
            <h3 className="mt-1 text-sm font-black tracking-tight text-white leading-snug">
              Daily Panchang &amp; Info
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-emerald-100/80">
              Get daily Jain Panchang, tithi &amp; Kalyanak updates directly on WhatsApp.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-3 flex items-center gap-2">
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={dismiss}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-3 py-2 text-[11px] font-black uppercase tracking-wider text-white shadow-md shadow-emerald-500/25 transition-all hover:from-emerald-400 hover:to-green-500"
          >
            <span>Visit Channel</span>
            <Icon name="ArrowTopRightOnSquareIcon" size={12} />
          </a>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-emerald-200 transition-colors hover:bg-emerald-500/20 hover:text-white"
          >
            Later
          </button>
        </div>
      </div>
    </div>
  );
}
