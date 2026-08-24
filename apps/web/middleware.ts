import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * ponytail: demo-mode onboarding gate — cookie set by lib/auth shim; swap to real
 * session cookie when Supabase Auth lands (M0).
 */
export function middleware(req: NextRequest) {
  const uid = req.cookies.get('sponty_user_id')?.value
  if (!uid && req.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/onboarding', req.url))
  }
  return NextResponse.next()
}
