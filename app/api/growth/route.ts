import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/server'
import { getGrowthSnapshot } from '@/lib/growth-data'

export async function GET() {
  const { data: session } = await auth.getSession()
  if (!session?.user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })

  try {
    const snapshot = await getGrowthSnapshot(session.user.id)
    return NextResponse.json(snapshot, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return NextResponse.json({ error: 'Growth data is temporarily unavailable.' }, { status: 500 })
  }
}
