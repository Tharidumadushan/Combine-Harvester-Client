import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware({
  locales: ['en', 'si'],
  defaultLocale: 'en'
});

export default function middleware(request: NextRequest) {
  const isLoggedIn = request.cookies.get('isLoggedIn')?.value;
  const { pathname } = request.nextUrl;

  const localeMatch = pathname.match(/^\/(en|si)/);
  const locale = localeMatch ? localeMatch[1] : 'en';

  const protectedRoutes = ['/dashboard', '/account', '/settings'];

  const isProtected = protectedRoutes.some(route =>
    pathname.startsWith(`/${locale}${route}`)
  );

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/${locale}/login`, request.url)
    );
  }

  if (pathname.startsWith(`/${locale}/login`) && isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/${locale}/dashboard`, request.url)
    );
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/',
    '/(en|si)/:path*',
    '/((?!api|_next|_vercel|.*\\..*).*)'
  ]
};
