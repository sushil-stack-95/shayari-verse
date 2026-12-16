import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function syncPexelsCategory(query: string) {
  if (!process.env.PEXELS_API_KEY) {
    throw new Error('PEXELS_API_KEY is not configured');
  }

  const res = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=30`,
    { headers: { Authorization: process.env.PEXELS_API_KEY } }
  );

  if (!res.ok) {
    throw new Error(`Pexels API error: ${res.status}`);
  }

  const data = (await res.json()) as {
    photos?: Array<{ src: { large2x: string }; photographer: string }>;
  };

  const records = (data.photos || []).map((photo) => ({
    query,
    mediaType: 'IMAGE',
    source: 'PEXELS',
    url: photo.src.large2x,
    author: photo.photographer,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  }));

  await prisma.$transaction([
    prisma.stockMediaCache.deleteMany({
      where: { query, source: 'PEXELS', mediaType: 'IMAGE' },
    }),
    prisma.stockMediaCache.createMany({ data: records }),
  ]);

  console.log(`[StockSync] Cached ${records.length} Pexels images for "${query}"`);
}
