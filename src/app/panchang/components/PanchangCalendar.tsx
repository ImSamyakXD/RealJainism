'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Icon from '@/components/ui/AppIcon';
import { mediaSupabase, supabase } from '@/lib/supabase';

interface CalendarDayRow {
  date: string; // YYYY-MM-DD
  tithi_key: string;
  month: string;
  paksha: string;
  tithi: string;
}

interface Props {
  todayKey: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function isAshtami(tithi?: string): boolean {
  if (!tithi) return false;
  return tithi.toLowerCase().includes('ashtami');
}

function isChaudas(tithi?: string): boolean {
  if (!tithi) return false;
  return tithi.toLowerCase().includes('chaturdashi');
}

function formatMonthRange(year: number, monthIndex: number) {
  const start = `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`;
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const end = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return { start, end, lastDay };
}

export default function PanchangCalendar({ todayKey }: Props) {
  const initialDate = useMemo(() => {
    const parts = todayKey.split('-').map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return { year: parts[0], month: parts[1] - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [todayKey]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);
  const [daysMap, setDaysMap] = useState<Record<string, CalendarDayRow>>({});
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);

  useEffect(() => {
    let cancelled = false;
    async function loadMonth() {
      setLoading(true);
      const { start, end } = formatMonthRange(viewYear, viewMonth);

      try {
        let { data, error } = await supabase
          .from('panchang_calendar')
          .select('date, tithi_key, month, paksha, tithi')
          .gte('date', start)
          .lte('date', end);

        if ((!data || data.length === 0 || error) && !cancelled) {
          const mediaRes = await mediaSupabase
            .from('panchang_calendar')
            .select('date, tithi_key, month, paksha, tithi')
            .gte('date', start)
            .lte('date', end);
          if (mediaRes.data && mediaRes.data.length > 0) {
            data = mediaRes.data;
          }
        }

        if (!cancelled) {
          const map: Record<string, CalendarDayRow> = {};
          if (Array.isArray(data)) {
            for (const row of data as CalendarDayRow[]) {
              map[row.date] = row;
            }
          }
          setDaysMap(map);
        }
      } catch {
        if (!cancelled) setDaysMap({});
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadMonth();
    return () => {
      cancelled = true;
    };
  }, [viewYear, viewMonth]);

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const gridCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const { lastDay } = formatMonthRange(viewYear, viewMonth);
    const cells: (null | { day: number; dateStr: string; data?: CalendarDayRow })[] = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= lastDay; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        dateStr,
        data: daysMap[dateStr],
      });
    }
    return cells;
  }, [viewYear, viewMonth, daysMap]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedRow = daysMap[selectedDate];
  const selectedAshtami = isAshtami(selectedRow?.tithi);
  const selectedChaudas = isChaudas(selectedRow?.tithi);

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden mb-6 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
      {/* Header */}
      <div className="bg-primary/10 border-b border-border px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-primary">
            Monthly Tithi Calendar
          </p>
          <h3 className="text-base font-black text-foreground mt-0.5">{monthLabel}</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="w-8 h-8 rounded-full border border-border bg-background/60 hover:bg-muted hover:border-primary/40 flex items-center justify-center text-foreground transition-colors"
          >
            <Icon name="ChevronLeftIcon" size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setViewYear(initialDate.year);
              setViewMonth(initialDate.month);
              setSelectedDate(todayKey);
            }}
            className="px-3 py-1.5 rounded-full border border-border bg-background/60 hover:bg-muted text-[10px] font-black uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            Today
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="w-8 h-8 rounded-full border border-border bg-background/60 hover:bg-muted hover:border-primary/40 flex items-center justify-center text-foreground transition-colors"
          >
            <Icon name="ChevronRightIcon" size={15} />
          </button>
        </div>
      </div>

      {/* Legend: Ashtami (Purple) & Chaudas (Green) */}
      <div className="px-5 py-2.5 border-b border-border/70 bg-background/40 flex flex-wrap items-center justify-between gap-3 text-[11px] font-bold">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-purple-300">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.7)]" />
            <span>Ashtami (अष्टमी)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            <span>Chaudas / Chaturdashi (चतुर्दशी)</span>
          </span>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
          Tap any date
        </span>
      </div>

      {/* Calendar Grid */}
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-[10px] font-black uppercase tracking-widest text-muted-foreground py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 35 }).map((_, i) => (
              <div key={i} className="h-14 sm:h-16 rounded-xl bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5">
            {gridCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-14 sm:h-16" />;
              }

              const ashtami = isAshtami(cell.data?.tithi);
              const chaudas = isChaudas(cell.data?.tithi);
              const isToday = cell.dateStr === todayKey;
              const isSelected = cell.dateStr === selectedDate;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`relative h-14 sm:h-16 rounded-xl border p-1.5 flex flex-col items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-primary/15 border-primary ring-1 ring-primary/50'
                      : isToday
                      ? 'bg-primary/10 border-primary/50'
                      : ashtami
                      ? 'bg-purple-500/10 border-purple-500/35 hover:border-purple-400/60'
                      : chaudas
                      ? 'bg-emerald-500/10 border-emerald-500/35 hover:border-emerald-400/60'
                      : 'bg-background/40 border-border/60 hover:border-primary/40 hover:bg-muted/40'
                  }`}
                >
                  <div className="w-full flex items-center justify-between px-0.5">
                    <span
                      className={`text-xs font-black ${
                        isToday ? 'text-primary' : 'text-foreground'
                      }`}
                    >
                      {cell.day}
                    </span>

                    {/* Ashtami / Chaudas Indicator Dots */}
                    <div className="flex items-center gap-1">
                      {ashtami && (
                        <span
                          title="Ashtami"
                          className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.9)]"
                        />
                      )}
                      {chaudas && (
                        <span
                          title="Chaudas (Chaturdashi)"
                          className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Tithi short label */}
                  <span className="w-full truncate text-[9px] sm:text-[10px] font-bold text-muted-foreground text-center leading-tight">
                    {cell.data ? cell.data.tithi : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Date Detail Strip */}
      <div className="border-t border-border bg-background/50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        {selectedRow ? (
          <>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                {selectedDate}
              </p>
              <p className="text-sm font-black text-foreground">
                {selectedRow.month} {selectedRow.paksha} {selectedRow.tithi}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedAshtami && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/40 text-purple-300 text-[11px] font-black">
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                  Ashtami
                </span>
              )}
              {selectedChaudas && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-black">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Chaudas
                </span>
              )}
            </div>
          </>
        ) : (
          <p className="text-xs text-muted-foreground font-medium">
            No tithi data in Supabase for {selectedDate}.
          </p>
        )}
      </div>
    </div>
  );
}
