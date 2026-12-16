import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { FALLBACK_SHAYARIS } from '@/lib/fallback-data';

const INITIAL_VIEWS = FALLBACK_SHAYARIS.reduce(
  (sum, s) => sum + s.viewsCount,
  0
);

let memoryViews = INITIAL_VIEWS || 18420;

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ views: memoryViews });
  }

  try {
    const stat = await prisma.siteStat.findUnique({
      where: { key: 'page_views' },
    });
    return NextResponse.json({ views: stat?.count ?? memoryViews });
  } catch {
    return NextResponse.json({ views: memoryViews });
  }
}

export async function POST() {
  if (!process.env.DATABASE_URL) {
    memoryViews += 1;
    return NextResponse.json({ views: memoryViews });
  }

  try {
    const stat = await prisma.siteStat.upsert({
      where: { key: 'page_views' },
      update: { count: { increment: 1 } },
      create: { key: 'page_views', count: memoryViews + 1 },
    });
    return NextResponse.json({ views: stat.count });
  } catch {
    memoryViews += 1;
    return NextResponse.json({ views: memoryViews });
  }
}
