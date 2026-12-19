import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/server'
import { getGrowthSnapshot } from '@/lib/growth-data'

export async function GET(request: Request) {
  const { data: session } = await auth.getSession()
  if (!session?.user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })

  const requestedSection = new URL(request.url).searchParams.get('section') ?? 'all'
  if (!['all', 'initial', 'roadmap', 'competitors'].includes(requestedSection)) {
    return NextResponse.json({ error: 'Unsupported Growth section.' }, { status: 400 })
  }

  try {
    const snapshot = await getGrowthSnapshot(session.user.id, requestedSection as 'all' | 'initial' | 'roadmap' | 'competitors')
    const data = requestedSection === 'initial'
      ? { integrations: snapshot.integrations, events: snapshot.events }
      : requestedSection === 'roadmap'
        ? { roadmapItems: snapshot.roadmapItems }
        : requestedSection === 'competitors'
          ? { competitorObservations: snapshot.competitorObservations }
          : snapshot
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return NextResponse.json({ error: 'Growth data is temporarily unavailable.' }, { status: 500 })
  }
}
