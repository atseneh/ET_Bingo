import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Performance optimization: Cache token validation results
const tokenCache = new Map<string, { token: any; timestamp: number }>();
const CACHE_DURATION = 30 * 1000; // 30 seconds

async function getCachedToken(req: NextRequest) {
  const cacheKey = req.url;
  const cached = tokenCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.token;
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  
  // Cache the result
  tokenCache.set(cacheKey, { token, timestamp: Date.now() });
  
  // Clean up old cache entries
  if (tokenCache.size > 100) {
    const now = Date.now();
    for (const [key, value] of tokenCache.entries()) {
      if (now - value.timestamp > CACHE_DURATION) {
        tokenCache.delete(key);
      }
    }
  }
  
  return token;
}

export async function middleware(req: NextRequest) {
  const { pathname, origin } = req.nextUrl;

  // Performance optimization: Skip middleware for static assets
  if (pathname.startsWith("/_next") || 
      pathname.startsWith("/static") || 
      pathname.startsWith("/api/auth") ||
      pathname === "/login" ||
      /\.(ico|png|jpg|jpeg|gif|svg|css|js|woff|woff2|ttf|eot)$/.test(pathname)) {
    return NextResponse.next();
  }

  // 1) Redirect root → /dashboard or /special based on role
  if (pathname === "/") {
    const token = await getCachedToken(req);
    
    const url = req.nextUrl.clone();
    url.pathname = token?.user?.adminRole === 1 ? "/special" : "/dashboard";
    return NextResponse.redirect(url);
  }

  // 2) Validate session with caching
  const token = await getCachedToken(req);

  if (!token) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3) Redirect authenticated users away from login
  if (pathname === "/login") {
    const redirectUrl = token.user?.adminRole === 1 ? "/special" : "/dashboard";
    return NextResponse.redirect(new URL(redirectUrl, origin));
  }

  // 4) Redirect admin users from /dashboard to /special
  if (pathname === "/dashboard" && token.user?.adminRole === 1) {
    return NextResponse.redirect(new URL("/special", origin));
  }

  // 5) Protect admin-only routes
  if (pathname.startsWith("/special") && token.user?.adminRole !== 1) {
    return NextResponse.redirect(new URL("/dashboard", origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|static|api/auth|login|\\.).*)",
  ],
};