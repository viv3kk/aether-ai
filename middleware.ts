import { NextRequest, NextResponse } from 'next/server'

/**
 * TEMPORARY IMPLEMENTATION
 * 
 * This middleware protects routes based on authentication status using client-side cookies.
 * 
 * @deprecated This approach relies on client-accessible cookies which is not ideal for security.
 * Future implementation should use HTTP-only cookies set by the server with proper JWT validation.
 * 
 * Migration path:
 * 1. Create an API route for authentication that sets HTTP-only cookies with JWT
 * 2. Update this middleware to validate the JWT in HTTP-only cookies
 * 3. Remove the client-side cookie sync mechanism entirely
 */

// Routes that require authentication
const protectedRoutes = [
  '/profile',
  '/dashboard',
  '/bookings',
  '/wishlist',
  '/settings',
  '/host',
]

// Routes that should only be accessible to non-authenticated users
const authRoutes = [
  '/login',
  '/signup',
  '/forgot-password',
]

// Public routes and static assets that should bypass middleware checks
const publicRoutes = [
  '/_next',
  '/api',
  '/static',
  '/images',
  '/favicon.ico',
]

/**
 * Middleware for protecting routes based on authentication status
 * - Redirects unauthenticated users from protected routes to login
 * - Redirects authenticated users from auth routes to home
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Skip middleware for static assets and API routes
  if (publicRoutes.some(route => pathname.startsWith(route)) || pathname.includes('.')) {
    return NextResponse.next()
  }
  
  // Check if user is accessing a protected route
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  )
  
  // Check if user is accessing an auth-only route
  const isAuthRoute = authRoutes.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  )
  
  // If the route doesn't need protection or auth-only checking, proceed
  if (!isProtectedRoute && !isAuthRoute) {
    return NextResponse.next()
  }
  
  // Get auth state from cookies
  // SECURITY NOTE: This is not secure for production as these cookies
  // are client-accessible. In a production environment, HTTP-only
  // cookies with JWT validation should be used instead.
  const authCookie = request.cookies.get('auth-state')
  const isAuthenticated = authCookie?.value === 'authenticated'
  
  // Optional: Check if auth is expired (pseudo-token validation)
  const authTimestamp = request.cookies.get('auth-timestamp')?.value
  const currentTime = Date.now()
  const MAX_AUTH_AGE = 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
  
  // If the timestamp is too old, consider the session expired
  if (authTimestamp && currentTime - parseInt(authTimestamp) > MAX_AUTH_AGE) {
    // Session expired, treat as not authenticated
    const url = new URL('/login', request.url)
    url.searchParams.set('expired', 'true')
    url.searchParams.set('redirect', encodeURIComponent(pathname))
    return NextResponse.redirect(url)
  }
  
  // Handle protected routes - redirect to login if not authenticated
  if (isProtectedRoute && !isAuthenticated) {
    // Save the original URL to redirect back after login
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', encodeURIComponent(pathname))
    return NextResponse.redirect(loginUrl)
  }
  
  // Handle auth routes - redirect to home if already authenticated
  if (isAuthRoute && isAuthenticated) {
    // If there's a redirect query, use that instead of the homepage
    const redirectTo = request.nextUrl.searchParams.get('redirect')
    const targetUrl = redirectTo ? decodeURIComponent(redirectTo) : '/'
    return NextResponse.redirect(new URL(targetUrl, request.url))
  }
  
  // Otherwise, proceed with the request
  return NextResponse.next()
}

// Configure the middleware to run on specific paths
export const config = {
  matcher: [
    /*
     * Match all routes except for:
     * - API routes (_next/data, /api/*)
     * - Static files (_next/static, _next/image, favicon.ico, etc)
     * But include all pages and app routes
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
