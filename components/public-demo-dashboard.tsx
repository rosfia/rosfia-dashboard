'use client'

import Link from 'next/link'
import { Activity, BriefcaseBusiness, CalendarDays, FileText, LayoutDashboard, Users, Wallet } from 'lucide-react'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'Enquiries', icon: Users },
  { label: 'Projects', icon: BriefcaseBusiness },
  { label: 'Tasks & calendar', icon: CalendarDays },
  { label: 'Quotes', icon: FileText },
  { label: 'Invoices', icon: Wallet },
]

const projects = [
  { initials: 'GR', name: 'Gulshan Residence', detail: 'Interior design · Handover in 3 weeks', progress: 76, status: 'In progress' },
  { initials: 'CR', name: 'Cedar House', detail: 'Renovation · Handover in 6 weeks', progress: 48, status: 'On track' },
  { initials: 'LS', name: 'Lakeview Suite', detail: 'Space planning · Started this week', progress: 22, status: 'Planning' },
]

const tasks = [
  { title: 'Review lighting selections', meta: 'Gulshan Residence · Today, 2:30 PM' },
  { title: 'Send revised estimate', meta: 'Cedar House · Tomorrow' },
  { title: 'Confirm material samples', meta: 'Lakeview Suite · Friday' },
]

export function PublicDemoDashboard() {
  return (
    <div className="studio-shell public-demo-shell">
      <aside className="studio-sidebar">
        <div className="studio-brand" aria-label="Rofsia Studio demo">
          <span className="brand-mark">r<span>.</span></span>
          <span><strong>rofsia</strong><small>INTERIORS · DHAKA</small></span>
        </div>
        <p className="studio-workspace-label">WORKSPACE</p>
        <div className="studio-workspace-card" aria-label="Sample studio workspace">
          <span className="studio-workspace-avatar">R</span>
          <span><strong>Rofsia Studio</strong><small>Sample workspace</small></span>
        </div>
        <div className="studio-nav-group">
          <p>Workspace</p>
          <nav aria-label="Sample dashboard sections">
            {navigation.map(({ label, icon: Icon, active }) => (
              <span key={label} className={`studio-nav-link${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
                <Icon size={16} aria-hidden="true" /><span>{label}</span>
              </span>
            ))}
          </nav>
        </div>
        <div className="public-demo-sidebar-note">
          <strong>Sample workspace</strong>
          <p>This dashboard is a public preview with fictional studio records.</p>
        </div>
      </aside>

      <div className="studio-main">
        <header className="studio-topbar">
          <div className="studio-crumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>Overview</strong></div>
          <div className="public-demo-label"><span aria-hidden="true" /> Public demo · Sample data only</div>
        </header>
        <main className="studio-content">
          <section className="overview-hero">
            <div>
              <div className="studio-eyebrow"><span aria-hidden="true" /> YOUR STUDIO, IN CLEAR VIEW</div>
              <h1>A thoughtful view of <em>what&apos;s moving.</em></h1>
              <p>A sample workspace for enquiries, projects, and the details that bring them together.</p>
            </div>
          </section>

          <div className="public-demo-notice" role="note">
            <div className="public-demo-copy">
              <strong>You&apos;re viewing a public demo.</strong>
              <span>Everything below is fictional sample data. Your private studio records never appear in this demo.</span>
            </div>
            <div className="public-demo-access">
              <Link href="/auth/sign-in" className="public-demo-login">Sign in to your studio</Link>
              <Link href="/auth/sign-up" className="public-demo-create">Create an account</Link>
            </div>
          </div>

          <section className="studio-scorecards" aria-label="Sample studio summary">
            <div className="studio-scorecard"><div className="scorecard-top"><span>Open enquiries</span><Users size={16} aria-hidden="true" /></div><strong>08</strong><small>2 ready for a first call</small></div>
            <div className="studio-scorecard"><div className="scorecard-top"><span>Active projects</span><BriefcaseBusiness size={16} aria-hidden="true" /></div><strong>06</strong><small>Across design and delivery</small></div>
            <div className="studio-scorecard"><div className="scorecard-top"><span>Outstanding invoices</span><Wallet size={16} aria-hidden="true" /></div><strong>BDT 4.8L</strong><small>3 sample invoices</small></div>
            <div className="studio-scorecard"><div className="scorecard-top"><span>Client satisfaction</span><Activity size={16} aria-hidden="true" /></div><strong>4.9<span className="public-demo-score"> / 5</span></strong><small>Based on sample feedback</small></div>
          </section>

          <div className="studio-overview-grid">
            <section className="studio-panel" aria-labelledby="demo-projects-title">
              <div className="studio-panel-heading"><div><span className="panel-kicker">DELIVERY</span><h2 id="demo-projects-title">Projects in motion</h2></div><BriefcaseBusiness size={18} aria-hidden="true" /></div>
              <div className="project-snapshot-list">
                {projects.map((project) => (
                  <div className="project-snapshot public-demo-project" key={project.name}>
                    <span className="project-monogram">{project.initials}</span>
                    <span className="project-snapshot-copy"><strong>{project.name}</strong><small>{project.detail}</small><span className="project-progress" aria-label={`${project.progress}% complete`}><span style={{ width: `${project.progress}%` }} /></span></span>
                    <span className="project-snapshot-status">{project.status}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="studio-panel finance-panel" aria-labelledby="demo-finance-title">
              <div className="studio-panel-heading"><div><span className="panel-kicker">SAMPLE FINANCE</span><h2 id="demo-finance-title">A clear month at a glance</h2></div><Wallet size={18} aria-hidden="true" /></div>
              <div className="finance-total"><strong>BDT 12.4L</strong><span>Sample invoiced this month</span></div>
              <div className="finance-split"><span>Collected</span><strong>BDT 8.1L</strong></div>
              <div className="finance-split"><span>Awaiting payment</span><strong>BDT 4.3L</strong></div>
              <div className="finance-split"><span>Upcoming expenses</span><strong>BDT 1.7L</strong></div>
              <p className="public-demo-footnote">Illustrative figures, not connected to a live account.</p>
            </section>
          </div>

          <section className="studio-panel public-demo-tasks" aria-labelledby="demo-tasks-title">
            <div className="studio-panel-heading"><div><span className="panel-kicker">NEXT UP</span><h2 id="demo-tasks-title">A few thoughtful next steps</h2></div><CalendarDays size={18} aria-hidden="true" /></div>
            <div className="next-step-list">
              {tasks.map((task) => <div className="next-step" key={task.title}><span className="task-dot" aria-hidden="true" /><span><strong>{task.title}</strong><small>{task.meta}</small></span></div>)}
            </div>
          </section>
          <div className="public-demo-bottom"><span>Rofsia Studio · Sample overview</span></div>
        </main>
      </div>
    </div>
  )
}
