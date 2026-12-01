import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { SITE_KEY } from '@/lib/site'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = createAdminClient()
    const { data, error } = await db.from('site_storefront_content').select('config').eq('site_key', SITE_KEY).maybeSingle()
    if (error) throw error
    const config = data?.config && typeof data.config === 'object' && !Array.isArray(data.config) ? data.config as Record<string, unknown> : {}
    const raw = config.social && typeof config.social === 'object' && !Array.isArray(config.social) ? config.social as Record<string, unknown> : {}
    const social = Object.fromEntries(['facebook','instagram','tiktok','youtube','linkedin','whatsapp'].map(key => [key, typeof raw[key] === 'string' ? raw[key] : '']))
    return NextResponse.json({ social }, { headers: { 'Cache-Control': 'no-store, max-age=0' } })
  } catch {
    return NextResponse.json({ social: {} }, { status: 200, headers: { 'Cache-Control': 'no-store, max-age=0' } })
  }
}
