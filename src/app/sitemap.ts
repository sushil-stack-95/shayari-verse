import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getCategories, getShayaris } from '@/lib/data';
import { getBaseUrlForHost, isSpicyHost } from '@/lib/seo';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hdrs = await headers();
  const host = hdrs.get('host');
  const isAdult = isSpicyHost(host);
  const baseUrl = getBaseUrlForHost(host);

  const [categories, shayaris] = await Promise.all([
    getCategories(isAdult),
    getShayaris({ isAdult, limit: 50000 }),
  ]);

  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
  ];

  for (const cat of categories) {
    entries.push({
      url: `${baseUrl}/${cat.slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    });
  }

  for (const l of SUPPORTED_LANGUAGES) {
    if (l.code === 'hi') continue;
    entries.push({
      url: `${baseUrl}/l/${l.code}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  for (const shayari of shayaris) {
    entries.push({
      url: `${baseUrl}/shayari/${shayari.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  return entries;
}
