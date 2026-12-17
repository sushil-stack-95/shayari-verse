import { NextResponse, connection } from 'next/server';
import { prisma } from '@/lib/prisma';

let memoryShowSpicyLink =
  process.env.NEXT_PUBLIC_HIDE_SPICY_LINK !== 'true';

export async function GET() {
  await connection();
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ showSpicyLink: memoryShowSpicyLink });
  }

  try {
    const stat = await prisma.siteStat.findUnique({
      where: { key: 'show_spicy_link' },
    });
    const showSpicyLink =
      stat !== null
        ? stat.count === 1
        : process.env.NEXT_PUBLIC_HIDE_SPICY_LINK !== 'true';
    return NextResponse.json({ showSpicyLink });
  } catch {
    return NextResponse.json({ showSpicyLink: memoryShowSpicyLink });
  }
}

export function setMemoryShowSpicyLink(val: boolean) {
  memoryShowSpicyLink = val;
}
