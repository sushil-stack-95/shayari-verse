import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const BASE_PAGE_VIEWS = 1000;

let memoryViews = BASE_PAGE_VIEWS;

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ views: memoryViews });
  }

  try {
    const stat = await prisma.siteStat.findUnique({
      where: { key: 'page_views' },
    });
    return NextResponse.json({ views: stat?.count ?? BASE_PAGE_VIEWS });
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
      create: { key: 'page_views', count: BASE_PAGE_VIEWS + 1 },
    });
    return NextResponse.json({ views: stat.count });
  } catch {
    memoryViews += 1;
    return NextResponse.json({ views: memoryViews });
  }
}
