import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Edge Middleware
 * Protects /admin routes against unauthenticated requests at the network edge.
 * /admin/login is the dedicated specific URL where administrators authenticate.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow direct access to the dedicated admin login page
  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  // Protect all other admin UI routes (/admin, /admin/dashboard, /admin/products, etc.)
  if (pathname.startsWith('/admin')) {
    const adminToken = request.cookies.get('iqueen_admin_token')?.value;
    const sessionToken = request.cookies.get('iqueen_session')?.value;

    // Both cookies must be present, non-empty, and identical
    if (!adminToken || !sessionToken || adminToken !== sessionToken) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
