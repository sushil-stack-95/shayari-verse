import type { Metadata } from 'next';
import { CLEAN_SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  alternates: { canonical: `${CLEAN_SITE_URL}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="prose prose-invert max-w-3xl mx-auto space-y-4 text-sm text-zinc-300 leading-relaxed">
      <h1 className="text-2xl font-bold text-white">Privacy Policy — Vibears.in</h1>
      <p>
        At Vibears.in, your privacy is important to us. We do not require user
        accounts or login to browse shayari or create photo cards and reels.
      </p>
      <h2 className="text-lg font-semibold text-white">Local Storage &amp; Media</h2>
      <p>
        Your saved favorites and language script preference (Hindi / Hinglish)
        are stored locally in your browser&apos;s <code>localStorage</code>.
        Photos uploaded into the Photo Card &amp; Reel Studio are processed 100%
        client-side on your device and are never uploaded to our servers.
      </p>
      <h2 className="text-lg font-semibold text-white">Advertising &amp; Cookies</h2>
      <p>
        We may use Google AdSense and standard analytics cookies to serve
        relevant ads and measure site traffic. You can manage cookie preferences
        in your browser settings.
      </p>
    </article>
  );
}
