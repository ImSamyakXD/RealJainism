export const revalidate = 600;

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StavanClient from '@/app/stavan/components/StavanClient';
import { fetchAllStavanSummaries } from '@/lib/stavan';

export const metadata = {
  title: 'Stavan & Bhakti — Stuti, Path, Stotra, Poojan, Aarti & Bhajan | RealJainism',
  description:
    'Read and recite Jain Stuti, Path, Stotra, Poojan, Aarti, Bhajan, and Bhakti in Hindi and English with devotional videos and meanings.',
  alternates: {
    canonical: '/stavan',
  },
};

export default async function StavanPage() {
  const initialEntries = await fetchAllStavanSummaries(false);

  return (
    <>
      <Header />
      <main className="min-h-screen pt-20 bg-background">
        <StavanClient initialEntries={initialEntries} />
      </main>
      <Footer />
    </>
  );
}
