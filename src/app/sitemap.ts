import { MetadataRoute } from 'next';
import { fetchAllStavanSummaries } from '@/lib/stavan';
import { supabase } from '@/lib/supabase';
import tirthsFallback from '@/data/tirths-data.json';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://realjainism.bot.cd').replace(/\/$/, '');
  const fallbackDate = new Date('2026-12-27T00:00:00Z');

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/panchang`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/tirths`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/stavan`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/chaturmas`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/wallpapers`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/ringtones`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/chat`, changeFrequency: 'weekly', priority: 0.7 },
  ];

  // Fetch all published Stavan, Poojan, Stotra, Path, Aarti & Bhajan entries
  let stavanRoutes: MetadataRoute.Sitemap = [];
  try {
    const stavans = await fetchAllStavanSummaries(false);
    stavanRoutes = stavans.map((item) => ({
      url: `${base}/stavan/${item.slug}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : fallbackDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    }));
  } catch {
    // keep static and tirth routes if stavan fetch fails
  }

  // Fetch all published Tirths from Supabase + merge with fallback JSON (deduplicated by slug)
  const tirthMap = new Map<string, Date>();
  for (const t of tirthsFallback as Array<{ slug?: string; name?: string; tradition?: string }>) {
    if (t.slug && t.name && (!t.tradition || t.tradition.toLowerCase().includes('digambar'))) {
      tirthMap.set(t.slug, fallbackDate);
    }
  }

  try {
    const { data: sbTirths } = await supabase
      .from('tirths')
      .select('slug, updated_at, tradition')
      .eq('verification_status', 'published');

    if (Array.isArray(sbTirths)) {
      for (const t of sbTirths as Array<{ slug?: string; updated_at?: string; tradition?: string }>) {
        if (t.slug && (!t.tradition || t.tradition.toLowerCase().includes('digambar'))) {
          tirthMap.set(t.slug, t.updated_at ? new Date(t.updated_at) : fallbackDate);
        }
      }
    }
  } catch {
    // keep fallback tirths if Supabase is unreachable
  }

  // Exclude any soft-deleted entries from tirths-custom.json
  try {
    const fs = await import('fs/promises');
    const path = await import('path');
    const customPath = path.join(process.cwd(), 'src', 'data', 'tirths-custom.json');
    const raw = await fs.readFile(customPath, 'utf8');
    const customData = JSON.parse(raw) as Record<string, { _deleted?: boolean }>;
    for (const [slug, val] of Object.entries(customData)) {
      if (val?._deleted) tirthMap.delete(slug);
    }
  } catch {
    // ignore if custom file not present
  }

  const tirthRoutes: MetadataRoute.Sitemap = Array.from(tirthMap.entries()).map(
    ([slug, lastModified]) => ({
      url: `${base}/tirths/${slug}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  );

  return [...staticRoutes, ...stavanRoutes, ...tirthRoutes];
}
