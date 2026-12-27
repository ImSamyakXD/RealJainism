export const dynamic = 'force-dynamic';
export const revalidate = 0;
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

  return (
    <>
      <Header />
      <main className="min-h-screen pt-20 bg-background">
        <StavanReaderClient entry={entry} />
      </main>
      <Footer />
    </>
  );
}
