import { mediaSupabase } from '@/lib/supabase';
import fallbackEntries from '@/data/stavan-bhajan-stotra.json';

export type StavanCategory = 'stuti' | 'path' | 'stotra' | 'poojan' | 'aarti' | 'bhajan' | 'others';

export interface StavanEntry {
  id: string;
  slug: string;
  title: string;
  hindi_title?: string;
  category: StavanCategory;
  language: string;
  author?: string;
  cover_image_url?: string;
  content: string;
  meaning?: string;
  youtube_url?: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export const STAVAN_CATEGORIES: { label: string; hindiLabel: string; value: 'all' | StavanCategory }[] = [
  { label: 'All', hindiLabel: 'सभी', value: 'all' },
  { label: 'Stuti', hindiLabel: 'स्तुति', value: 'stuti' },
  { label: 'Path', hindiLabel: 'पाठ', value: 'path' },
  { label: 'Stotra', hindiLabel: 'स्तोत्र', value: 'stotra' },
  { label: 'Poojan', hindiLabel: 'पूजन', value: 'poojan' },
  { label: 'Aarti', hindiLabel: 'आरती', value: 'aarti' },
  { label: 'Bhajan', hindiLabel: 'भजन', value: 'bhajan' },
  { label: 'Others', hindiLabel: 'अन्य', value: 'others' },
];

export function normalizeCategory(raw?: string): StavanCategory {
  const val = (raw || '').toLowerCase().trim();
  if (
    val === 'stuti' ||
    val === 'path' ||
    val === 'stotra' ||
    val === 'poojan' ||
    val === 'aarti' ||
    val === 'bhajan' ||
    val === 'others'
  ) {
    return val;
  }
  return 'others';
}

export function slugifyStavan(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return cleaned || `stavan-${Date.now()}`;
}

export function getYoutubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/live/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
    }

    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}?rel=0`;
    }
  } catch {
    // fallback regex for bare/partial URLs
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{6,20})/);
    if (match?.[1]) {
      return `https://www.youtube.com/embed/${match[1]}?rel=0`;
    }
  }
  return null;
}

function getFallbackEntries(includeContent = true): StavanEntry[] {
  return (fallbackEntries as any[]).map((item) => ({
    id: item.id || 'navkar-mantra',
    slug: item.slug || item.id || 'navkar-mantra',
    title: item.title || 'Navkar Mantra',
    hindi_title: item.hindi_title || '',
    category: normalizeCategory(item.category || item.type),
    language: item.language || 'Prakrit',
    author: item.author || '',
    cover_image_url: item.cover_image_url || '',
    content: includeContent ? item.content || item.lyrics || '' : '',
    meaning: includeContent ? item.meaning || '' : '',
    youtube_url: item.youtube_url || '',
    is_published: true,
  }));
}

export async function fetchAllStavanSummaries(includeDrafts = false): Promise<StavanEntry[]> {
  try {
    let query = mediaSupabase
      .from('stavan_bhakti')
      .select(
        'id, slug, title, hindi_title, category, language, author, cover_image_url, youtube_url, is_published, created_at, updated_at'
      )
      .order('created_at', { ascending: false });

    if (!includeDrafts) {
      query = query.eq('is_published', true);
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row: any) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        hindi_title: row.hindi_title || '',
        category: normalizeCategory(row.category),
        language: row.language || 'Hindi',
        author: row.author || '',
        cover_image_url: (row.cover_image_url || '').trim(),
        content: '',
        meaning: '',
        youtube_url: (row.youtube_url || '').trim(),
        is_published: row.is_published !== false,
        created_at: row.created_at,
        updated_at: row.updated_at,
      }));
    }
  } catch {
    // fallback below
  }

  return getFallbackEntries(false);
}

export async function fetchAllStavans(includeDrafts = false): Promise<StavanEntry[]> {
  try {
    let query = mediaSupabase
      .from('stavan_bhakti')
      .select('*')
      .order('created_at', { ascending: false });

    if (!includeDrafts) {
      query = query.eq('is_published', true);
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row: any) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        hindi_title: row.hindi_title || '',
        category: normalizeCategory(row.category),
        language: row.language || 'Hindi',
        author: row.author || '',
        cover_image_url: (row.cover_image_url || '').trim(),
        content: row.content || '',
        meaning: row.meaning || '',
        youtube_url: (row.youtube_url || '').trim(),
        is_published: row.is_published !== false,
        created_at: row.created_at,
        updated_at: row.updated_at,
      }));
    }
  } catch {
    // fallback below
  }

  return getFallbackEntries();
}

export async function fetchStavanBySlug(slug: string): Promise<StavanEntry | null> {
  try {
    const { data, error } = await mediaSupabase
      .from('stavan_bhakti')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (!error && data) {
      return {
        id: data.id,
        slug: data.slug,
        title: data.title,
        hindi_title: data.hindi_title || '',
        category: normalizeCategory(data.category),
        language: data.language || 'Hindi',
        author: data.author || '',
        cover_image_url: (data.cover_image_url || '').trim(),
        content: data.content || '',
        meaning: data.meaning || '',
        youtube_url: (data.youtube_url || '').trim(),
        is_published: data.is_published !== false,
        created_at: data.created_at,
        updated_at: data.updated_at,
      };
    }
  } catch {
    // fallback below
  }

  return getFallbackEntries().find((item) => item.slug === slug) || null;
}
