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
  return (
    <>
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