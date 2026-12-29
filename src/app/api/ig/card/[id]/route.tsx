import { ImageResponse } from 'next/og';
import { prisma } from '@/lib/prisma';
import { FALLBACK_SHAYARIS } from '@/lib/fallback-data';
import { CLEAN_HOSTNAME, SPICY_HOSTNAME } from '@/lib/seo';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numId = Number(id);

  let shayari:
    | {
        textHindi: string;
        textHinglish: string;
        mood: string;
        isAdult: boolean;
      }
    | null = null;

  if (Number.isInteger(numId) && numId > 0 && process.env.DATABASE_URL) {
    try {
      const row = await prisma.shayari.findUnique({
        where: { id: numId },
        select: { textHindi: true, textHinglish: true, mood: true, isAdult: true },
      });
      if (row) shayari = row;
    } catch {
      // Fallback below
    }
  }

  if (!shayari) {
    const fb = FALLBACK_SHAYARIS.find((s) => s.id === numId) || FALLBACK_SHAYARIS[0];
    shayari = {
      textHindi: fb.textHindi,
      textHinglish: fb.textHinglish,
      mood: fb.mood,
      isAdult: fb.isAdult,
    };
  }

  const bg = shayari.isAdult
    ? 'linear-gradient(145deg, #2b0614 0%, #0a0408 55%, #3d091d 100%)'
    : 'linear-gradient(145deg, #1b1130 0%, #090910 55%, #2b1024 100%)';

  return new ImageResponse(
    (
      <div
        style={{
          width: '1080px',
          height: '1350px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '96px 84px',
          background: bg,
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            padding: '14px 36px',
            borderRadius: '999px',
            border: '2px solid rgba(251, 113, 133, 0.5)',
            background: 'rgba(244, 63, 94, 0.16)',
            color: '#fda4af',
            fontSize: '30px',
            fontWeight: 700,
          }}
        >
          {shayari.mood}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '40px',
          }}
        >
          <div
            style={{
              fontSize: '50px',
              fontWeight: 700,
              lineHeight: 1.45,
              whiteSpace: 'pre-wrap',
              color: '#ffffff',
            }}
          >
            {shayari.textHindi}
          </div>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 500,
              lineHeight: 1.45,
              whiteSpace: 'pre-wrap',
              color: '#cbd5e1',
            }}
          >
            {shayari.textHinglish}
          </div>
        </div>

        <div
          style={{
            fontSize: '30px',
            fontWeight: 700,
            color: '#fbbf24',
          }}
        >
          {shayari.isAdult ? SPICY_HOSTNAME : CLEAN_HOSTNAME}
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
    }
  );
}
