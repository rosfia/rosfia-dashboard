import { Suspense } from 'react'
import { PublicDemoDashboard } from '@/components/public-demo-dashboard'
import { StudioWorkspace } from '@/components/studio-workspace'
import { auth } from '@/lib/auth/server'
import { getStudioSnapshot } from '@/lib/studio-data'

async function StudioHome() {
  const { data: session } = await auth.getSession()
  if (!session?.user) return <PublicDemoDashboard />

  const data = await getStudioSnapshot()
  return <StudioWorkspace data={data} />
}

export default function Home() {
  return <Suspense fallback={<main className="auth-page"><div className="auth-panel auth-loading">Opening your studio…</div></main>}><StudioHome /></Suspense>
}
