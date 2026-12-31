'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Icon from '@/components/ui/AppIcon';
import { mediaSupabase, supabase } from '@/lib/supabase';

const PanchangShareModal = dynamic(() => import('./PanchangShareModal'), {
  ssr: false,
});

const PanchangCalendar = dynamic(() => import('./PanchangCalendar'), {
  ssr: false,
  loading: () => (
    <div className="bg-card border border-border rounded-2xl p-6 mb-6 animate-pulse">
      <div className="h-6 w-44 bg-muted rounded mb-4" />
      <div className="h-64 w-full bg-muted/50 rounded-xl" />
    </div>
  ),
});

interface PanchangRowData {
  date: string;
  tithi_key: string;
  month: string;
  paksha: string;
  tithi: string;
}

interface KalyanakRow {
  id: string;
  tithi_key: string;
  tirthankar: string;
  kalyanak_type: string;
  description?: string | null;
}

interface ParvRow {
  id: string;
  tithi_key: string;
  title: string;
  hindi_title?: string | null;
  category?: string | null;
  description?: string | null;
  is_active?: boolean;
  upcoming_date?: string | null;
}

interface SunData {
  sunrise: string;
  sunset: string;
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getKalyanakBadgeColor(type: string): string {
  const t = type.toLowerCase();
  if (t.includes('moksha')) return 'bg-purple-900/30 border-purple-500/30 text-purple-300';
  if (t.includes('janma')) return 'bg-green-900/30 border-green-500/30 text-green-300';
  if (t.includes('keval')) return 'bg-yellow-900/30 border-yellow-500/30 text-yellow-300';
  if (t.includes('garbh')) return 'bg-blue-900/30 border-blue-500/30 text-blue-300';
  if (t.includes('tap')) return 'bg-orange-900/30 border-orange-500/30 text-orange-300';
  return 'bg-primary/20 border-primary/30 text-primary';
}

interface PanchangClientProps {
  initialTodayKey?: string;
  initialPanchang?: PanchangRowData | null;
  initialKalyanaks?: KalyanakRow[];
  initialParvs?: ParvRow[];
}

export default function PanchangClient({
  initialTodayKey = '',
  initialPanchang = null,
  initialKalyanaks = [],
  initialParvs = [],
}: PanchangClientProps) {
  const [today, setToday] = useState(initialTodayKey);
  const [displayDate, setDisplayDate] = useState('');

  // Sunrise & Sunset from API
  const [sunData, setSunData] = useState<SunData | null>(null);
  const [sunLoading, setSunLoading] = useState(true);
  const [sunError, setSunError] = useState(false);

  // Supabase Panchang, Kalyanak, Parv
  const [panchang, setPanchang] = useState<PanchangRowData | null>(initialPanchang);
  const [panchangLoading, setPanchangLoading] = useState(!initialPanchang);
  const [kalyanaks, setKalyanaks] = useState<KalyanakRow[]>(initialKalyanaks);
  const [parvs, setParvs] = useState<ParvRow[]>(initialParvs);
  const [parvsLoading, setParvsLoading] = useState(initialParvs.length === 0);

  // Parv Filter: 'today' | 'upcoming' | 'all'
  const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'all'>('upcoming');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    const now = new Date();
    const todayKey = formatDateKey(now);
    setToday(todayKey);
    setDisplayDate(formatDisplayDate(now));

    // 1. Fetch sunrise/sunset from API
    fetch('https://api.sunrisesunset.io/json?lat=23.1765&lng=75.7885')
      .then((r) => r.json())
      .then((data) => {
        if (data?.results) {
          setSunData({ sunrise: data.results.sunrise, sunset: data.results.sunset });
        } else {
          setSunError(true);
        }
      })
      .catch(() => setSunError(true))
      .finally(() => setSunLoading(false));

    // 2. Fetch Panchang, Kalyanak & Parv directly from Supabase
    async function loadSupabasePanchang() {
      let activeClient = supabase;
      try {
        let { data: todayRow, error: todayErr } = await supabase
          .from('panchang_calendar')
          .select('date, tithi_key, month, paksha, tithi')
          .eq('date', todayKey)
          .maybeSingle();

        // If not found in primary Supabase, also check mediaSupabase in case tables were created there
        if (!todayRow || todayErr) {
          const mediaRes = await mediaSupabase
            .from('panchang_calendar')
            .select('date, tithi_key, month, paksha, tithi')
            .eq('date', todayKey)
            .maybeSingle();
          if (mediaRes.data) {
            todayRow = mediaRes.data;
            activeClient = mediaSupabase;
          }
        }

        if (todayRow) {
          setPanchang(todayRow as PanchangRowData);

          const tithiParts = (todayRow.tithi || '')
            .split('-')
            .map((p: string) => p.trim())
            .filter(Boolean);
          const candidateKeys = Array.from(
            new Set([
              todayRow.tithi_key,
              ...tithiParts.map((t: string) => `${todayRow.month} ${todayRow.paksha} ${t}`),
            ])
          );

          const { data: kalyanakRows } = await activeClient
            .from('jain_kalyanak')
            .select('id, tithi_key, tirthankar, kalyanak_type, description')
            .in('tithi_key', candidateKeys);

          if (Array.isArray(kalyanakRows)) {
            setKalyanaks(kalyanakRows as KalyanakRow[]);
          }
        }
      } catch (err) {
        console.error('Supabase panchang error:', err);
      } finally {
        setPanchangLoading(false);
      }

      try {
        let [{ data: parvRows }, { data: upcomingCalendar }] = await Promise.all([
          activeClient
            .from('jain_parv')
            .select('id, tithi_key, title, hindi_title, category, description, is_active')
            .eq('is_active', true),
          activeClient
            .from('panchang_calendar')
            .select('date, tithi_key')
            .gte('date', todayKey)
            .order('date', { ascending: true }),
        ]);

        // Fallback to mediaSupabase if primary had no parv/calendar rows
        if ((!parvRows || parvRows.length === 0) && activeClient === supabase) {
          const [mediaParv, mediaCal] = await Promise.all([
            mediaSupabase
              .from('jain_parv')
              .select('id, tithi_key, title, hindi_title, category, description, is_active')
              .eq('is_active', true),
            mediaSupabase
              .from('panchang_calendar')
              .select('date, tithi_key')
              .gte('date', todayKey)
              .order('date', { ascending: true }),
          ]);
          if (mediaParv.data && mediaParv.data.length > 0) {
            parvRows = mediaParv.data;
          }
          if (mediaCal.data && mediaCal.data.length > 0) {
            upcomingCalendar = mediaCal.data;
          }
        }

        if (Array.isArray(parvRows)) {
          // Map each tithi_key to its earliest upcoming Gregorian date
          const nextDateByTithi = new Map<string, string>();
          if (Array.isArray(upcomingCalendar)) {
            for (const row of upcomingCalendar) {
              if (!nextDateByTithi.has(row.tithi_key)) {
                nextDateByTithi.set(row.tithi_key, row.date);
              }
            }
          }

          const enriched: ParvRow[] = (parvRows as ParvRow[]).map((p) => ({
            ...p,
            upcoming_date: nextDateByTithi.get(p.tithi_key) || null,
          }));

          setParvs(enriched);
        }
      } catch (err) {
        console.error('Supabase parv error:', err);
      } finally {
        setParvsLoading(false);
      }
    }

    loadSupabasePanchang();
  }, []);

  const getDaysDiff = (dateStr?: string | null) => {
    if (!dateStr || !today) return null;
    const tParts = today.split('-').map(Number);
    const eParts = dateStr.split('-').map(Number);
    if (tParts.length < 3 || eParts.length < 3) return null;
    const todayDate = new Date(tParts[0], tParts[1] - 1, tParts[2]);
    const eventDate = new Date(eParts[0], eParts[1] - 1, eParts[2]);
    return Math.round((eventDate.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getParvDateBadge = (dateStr?: string | null) => {
    if (!dateStr) {
      return {
        label: 'TBD',
        pillClass: 'bg-[#19092c] border border-purple-500/80 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.3)]',
        dotClass: 'bg-purple-400',
      };
    }

    const diff = getDaysDiff(dateStr);

    const formatPrettyDate = (dStr: string) => {
      const parts = dStr.split('-').map(Number);
      if (parts.length === 3) {
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        return d.toLocaleDateString('en-US', { day: 'numeric', month: 'long' });
      }
      return dStr;
    };

    if (diff === 0 || dateStr === today) {
      return {
        label: 'Today',
        pillClass: 'bg-[#062014] border border-emerald-500/80 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)]',
        dotClass: 'bg-emerald-400 animate-pulse',
      };
    }

    if (diff === 1) {
      return {
        label: 'Tomorrow',
        pillClass: 'bg-[#221404] border border-amber-500/80 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]',
        dotClass: 'bg-amber-400',
      };
    }

    if (diff !== null && diff >= 2 && diff <= 5) {
      return {
        label: `In ${diff} days`,
        pillClass: 'bg-[#221404] border border-amber-500/80 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]',
        dotClass: 'bg-amber-400',
      };
    }

    return {
      label: formatPrettyDate(dateStr),
      pillClass: 'bg-[#19092c] border border-purple-500/80 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.35)]',
      dotClass: 'bg-purple-400',
    };
  };

  const filteredParvs = useMemo(() => {
    const list = [...parvs].sort((a, b) => {
      if (!a.upcoming_date) return 1;
      if (!b.upcoming_date) return -1;
      return a.upcoming_date.localeCompare(b.upcoming_date);
    });

    if (activeTab === 'today') {
      return list.filter((ev) => {
        if (panchang && ev.tithi_key === panchang.tithi_key) return true;
        const diff = getDaysDiff(ev.upcoming_date);
        return diff === 0;
      });
    }

    if (activeTab === 'upcoming') {
      return list.filter((ev) => {
        const diff = getDaysDiff(ev.upcoming_date);
        return diff !== null && diff > 0;
      });
    }

    return list;
  }, [parvs, activeTab, panchang, today]);

  const todayParvs = useMemo(() => {
    return parvs.filter((ev) => {
      if (panchang && ev.tithi_key === panchang.tithi_key) return true;
      const diff = getDaysDiff(ev.upcoming_date);
      return diff === 0;
    });
  }, [parvs, panchang, today]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
      {/* Page header */}
      <div className="mb-10 text-center">
        <p className="text-motto text-primary mb-3 opacity-70 tracking-[0.3em]">जय जिनेन्द्र</p>
        <h1 className="text-section-xl text-foreground uppercase tracking-tight">
          Aaj Ka <span className="gold-gradient-text">Panchang</span>
        </h1>
        {displayDate && (
          <p className="mt-3 text-sm font-medium text-muted-foreground">{displayDate}</p>
        )}
      </div>

      {/* Sunrise / Sunset */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="sun-card rounded-2xl p-5 flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <Icon name="SunIcon" size={22} className="text-primary" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sunrise</p>
          {sunLoading ? (
            <div className="h-6 w-20 bg-muted rounded animate-pulse" />
          ) : sunError ? (
            <p className="text-xs text-muted-foreground">Unavailable</p>
          ) : (
            <p className="text-xl font-black text-foreground">{sunData?.sunrise}</p>
          )}
        </div>
        <div className="sun-card rounded-2xl p-5 flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <Icon name="MoonIcon" size={22} className="text-primary" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sunset</p>
          {sunLoading ? (
            <div className="h-6 w-20 bg-muted rounded animate-pulse" />
          ) : sunError ? (
            <p className="text-xs text-muted-foreground">Unavailable</p>
          ) : (
            <p className="text-xl font-black text-foreground">{sunData?.sunset}</p>
          )}
        </div>
      </div>

      {/* Panchang card */}
      {panchangLoading ? (
        <div className="bg-card border border-border rounded-2xl p-8 mb-6 animate-pulse space-y-4">
          <div className="h-4 w-32 bg-muted rounded" />
          <div className="h-5 w-full bg-muted rounded" />
          <div className="h-5 w-full bg-muted rounded" />
        </div>
      ) : panchang ? (
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-6 shadow-sm">
          <div className="bg-primary/10 border-b border-border px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-primary">Jain Panchang</p>
              <span className="text-[10px] font-semibold text-muted-foreground">दिगंबर जैन पंचांग</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCalendar((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-wider transition-all ${
                  showCalendar
                    ? 'bg-primary/20 border-primary/50 text-primary'
                    : 'bg-background/60 border-border text-foreground hover:border-primary/40 hover:text-primary'
                }`}
              >
                <Icon name="CalendarDaysIcon" size={14} />
                <span>{showCalendar ? 'Hide Calendar' : 'Show Calendar'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowShareModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground hover:bg-accent px-4 py-2 text-[11px] font-black uppercase tracking-wider shadow-sm transition-all"
              >
                <Icon name="ShareIcon" size={13} />
                <span>Share Card</span>
              </button>
            </div>
          </div>
          <div className="divide-y divide-border">
            <PanchangRow label="Hindi Maah (Month)" value={panchang.month} />
            <PanchangRow label="Paksha" value={panchang.paksha} paksha={panchang.paksha} />
            <PanchangRow label="Tithi" value={panchang.tithi} />
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl p-8 text-center mb-6">
          <p className="text-muted-foreground text-sm font-medium">
            Panchang data not available for today in Supabase.
          </p>
          <button
            type="button"
            onClick={() => setShowCalendar((prev) => !prev)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-black uppercase tracking-wider text-primary hover:bg-primary hover:text-primary-foreground transition-all"
          >
            <Icon name="CalendarDaysIcon" size={14} />
            <span>{showCalendar ? 'Hide Calendar' : 'Show Calendar'}</span>
          </button>
        </div>
      )}

      {/* Smooth Toggleable Monthly Calendar (Ashtami = Purple dot, Chaudas = Green dot) */}
      {showCalendar && today && <PanchangCalendar todayKey={today} />}

      {/* Kalyanak — only show if present */}
      {kalyanaks.length > 0 && (
        <div className="kalyanak-badge rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Icon name="StarIcon" size={20} className="text-primary" variant="solid" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-primary opacity-80">
                Tirthankar Kalyanak
              </p>
              <p className="text-xs font-medium text-muted-foreground">Tirthankar Kalyanak Today</p>
            </div>
          </div>

          {kalyanaks.map((k) => (
            <div key={k.id} className={`mb-3 last:mb-0 p-4 rounded-xl border ${getKalyanakBadgeColor(k.kalyanak_type)}`}>
              <p className="text-sm font-black text-foreground">{k.tirthankar}</p>
              <p className="text-xs font-bold mt-1 opacity-90">{k.kalyanak_type}</p>
              {k.description && (
                <p className="text-xs mt-1.5 opacity-80 leading-relaxed">{k.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* JAIN PARV SECTION (TODAY, UPCOMING, ALL) */}
      <section className="mt-10 pt-6 border-t border-border">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-black text-foreground uppercase tracking-wider">
              Jain <span className="text-primary">Parv</span>
            </h2>
            <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
              Linked directly with Supabase tithi calendar
            </p>
          </div>

          <div className="flex items-center bg-card border border-border rounded-xl p-1 gap-1">
            <button
              onClick={() => setActiveTab('today')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                activeTab === 'today'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Today</span>
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                activeTab === 'upcoming'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>Upcoming</span>
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                activeTab === 'all'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              <span>All</span>
            </button>
          </div>
        </div>

        {parvsLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-card border border-border animate-pulse p-4" />
            ))}
          </div>
        ) : filteredParvs.length === 0 ? (
          <div className="text-center py-8 bg-card rounded-2xl border border-border p-6">
            <p className="text-xs text-muted-foreground font-medium">
              {activeTab === 'today'
                ? 'No special parv scheduled for today.'
                : activeTab === 'upcoming'
                ? 'No upcoming parv in this list.'
                : 'No parv found.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredParvs.map((ev) => {
              const badge = getParvDateBadge(ev.upcoming_date);

              return (
                <div
                  key={ev.id}
                  className="bg-card border border-border rounded-2xl p-4 sm:p-5 transition-all hover:border-primary/40 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-black text-foreground leading-snug">
                        {ev.title}
                      </h3>
                      <p className="text-xs font-semibold text-primary/85 mt-1 flex items-center gap-1.5">
                        <Icon name="CalendarIcon" size={13} className="text-primary/70 flex-shrink-0" />
                        <span>{ev.tithi_key}</span>
                      </p>
                    </div>

                    <div className="flex-shrink-0 pt-0.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide whitespace-nowrap ${badge.pillClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${badge.dotClass}`} />
                        <span>{badge.label}</span>
                      </span>
                    </div>
                  </div>

                  {ev.description && (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 mt-2.5">
                      {ev.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quote */}
      <div className="mt-10 border-t border-border pt-8 text-center">
        <p className="text-sm font-bold text-primary leading-relaxed">
          सम्यग्दर्शनज्ञानचारित्राणिमोक्षमार्ग:
        </p>
        <p className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-widest">
          Right Vision · Right Knowledge · Right Conduct
        </p>
      </div>

      {panchang && (
        <PanchangShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          displayDate={displayDate}
          month={panchang.month}
          paksha={panchang.paksha}
          tithi={panchang.tithi}
          sunrise={sunData?.sunrise}
          sunset={sunData?.sunset}
          kalyanaks={kalyanaks}
          todayParvs={todayParvs}
        />
      )}
    </div>
  );
}

function PanchangRow({
  label,
  value,
  paksha,
}: {
  label: string;
  value: string;
  paksha?: string;
}) {
  return (
    <div className="flex items-center justify-between px-6 py-4 gap-4">
      <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground flex-shrink-0">
        {label}
      </p>
      <div className="flex items-center gap-2">
        {paksha && (
          <span
            className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
              paksha === 'Shukla' ? 'bg-foreground' : 'bg-muted-foreground'
            }`}
          />
        )}
        <p className="text-sm font-black text-foreground text-right">{value}</p>
      </div>
    </div>
  );
}
