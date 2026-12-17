import { ImageResponse } from 'next/og';
import { getShayariBySlug } from '@/lib/data';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getShayariBySlug(slug, true);

  const text = item
    ? item.textHinglish
    : 'SpicyShayari (18+) — Bold Hindi & Hinglish Shayari';
  const mood = item?.mood || '18+ Spicy';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #1f040b 0%, #5e0a23 55%, #0a0306 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: '#fecdd3',
              background: 'rgba(225, 29, 72, 0.25)',
              padding: '8px 20px',
              borderRadius: '999px',
            }}
          >
            {mood} (18+)
          </span>
          <span style={{ fontSize: 26, fontWeight: 700, color: '#fda4af' }}>
            spicyshayari.vibears.in
          </span>
        </div>

        <div
          style={{
            fontSize: 36,
            fontWeight: 700,
            lineHeight: 1.45,
            whiteSpace: 'pre-wrap',
            textAlign: 'center',
            margin: 'auto 0',
            padding: '0 40px',
            wordBreak: 'break-word',
          }}
        >
          {text}
        </div>

        <div
          style={{
            fontSize: 22,
            color: '#fda4af',
            textAlign: 'center',
          }}
        >
          Create HD Photo Cards &amp; 9:16 Reels on spicyshayari.vibears.in
        </div>
      </div>
    ),
    { ...size }
  );
}
