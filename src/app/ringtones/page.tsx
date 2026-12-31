export const revalidate = 600;

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RingtonesClient from './components/RingtonesClient';
import { mediaSupabase } from '@/lib/supabase';

export const metadata = {
  title: 'Jain Devotional Ringtones & Mantras — RealJainism',
  description: 'Download peaceful Jain ringtones, Navkar Mantra tunes, Bhaktamar Stotra chimes, and temple bells for personal use.',
  alternates: {
    canonical: '/ringtones',
  },
};

async function getInitialRingtones() {
  try {
    const { data, error } = await mediaSupabase
      .from('ringtones')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((item: any) => ({
        id: item.id,
        name: (item.name || 'Jain Ringtone').replace(/^\n/, ''),
        artist: item.artist || 'Jain Stavan',
        duration: item.duration || '1:00',
        audioUrl: (item.audio_url || item.audioUrl || '').trim(),
        downloads: item.downloads || 0,
      }));
    }
  } catch {
    // fallback in client
  }
  return undefined;
}

export default async function RingtonesPage() {
  const initialRingtones = await getInitialRingtones();

  return (
    <>
      <Header />
      <main className="min-h-screen pt-20 bg-background">
        <RingtonesClient initialRingtones={initialRingtones} />
      </main>
      <Footer />
    </>
  );
}
