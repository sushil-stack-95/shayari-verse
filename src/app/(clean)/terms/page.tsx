import type { Metadata } from 'next';
import { CLEAN_SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Terms of Use',
  alternates: { canonical: `${CLEAN_SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-4 text-sm text-zinc-300 leading-relaxed">
      <h1 className="text-2xl font-bold text-white">Terms of Use — Vibears.in</h1>
      <p>
        All shayari, status lines, and photo/reel templates on Vibears.in are
        provided for personal, non-commercial sharing on WhatsApp, Instagram,
        and social media.
      </p>
      <p>
        Automated scraping or bulk redistribution of our database without
        permission is prohibited.
      </p>
    </article>
  );
}
