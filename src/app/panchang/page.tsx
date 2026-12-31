export const revalidate = 1800;

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PanchangClient from '@/app/panchang/components/PanchangClient';
import { mediaSupabase, supabase } from '@/lib/supabase';

export const metadata = {
  title: 'Aaj Ka Panchang — RealJainism',
  description: 'Daily Jain panchang with tithi, paksha, Hindi month, sunrise, sunset, and tirthankar kalyanak.',
  alternates: {
    canonical: '/panchang',
  },
};

async function getInitialPanchangData() {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const todayKey = istNow.toISOString().slice(0, 10);

  let panchang: any = null;
  let kalyanaks: any[] = [];
  let parvs: any[] = [];
  let activeClient = supabase;

  try {
    let { data: todayRow, error: todayErr } = await supabase
      .from('panchang_calendar')
      .select('date, tithi_key, month, paksha, tithi')
      .eq('date', todayKey)
      .maybeSingle();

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
      panchang = todayRow;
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
        kalyanaks = kalyanakRows;
      }
    }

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
      if (mediaParv.data && mediaParv.data.length > 0) parvRows = mediaParv.data;
      if (mediaCal.data && mediaCal.data.length > 0) upcomingCalendar = mediaCal.data;
    }

    if (Array.isArray(parvRows)) {
      const nextDateByTithi = new Map<string, string>();
      if (Array.isArray(upcomingCalendar)) {
        for (const row of upcomingCalendar) {
          if (!nextDateByTithi.has(row.tithi_key)) {
            nextDateByTithi.set(row.tithi_key, row.date);
          }
        }
      }
      parvs = parvRows.map((p: any) => ({
        ...p,
        upcoming_date: nextDateByTithi.get(p.tithi_key) || null,
      }));
    }
  } catch {
    // client will retry if needed
  }

  return { todayKey, panchang, kalyanaks, parvs };
}

export default async function PanchangPage() {
  const initialData = await getInitialPanchangData();

  return (
    <>
      <Header />
      <main className="min-h-screen pt-20">
        <PanchangClient
          initialTodayKey={initialData.todayKey}
          initialPanchang={initialData.panchang}
          initialKalyanaks={initialData.kalyanaks}
          initialParvs={initialData.parvs}
        />
      </main>
      <Footer />
    </>
  );
}