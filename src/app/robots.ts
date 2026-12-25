import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getBaseUrlForHost } from '@/lib/seo';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const hdrs = await headers();
  const baseUrl = getBaseUrlForHost(hdrs.get('host'));

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/go/', '/api/', '/spicy/api/', '/admin'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
