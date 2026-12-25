import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isSpicyHost } from './lib/seo';

export const config = {
  matcher: [
    '/((?!api|go/|_next/static|_next/image|bg/|images/|favicon.ico|robots.txt|sitemap.xml|ads.txt|.*\\.(?:png|jpg|jpeg|webp|svg|ico|txt)$).*)',
  ],
};

export function proxy(req: NextRequest) {
  const hostHeader = req.headers.get('host');
  const url = req.nextUrl.clone();
  const isSpicy = isSpicyHost(hostHeader);

  if (isSpicy) {
    if (url.pathname !== '/spicy' && !url.pathname.startsWith('/spicy/')) {
      url.pathname = `/spicy${url.pathname === '/' ? '' : url.pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // Main clean domain (vibears.in): block direct /spicy access to protect AdSense & SafeSearch
  if (!isSpicy && (url.pathname === '/spicy' || url.pathname.startsWith('/spicy/'))) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}
