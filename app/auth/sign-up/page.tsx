import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { AuthForm } from '@/components/auth-form'
import { auth } from '@/lib/auth/server'

async function SignUpContent() {
  const { data: session } = await auth.getSession()
  if (session?.user) redirect('/')

  return (
    <main className="auth-page">
      <div className="auth-photo" aria-hidden="true" />
      <section className="auth-panel">
        <Link href="/auth/sign-in" className="auth-brand" aria-label="Rofsia Studio home"><span className="brand-mark">r<span>.</span></span><span><strong>rofsia</strong><small>INTERIORS · DHAKA</small></span></Link>
        <div className="auth-copy"><span className="auth-kicker">A MORE THOUGHTFUL STUDIO</span><h1>Bring your<br />business into<br /><em>focus.</em></h1><p>One clear view from first enquiry to final handover.</p></div>
        <AuthForm mode="sign-up" />
        <p className="auth-switch">Already have an account? <Link href="/auth/sign-in">Sign in</Link></p>
        <p className="auth-legal">Your studio data is private to your account.</p>
      </section>
    </main>
  )
}

export default function SignUpPage() {
  return <Suspense fallback={<main className="auth-page"><div className="auth-panel auth-loading">Setting up your workspace…</div></main>}><SignUpContent /></Suspense>
}
