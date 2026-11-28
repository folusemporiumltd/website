import { NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  // Retire the old food-site hostname while preserving paths and query strings.
  if (request.nextUrl.hostname === 'store.folusemporium.com') {
    const destination = new URL(request.nextUrl.pathname + request.nextUrl.search, 'https://food.folusemporium.com')
    return NextResponse.redirect(destination, 301)
  }

  return await updateSession(request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
