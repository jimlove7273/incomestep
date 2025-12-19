import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This is a simple proxy/middleware for demonstration purposes
// In a real application, you would check for valid sessions/tokens here

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip authentication for login page and static assets
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // For all other paths, we'll allow access
  // In a real app, you would check for authentication here
  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
