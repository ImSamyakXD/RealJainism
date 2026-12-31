import React from 'react';
import type { Metadata, Viewport } from 'next';
import dynamic from 'next/dynamic';
import { Plus_Jakarta_Sans, Noto_Sans_Devanagari, Yatra_One } from 'next/font/google';
import '../styles/tailwind.css';

const ChatWidget = dynamic(() => import('@/components/ChatWidget'));

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-devanagari',
  display: 'swap',
});

const yatraOne = Yatra_One({
  subsets: ['devanagari', 'latin'],
  weight: ['400'],
  variable: '--font-yatra-one',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://realjainism.bot.cd'),
  title: 'RealJainism — Daily Panchang, Wallpapers & Jain Community',
  description:
    'Your complete Jain spiritual companion. Daily panchang with tithi, kalyanak, sunrise-sunset, Jain wallpapers, ringtones, and community channels.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'RealJainism — Jain Panchang & Community',
    description: 'Daily Jain panchang, tirthankar kalyanaks, wallpapers and community.',
    images: [{ url: '/assets/images/app_logo.png', width: 1200, height: 630 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${notoDevanagari.variable} ${yatraOne.variable}`}>
      <body className={`${plusJakarta.className} ${notoDevanagari.variable} ${yatraOne.variable}`}>
        {children}
        <ChatWidget />

        <script type="module" async src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Frealjainis4589back.builtwithrocket.new&_be=https%3A%2F%2Fappanalytics.rocket.new&_v=0.1.19" />
        <script type="module" defer src="https://static.rocket.new/rocket-shot.js?v=0.0.2" /></body>
    </html>
  );
}
