export const revalidate = 600;

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WallpapersClient from '@/app/wallpapers/components/WallpapersClient';
import { mediaSupabase } from '@/lib/supabase';

export const metadata = {
  title: 'Jain Wallpapers & Ringtones — RealJainism',
  description: 'Download beautiful Jain devotional wallpapers and ringtones. Free for personal use.',
  alternates: {
    canonical: '/wallpapers',
  },
};

async function getInitialWallpapers() {
  try {
    const { data, error } = await mediaSupabase
      .from('wallpapers')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        url: (item.image_url || item.url || '').trim(),
        width: item.width || 1080,
        height: item.height || 1920,
        format: item.format || 'HD JPG',
        downloads: item.downloads || 0,
      }));
    }
  } catch {
    // fallback in client
  }
  return undefined;
}

export default async function WallpapersPage() {
  const initialWallpapers = await getInitialWallpapers();

  return (
    <>
      <Header />
      <main className="min-h-screen pt-20">
        <WallpapersClient initialWallpapers={initialWallpapers} />
      </main>
      <Footer />
    </>
  );
}