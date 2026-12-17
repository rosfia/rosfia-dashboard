import { Suspense } from 'react'
import { StudioWorkspace } from '@/components/studio-workspace'
import { getStudioSnapshot } from '@/lib/studio-data'

async function ProtectedStudio() {
  const data = await getStudioSnapshot()
  return <StudioWorkspace data={data} />
}

export default function Home() {
  return <Suspense fallback={<main className="auth-page"><div className="auth-panel auth-loading">Opening your studio…</div></main>}><ProtectedStudio /></Suspense>
}
