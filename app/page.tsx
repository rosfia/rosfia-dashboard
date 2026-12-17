import { Suspense } from 'react'
import { StudioWorkspace } from '@/components/studio-workspace'
import { getGrowthSnapshot } from '@/lib/growth-data'
import { getStudioSnapshot } from '@/lib/studio-data'

async function ProtectedStudio() {
  const [data, growthData] = await Promise.all([getStudioSnapshot(), getGrowthSnapshot()])
  return <StudioWorkspace data={data} growthData={growthData} />
}

export default function Home() {
  return <Suspense fallback={<main className="auth-page"><div className="auth-panel auth-loading">Opening your studio…</div></main>}><ProtectedStudio /></Suspense>
}
