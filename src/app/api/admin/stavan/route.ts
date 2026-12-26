import { NextResponse } from 'next/server';
import { mediaSupabaseAdmin } from '@/lib/supabase';
import { fetchAllStavans, normalizeCategory, slugifyStavan } from '@/lib/stavan';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeDrafts = searchParams.get('includeDrafts') === 'true';
    const category = searchParams.get('category');

    let items = await fetchAllStavans(includeDrafts);
    if (category && category !== 'all') {
      items = items.filter((item) => item.category === category);
    }

    return NextResponse.json(items);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const title = (body.title || '').trim();
    const content = (body.content || body.lyrics || '').trim();

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and lyrics/text content are required' },
        { status: 400 }
      );
    }

    const slug = body.slug?.trim() ? slugifyStavan(body.slug) : slugifyStavan(title);
    const payload = {
      slug,
      title,
      hindi_title: (body.hindi_title || '').trim(),
      category: normalizeCategory(body.category),
      language: (body.language || 'Hindi').trim(),
      author: (body.author || '').trim(),
      cover_image_url: (body.cover_image_url || '').trim(),
      content,
      meaning: (body.meaning || '').trim(),
      youtube_url: (body.youtube_url || '').trim(),
      is_published: body.is_published !== false,
    };

    const { data, error } = await mediaSupabaseAdmin
      .from('stavan_bhakti')
      .insert([payload])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, item: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body.id && !body.slug) {
      return NextResponse.json({ error: 'ID or slug is required' }, { status: 400 });
    }

    const updatePayload: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (body.title !== undefined) updatePayload.title = body.title.trim();
    if (body.hindi_title !== undefined) updatePayload.hindi_title = body.hindi_title.trim();
    if (body.slug !== undefined && body.slug.trim()) updatePayload.slug = slugifyStavan(body.slug);
    if (body.category !== undefined) updatePayload.category = normalizeCategory(body.category);
    if (body.language !== undefined) updatePayload.language = body.language.trim();
    if (body.author !== undefined) updatePayload.author = body.author.trim();
    if (body.cover_image_url !== undefined) updatePayload.cover_image_url = body.cover_image_url.trim();
    if (body.content !== undefined) updatePayload.content = body.content.trim();
    if (body.meaning !== undefined) updatePayload.meaning = body.meaning.trim();
    if (body.youtube_url !== undefined) updatePayload.youtube_url = body.youtube_url.trim();
    if (body.is_published !== undefined) updatePayload.is_published = Boolean(body.is_published);

    let query = mediaSupabaseAdmin.from('stavan_bhakti').update(updatePayload);
    query = body.id ? query.eq('id', body.id) : query.eq('slug', body.slug);

    const { data, error } = await query.select().single();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, item: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const slug = searchParams.get('slug');

    if (!id && !slug) {
      return NextResponse.json({ error: 'ID or slug is required' }, { status: 400 });
    }

    let query = mediaSupabaseAdmin.from('stavan_bhakti').delete();
    query = id ? query.eq('id', id) : query.eq('slug', slug!);

    const { error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
