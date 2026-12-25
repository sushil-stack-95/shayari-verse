import type { Metadata } from 'next';
import {
  Geist,
  Kalam,
  Noto_Nastaliq_Urdu,
  Noto_Sans_Devanagari,
  Noto_Sans_Gurmukhi,
  Poppins,
  Tiro_Devanagari_Hindi,
} from 'next/font/google';
import './globals.css';
import { CLEAN_SITE_URL, SITE_NAME } from '@/lib/seo';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: '--font-devanagari',
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
});

const notoGurmukhi = Noto_Sans_Gurmukhi({
  variable: '--font-gurmukhi',
  subsets: ['gurmukhi'],
  weight: ['400', '600', '700'],
});

const notoUrdu = Noto_Nastaliq_Urdu({
  variable: '--font-urdu',
  subsets: ['arabic'],
  weight: ['400', '700'],
});

const kalamFont = Kalam({
  variable: '--font-kalam',
  subsets: ['devanagari', 'latin'],
  weight: ['400', '700'],
});

const tiroHindi = Tiro_Devanagari_Hindi({
  variable: '--font-tiro',
  subsets: ['devanagari', 'latin'],
  weight: ['400'],
});

const poppinsFont = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL(CLEAN_SITE_URL),
  title: {
    default: `${SITE_NAME} — Hindi & Hinglish Shayari, Photo Card & 9:16 Reel Studio`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Read 2-line heart touching, love, sad, royal attitude & couple shayari in Hindi & Hinglish. Create HD WhatsApp status photo cards & 9:16 Instagram Reels free.',
  keywords: [
    'hindi shayari',
    'hinglish shayari',
    '2 line shayari',
    'love shayari in hindi',
    'sad shayari status',
    'attitude shayari',
    'shayari photo card maker',
    'shayari reel maker',
    'vibears',
  ],
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="hi"
      className={`${geistSans.variable} ${notoDevanagari.variable} ${notoGurmukhi.variable} ${notoUrdu.variable} ${kalamFont.variable} ${tiroHindi.variable} ${poppinsFont.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#06060a] text-zinc-100 flex flex-col selection:bg-rose-500/30 selection:text-rose-200">
        {children}
      </body>
    </html>
  );
}
