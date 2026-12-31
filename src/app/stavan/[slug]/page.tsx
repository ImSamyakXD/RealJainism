export const revalidate = 3600;
export const dynamicParams = true;

import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { fetchStavanBySlug } from '@/lib/stavan';
import StavanReaderClient from './components/StavanReaderClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = await fetchStavanBySlug(slug);
  if (!entry) {
    return { title: 'Not Found — RealJainism' };
  }

  const fullTitle = entry.hindi_title
    ? `${entry.hindi_title} (${entry.title}) — RealJainism`
    : `${entry.title} — RealJainism`;

  return {
    title: fullTitle,
    description: entry.content.slice(0, 155).replace(/\n/g, ' '),
    alternates: {
      canonical: `/stavan/${entry.slug}`,
    },
    openGraph: entry.cover_image_url
      ? {
          title: fullTitle,
          images: [{ url: entry.cover_image_url }],
        }
      : undefined,
  };
}

export default async function StavanDetailPage({ params }: Props) {
  const { slug } = await params;
  const entry = await fetchStavanBySlug(slug);

  if (!entry) {
    notFound();
  }

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://realjainism.bot.cd').replace(/\/$/, '');
  const pageUrl = `${baseUrl}/stavan/${entry.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Stavan & Bhakti', item: `${baseUrl}/stavan` },
          { '@type': 'ListItem', position: 3, name: entry.hindi_title || entry.title, item: pageUrl },
        ],
      },
      {
        '@type': 'Article',
        headline: entry.hindi_title ? `${entry.hindi_title} (${entry.title})` : entry.title,
        description: entry.content.slice(0, 155).replace(/\n/g, ' '),
        inLanguage: entry.language || 'hi',
        mainEntityOfPage: pageUrl,
        ...(entry.author ? { author: { '@type': 'Person', name: entry.author } } : {}),
        ...(entry.cover_image_url ? { image: entry.cover_image_url } : {}),
        ...(entry.created_at ? { datePublished: entry.created_at } : {}),
        ...(entry.updated_at ? { dateModified: entry.updated_at } : {}),
        publisher: {
          '@type': 'Organization',
          name: 'RealJainism',
          url: baseUrl,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="min-h-screen pt-20 bg-background">
        <StavanReaderClient entry={entry} />
      </main>
      <Footer />
    </>
  );
}
