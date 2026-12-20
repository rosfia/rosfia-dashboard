import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { AuthForm } from '@/components/auth-form'
import { auth } from '@/lib/auth/server'

async function SignInContent() {
  const { data: session } = await auth.getSession()
  if (session?.user) redirect('/')

  return <AuthShell mode="sign-in" />
}

function AuthShell({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  return (
    <main className="auth-page">
      <div className="auth-photo" aria-hidden="true" />
      <section className="auth-panel">
        <Link href="/auth/sign-in" className="auth-brand" aria-label="Rofsia Studio home"><span className="brand-mark">r<span>.</span></span><span><strong>rofsia</strong><small>INTERIORS · DHAKA</small></span></Link>
        <div className="auth-copy"><span className="auth-kicker">THE STUDIO, IN GOOD ORDER</span><h1>Welcome<br />back to your<br /><em>space.</em></h1><p>Make thoughtful work easier to run.</p></div>
        <AuthForm mode={mode} />
        <p className="auth-switch">New to Rofsia Studio? <Link href="/auth/sign-up">Create an account</Link></p>
        <p className="auth-legal">Your studio data is private to your account.</p>
      </section>
    </main>
  )
}

export default function SignInPage() {
  return <Suspense fallback={<main className="auth-page"><div className="auth-panel auth-loading">Opening your studio…</div></main>}><SignInContent /></Suspense>
}
