import type { Metadata } from 'next';
import { CLEAN_SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact Us',
  alternates: { canonical: `${CLEAN_SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-4 text-sm text-zinc-300 leading-relaxed">
      <h1 className="text-2xl font-bold text-white">Contact Vibears.in</h1>
      <p>
        For feedback, DMCA takedowns, or partnership inquiries, please reach out
        at <span className="text-rose-400 font-medium">support@vibears.in</span>.
      </p>
    </article>
  );
}
