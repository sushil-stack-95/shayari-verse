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
  const item = await getShayariBySlug(slug, false);

  const text = item
    ? item.textHinglish
    : 'Hindi & Hinglish Shayari — Photo Card & Reel Studio';
  const mood = item?.mood || 'Shayari';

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
          background: 'linear-gradient(135deg, #09090f 0%, #2b0a1e 55%, #07070b 100%)',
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
              color: '#fda4af',
              background: 'rgba(244, 63, 94, 0.18)',
              padding: '8px 20px',
              borderRadius: '999px',
            }}
          >
            {mood} Shayari
          </span>
          <span style={{ fontSize: 26, fontWeight: 700, color: '#e4e4e7' }}>
            Vibears.in
          </span>
        </div>

        <div
          style={{
            fontSize: 38,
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
            color: '#a1a1aa',
            textAlign: 'center',
          }}
        >
          Create HD Photo Cards &amp; 9:16 WhatsApp Reels Free on vibears.in
        </div>
      </div>
    ),
    { ...size }
  );
}
