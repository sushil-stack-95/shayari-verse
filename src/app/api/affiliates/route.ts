import { NextResponse } from 'next/server';
import { getAllActiveProducts } from '@/lib/affiliates';

export async function GET() {
  const products = await getAllActiveProducts();
  return NextResponse.json(
    { products },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
