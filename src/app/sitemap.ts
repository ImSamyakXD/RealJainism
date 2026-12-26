import { MetadataRoute } from 'next';
import { fetchAllStavans } from '@/lib/stavan';
import tirthsFallback from '@/data/tirths-data.json';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://realjainism.bot.cd').replace(/\/$/, '');

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${base}/tirths`, lastModified: new Date(), priority: 0.9 },
    { url: `${base}/stavan`, lastModified: new Date(), priority: 0.9 },
    { url: `${base}/panchang`, lastModified: new Date(), priority: 0.8 },
    { url: `${base}/chaturmas`, lastModified: new Date(), priority: 0.8 },
    { url: `${base}/wallpapers`, lastModified: new Date(), priority: 0.8 },
    { url: `${base}/ringtones`, lastModified: new Date(), priority: 0.8 },
    { url: `${base}/chat`, lastModified: new Date(), priority: 0.7 },
  ];

  const stavans = await fetchAllStavans(false);
  const stavanRoutes: MetadataRoute.Sitemap = stavans.map((item) => ({
    url: `${base}/stavan/${item.slug}`,
    lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
    priority: 0.8,
  }));

  const tirthRoutes: MetadataRoute.Sitemap = (tirthsFallback as Array<{ slug: string }>).map(
    (t) => ({
      url: `${base}/tirths/${t.slug}`,
      lastModified: new Date(),
      priority: 0.7,
    })
  );

  return [...staticRoutes, ...stavanRoutes, ...tirthRoutes];
}
