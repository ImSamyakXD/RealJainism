import React from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSection from '@/app/components/HeroSection';
import ScrollRevealInit from '@/app/components/ScrollRevealInit';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

const FeaturesSection = dynamic(() => import('@/app/components/FeaturesSection'));
const CommunitySection = dynamic(() => import('@/app/components/CommunitySection'));
const ContactSection = dynamic(() => import('@/app/components/ContactSection'));
const WhatsappPopup = dynamic(() => import('@/app/components/WhatsappPopup'));

export default function HomePage() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://realjainism.bot.cd').replace(/\/$/, '');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: 'RealJainism',
        url: baseUrl,
        logo: `${baseUrl}/assets/images/app_logo.png`,
        sameAs: [
          'https://www.instagram.com/real__jainism/',
          'https://t.me/real_jainism',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: 'RealJainism',
        description:
          'Daily Jain panchang with tithi, kalyanak, sunrise-sunset, Jain tirth directory, stavan, wallpapers, and ringtones.',
        publisher: { '@id': `${baseUrl}/#organization` },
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
      <main>
        <HeroSection />
        <FeaturesSection />
        <CommunitySection />
        <ContactSection />
      </main>
      <Footer />
      <ScrollRevealInit />
      <WhatsappPopup />
    </>
  );
}