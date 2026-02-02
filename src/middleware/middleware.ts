import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
 
export default createMiddleware({
  // A list of all locales that are supported
  locales: ['en', 'si'],
  defaultLocale: 'en'
});

export function middleware(request: NextRequest) {
  const isLoggedIn = request.cookies.get('isLoggedIn')?.value;
  const { pathname } = request.nextUrl;

  if (pathname.includes('/dashboard') && !isLoggedIn) {
    return NextResponse.redirect(new URL('/en', request.url));
  }
  
  return NextResponse.next();
}
 
export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(si|en)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)']
};