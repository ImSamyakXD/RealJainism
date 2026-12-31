export const revalidate = 600;

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import TirthsClient from './components/TirthsClient';
import { supabase } from '@/lib/supabase';
import tirthsFallback from '@/data/tirths-data.json';

export const metadata = {
  title: 'Jain Tirth & Temple Directory — RealJainism',
  description: 'Explore verified Jain pilgrimage sites across India — Siddh Kshetras, Atishay Kshetras, and historic temple complexes with maps, darshan timings, and travel guides.',
  alternates: {
    canonical: '/tirths',
  },
};

async function getInitialTirths() {
  try {
    const { data, error } = await supabase
      .from('tirths')
      .select(
        'id, slug, name, hindi_name, tirth_type, tradition, state, district, city, description, cover_image_url, moolnayak_details, latitude, longitude, google_maps_url, verification_status'
      )
      .eq('verification_status', 'published')
      .order('name', { ascending: true });

    if (!error && Array.isArray(data) && data.length > 0) {
      const digambaraOnly = data.filter(
        (t: any) => !t.tradition || t.tradition.toLowerCase().includes('digambar')
      );
      const cleaned = digambaraOnly.map((item: any) => {
        let cover = (item.cover_image_url || '').trim();
        if (cover.includes('Banda%20Munisuvratnath%20Mandir.png')) {
          cover = cover.replace('Banda%20Munisuvratnath%20Mandir.png', 'Banda%20Munisuvratnath%20Mandir.jpg');
        }
        return { ...item, cover_image_url: cover };
      });
      if (cleaned.length > 0) return cleaned;
    }
  } catch {
    // fallback below
  }
  return tirthsFallback as any[];
}

export default async function TirthsPage() {
  const initialTirths = await getInitialTirths();

  return (
    <>
      <Header />
      <main className="min-h-screen pt-20 bg-background">
        <TirthsClient initialTirths={initialTirths} />
      </main>
      <Footer />
    </>
  );
}
