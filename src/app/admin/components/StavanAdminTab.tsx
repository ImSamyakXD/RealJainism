'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import { STAVAN_CATEGORIES, StavanCategory, StavanEntry, slugifyStavan } from '@/lib/stavan';

interface Props {
  showToast: (text: string, type?: 'success' | 'error') => void;
  handleFileUpload: (
    file: File,
    folder: 'wallpapers' | 'ringtones' | 'tirths' | 'events' | 'stavan'
  ) => Promise<string | null>;
}

export default function StavanAdminTab({ showToast, handleFileUpload }: Props) {
  const [items, setItems] = useState<StavanEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [hindiTitle, setHindiTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<StavanCategory>('stuti');
  const [language, setLanguage] = useState('Hindi');
  const [author, setAuthor] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [content, setContent] = useState('');
  const [meaning, setMeaning] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const loadStavans = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stavan?includeDrafts=true', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } catch {
      showToast('Failed to load Stavan & Bhakti entries', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStavans();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setHindiTitle('');
    setSlug('');
    setSlugTouched(false);
    setCategory('stuti');
    setLanguage('Hindi');
    setAuthor('');
    setCoverImageUrl('');
    setYoutubeUrl('');
    setContent('');
    setMeaning('');
    setIsPublished(true);
  };

  const handleEdit = (item: StavanEntry) => {
    setEditingId(item.id);
    setTitle(item.title);
    setHindiTitle(item.hindi_title || '');
    setSlug(item.slug);
    setSlugTouched(true);
    setCategory(item.category);
    setLanguage(item.language || 'Hindi');
    setAuthor(item.author || '');
    setCoverImageUrl(item.cover_image_url || '');
    setYoutubeUrl(item.youtube_url || '');
    setContent(item.content || '');
    setMeaning(item.meaning || '');
    setIsPublished(item.is_published !== false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched && !editingId) {
      setSlug(val.trim() ? slugifyStavan(val) : '');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Title and Lyrics/Text content are required', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/stavan', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId || undefined,
          title: title.trim(),
          hindi_title: hindiTitle.trim(),
          slug: slug.trim() || slugifyStavan(title),
          category,
          language,
          author: author.trim(),
          cover_image_url: coverImageUrl.trim(),
          youtube_url: youtubeUrl.trim(),
          content: content.trim(),
          meaning: meaning.trim(),
          is_published: isPublished,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast(editingId ? 'Stavan & Bhakti updated!' : 'Published live to /stavan!');
        resetForm();
        loadStavans();
      } else {
        showToast(data.error || 'Failed to save entry', 'error');
      }
    } catch {
      showToast('Network error while saving', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!confirm(`Delete "${itemTitle}" permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/stavan?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('Entry deleted');
        setItems((prev) => prev.filter((item) => item.id !== id));
        if (editingId === id) resetForm();
      } else {
        showToast('Failed to delete entry', 'error');
      }
    } catch {
      showToast('Network error while deleting', 'error');
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterCat !== 'all' && item.category !== filterCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.hindi_title || '').toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        (item.author || '').toLowerCase().includes(q)
      );
    });
  }, [items, filterCat, search]);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Add / Edit Form */}
      <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-black text-foreground">
              {editingId ? 'Edit Stavan & Bhakti' : 'Add New Stavan, Stuti, Path, Stotra, Poojan, Aarti or Bhajan'}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Saves directly to Supabase and creates a dedicated <code className="text-primary">/stavan/slug</code> page.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl border border-border text-xs font-bold hover:bg-muted"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
                Title (English / Main) *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Bhaktamar Stotra"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
                Hindi Title (Optional)
              </label>
              <input
                type="text"
                value={hindiTitle}
                onChange={(e) => setHindiTitle(e.target.value)}
                placeholder="e.g. भक्तामर स्तोत्र"
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
                URL Slug (/stavan/...)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="bhaktamar-stotra"
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
                  Section / Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as StavanCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
                >
                  {STAVAN_CATEGORIES.filter((c) => c.value !== 'all').map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label} ({cat.hindiLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
                >
                  <option value="Hindi">Hindi</option>
                  <option value="English">English</option>
                  <option value="Both">Both (Hindi + English)</option>
                  <option value="Sanskrit">Sanskrit</option>
                  <option value="Prakrit">Prakrit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
                Author / Rachayita (Optional)
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Acharya Manatunga"
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
                YouTube Video URL (Optional — Embedded at Bottom)
              </label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Optional Cover Image Upload or URL */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
              Cover Image (Optional)
            </label>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <label className="px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs font-bold cursor-pointer hover:bg-primary/20 transition-colors flex items-center gap-2 whitespace-nowrap">
                <Icon name="PhotoIcon" size={16} />
                <span>{uploadingCover ? 'Uploading...' : 'Upload Cover Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingCover}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingCover(true);
                    const url = await handleFileUpload(file, 'stavan');
                    if (url) {
                      setCoverImageUrl(url);
                      showToast('Cover image uploaded!');
                    }
                    setUploadingCover(false);
                    e.target.value = '';
                  }}
                />
              </label>
              <input
                type="url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="Or paste cover image URL (optional)..."
                className="flex-1 w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs focus:outline-none focus:border-primary"
              />
              {coverImageUrl && (
                <img
                  src={coverImageUrl}
                  alt="Cover preview"
                  className="w-16 h-11 object-cover rounded-lg border border-border"
                />
              )}
            </div>
          </div>

          {/* Lyrics / Text Content */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
              Full Text / Lyrics (Hindi or English) *
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              required
              placeholder="Paste Hindi or English Stuti / Path / Stotra / Poojan / Aarti / Bhajan text here..."
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm leading-relaxed focus:outline-none focus:border-primary"
            />
          </div>

          {/* Optional Meaning */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-muted-foreground mb-1.5">
              Meaning / भावार्थ (Optional)
            </label>
            <textarea
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              rows={3}
              placeholder="Optional meaning or explanation..."
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-xs leading-relaxed focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="rounded border-border"
              />
              <span>Publish immediately on website</span>
            </label>

            <button
              type="submit"
              disabled={saving || uploadingCover}
              className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider hover:bg-accent disabled:opacity-50 transition-all flex items-center gap-2"
            >
              <Icon name="CheckCircleIcon" size={16} />
              <span>{saving ? 'Saving...' : editingId ? 'Update Entry' : 'Publish Entry'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Entries List */}
      <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-base font-black text-foreground">
            Published &amp; Draft Entries ({filteredItems.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search entries..."
              className="px-3.5 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary"
            />
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-3 py-2 rounded-xl bg-background border border-border text-xs focus:outline-none focus:border-primary"
            >
              {STAVAN_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="text-xs text-muted-foreground py-8 text-center">Loading entries...</p>
        ) : filteredItems.length === 0 ? (
          <p className="text-xs text-muted-foreground py-8 text-center">No entries found.</p>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-background border border-border"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.cover_image_url && (
                    <img
                      src={item.cover_image_url}
                      alt={item.title}
                      className="w-12 h-12 rounded-xl object-cover border border-border flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-black uppercase">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        {item.language}
                      </span>
                      {!item.is_published && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500 text-[10px] font-bold">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-black text-foreground truncate">
                      {item.hindi_title ? `${item.hindi_title} · ${item.title}` : item.title}
                    </p>
                    <p className="text-[11px] font-mono text-muted-foreground truncate">
                      /stavan/{item.slug}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href={`/stavan/${item.slug}`}
                    target="_blank"
                    className="px-3 py-1.5 rounded-xl border border-border text-xs font-bold hover:border-primary/50"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="px-3 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.title)}
                    className="px-3 py-1.5 rounded-xl bg-destructive/10 text-destructive text-xs font-bold hover:bg-destructive/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
