import { MetadataRoute } from 'next';
import { fetchAllStavans } from '@/lib/stavan';
import { supabase } from '@/lib/supabase';
import tirthsFallback from '@/data/tirths-data.json';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://realjainism.bot.cd').replace(/\/$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/panchang`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/tirths`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/stavan`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/chaturmas`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/wallpapers`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/ringtones`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/chat`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/tirths/submit`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  // Fetch all published Stavan, Poojan, Stotra, Path, Aarti & Bhajan entries
  let stavanRoutes: MetadataRoute.Sitemap = [];
  try {
    const stavans = await fetchAllStavans(false);
    stavanRoutes = stavans.map((item) => ({
      url: `${base}/stavan/${item.slug}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : now,
      changeFrequency: 'monthly',
      priority: 0.8,
    }));
  } catch {
    // keep static and tirth routes if stavan fetch fails
  }

  // Fetch all published Tirths from Supabase + merge with fallback JSON (deduplicated by slug)
  const tirthMap = new Map<string, Date>();
  for (const t of tirthsFallback as Array<{ slug: string }>) {
    if (t.slug) tirthMap.set(t.slug, now);
  }

  try {
    const { data: sbTirths } = await supabase
      .from('tirths')
      .select('slug, updated_at')
      .eq('verification_status', 'published');

    if (Array.isArray(sbTirths)) {
      for (const t of sbTirths as Array<{ slug?: string; updated_at?: string }>) {
        if (t.slug) {
          tirthMap.set(t.slug, t.updated_at ? new Date(t.updated_at) : now);
        }
      }
    }
  } catch {
    // keep fallback tirths if Supabase is unreachable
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
