'use client'

import { useActionState, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { preload } from 'swr'
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays, Check, ChevronDown, CircleHelp, ClipboardList, FileText, HandCoins, LayoutDashboard, Menu, Megaphone, MessageSquareText, PackageCheck, Plus, Search, Sparkles, Users, Wallet, X } from 'lucide-react'

const GrowthIntelligence = dynamic(
  () => import('@/components/growth-intelligence').then((module) => module.GrowthIntelligence),
  { loading: () => <section className="records-view" aria-live="polite">Opening growth intelligence…</section> },
)

function warmGrowth() {
  void import('@/components/growth-intelligence')
  void preload('/api/growth', async (url: string) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error('Growth data unavailable')
    return response.json()
  }).catch(() => undefined)
}
import { createStudioRecord, getStudioSectionRecords, recordInvoicePayment, seedStudioDemoRecords, updateStudioStatus, type StudioResource } from '@/app/actions/studio'
import { authClient } from '@/lib/auth/client'
import type { getStudioSnapshot } from '@/lib/studio-data'

type Snapshot = Awaited<ReturnType<typeof getStudioSnapshot>>
type ResourceKey = Exclude<StudioResource, 'channelPosts'> | 'channelPosts'
type DisplayRecord = { id: string; title: string; subtitle: string; status: string; meta: string; amount?: number; remaining?: number }
type Field = { name: string; label: string; type?: 'text' | 'email' | 'tel' | 'url' | 'number' | 'date' | 'datetime-local' | 'textarea' | 'select' | 'checkbox'; required?: boolean; placeholder?: string; options?: string[]; related?: 'clients' | 'projects' | 'vendors' | 'campaigns' }

const sections: { key: ResourceKey | 'overview' | 'growth'; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
  { key: 'leads', label: 'Enquiries', icon: Sparkles, group: 'Workspace' },
  { key: 'clients', label: 'Clients', icon: Users, group: 'Workspace' },
  { key: 'projects', label: 'Projects', icon: BriefcaseBusiness, group: 'Delivery' },
  { key: 'quotes', label: 'Quotes', icon: FileText, group: 'Delivery' },
  { key: 'tasks', label: 'Tasks & calendar', icon: CalendarDays, group: 'Delivery' },
  { key: 'invoices', label: 'Invoices', icon: Wallet, group: 'Business' },
  { key: 'expenses', label: 'Expenses', icon: HandCoins, group: 'Business' },
  { key: 'growth', label: 'Growth intelligence', icon: Activity, group: 'Growth' },
  { key: 'campaigns', label: 'Campaigns', icon: Megaphone, group: 'Growth' },
  { key: 'channelPosts', label: 'Content planner', icon: MessageSquareText, group: 'Growth' },
  { key: 'vendors', label: 'Suppliers', icon: PackageCheck, group: 'Growth' },
  { key: 'feedback', label: 'Client feedback', icon: ClipboardList, group: 'Growth' },
]

const fields: Record<ResourceKey, Field[]> = {
  leads: [
    { name: 'name', label: 'Contact name', required: true, placeholder: 'Client or household name' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'name@example.com' },
    { name: 'phone', label: 'Phone', type: 'tel', placeholder: '+880' },
    { name: 'projectType', label: 'Project type', placeholder: 'Full home, kitchen, living room…' },
    { name: 'landingUrl', label: 'Paste tagged landing URL (optional)', type: 'url', placeholder: 'https://your-site.com/service?utm_source=instagram…' },
    { name: 'source', label: 'First touch source', placeholder: 'Instagram, referral, website…' },
    { name: 'medium', label: 'First touch medium', placeholder: 'Paid social, organic search, referral…' },
    { name: 'campaign', label: 'Campaign attribution' },
    { name: 'estimatedValue', label: 'Estimated project value (BDT)', type: 'number' },
    { name: 'notes', label: 'Notes', type: 'textarea' },
  ],
  clients: [
    { name: 'name', label: 'Client name', required: true }, { name: 'email', label: 'Email', type: 'email' }, { name: 'phone', label: 'Phone', type: 'tel' }, { name: 'company', label: 'Company' }, { name: 'address', label: 'Address', type: 'textarea' }, { name: 'notes', label: 'Client notes', type: 'textarea' },
  ],
  projects: [
    { name: 'name', label: 'Project name', required: true, placeholder: 'e.g. Dhanmondi family home' }, { name: 'clientId', label: 'Client', type: 'select', related: 'clients' }, { name: 'propertyType', label: 'Space type', placeholder: 'Apartment, residence, office…' }, { name: 'neighborhood', label: 'Neighborhood' }, { name: 'budget', label: 'Project budget (BDT)', type: 'number' }, { name: 'designFee', label: 'Design fee (BDT)', type: 'number' }, { name: 'startDate', label: 'Start date', type: 'date' }, { name: 'dueDate', label: 'Target handover', type: 'date' }, { name: 'notes', label: 'Project brief', type: 'textarea' },
  ],
  quotes: [
    { name: 'projectId', label: 'Project', type: 'select', related: 'projects' }, { name: 'clientId', label: 'Client', type: 'select', related: 'clients' }, { name: 'subtotal', label: 'Subtotal (BDT)', type: 'number', required: true }, { name: 'tax', label: 'Tax (BDT)', type: 'number' }, { name: 'validUntil', label: 'Valid until', type: 'date' }, { name: 'notes', label: 'Scope notes', type: 'textarea' },
  ],
  invoices: [
    { name: 'projectId', label: 'Project', type: 'select', related: 'projects' }, { name: 'clientId', label: 'Client', type: 'select', related: 'clients' }, { name: 'amount', label: 'Invoice amount (BDT)', type: 'number', required: true }, { name: 'issuedAt', label: 'Issue date', type: 'date' }, { name: 'dueAt', label: 'Due date', type: 'date' }, { name: 'notes', label: 'Payment terms or notes', type: 'textarea' },
  ],
  expenses: [
    { name: 'category', label: 'Category', required: true, placeholder: 'Materials, labour, transport, installation…' }, { name: 'description', label: 'Description', required: true }, { name: 'amount', label: 'Amount (BDT)', type: 'number', required: true }, { name: 'spentAt', label: 'Date', type: 'date' }, { name: 'projectId', label: 'Project (for margin tracking)', type: 'select', related: 'projects' }, { name: 'vendorId', label: 'Supplier', type: 'select', related: 'vendors' }, { name: 'billable', label: 'Rebill to client', type: 'checkbox' },
  ],
  campaigns: [
    { name: 'name', label: 'Campaign name', required: true }, { name: 'channel', label: 'Channel', required: true, placeholder: 'Instagram, Facebook, referral…' }, { name: 'objective', label: 'Objective', placeholder: 'Qualified enquiries, awareness…' }, { name: 'budget', label: 'Planned budget (BDT)', type: 'number' }, { name: 'spend', label: 'Spend so far (BDT)', type: 'number' }, { name: 'startsAt', label: 'Start date', type: 'date' }, { name: 'endsAt', label: 'End date', type: 'date' },
  ],
  tasks: [
    { name: 'title', label: 'Action item', required: true, placeholder: 'Confirm the lighting schedule' }, { name: 'description', label: 'Details', type: 'textarea' }, { name: 'projectId', label: 'Project', type: 'select', related: 'projects' }, { name: 'priority', label: 'Priority', type: 'select', options: ['low', 'normal', 'high', 'urgent'] }, { name: 'dueAt', label: 'Due date and time', type: 'datetime-local' },
  ],
  vendors: [
    { name: 'name', label: 'Supplier or contractor', required: true }, { name: 'category', label: 'Trade or category' }, { name: 'contactName', label: 'Contact person' }, { name: 'email', label: 'Email', type: 'email' }, { name: 'phone', label: 'Phone', type: 'tel' }, { name: 'address', label: 'Address', type: 'textarea' }, { name: 'notes', label: 'Notes', type: 'textarea' },
  ],
  channelPosts: [
    { name: 'platform', label: 'Channel', required: true, placeholder: 'Instagram, Pinterest, Facebook…' }, { name: 'content', label: 'Draft content', type: 'textarea', required: true }, { name: 'campaignId', label: 'Campaign', type: 'select', related: 'campaigns' }, { name: 'scheduledAt', label: 'Schedule for', type: 'datetime-local' },
  ],
  feedback: [
    { name: 'clientId', label: 'Client', type: 'select', related: 'clients' }, { name: 'projectId', label: 'Project', type: 'select', related: 'projects' }, { name: 'rating', label: 'Rating (1–5)', type: 'select', options: ['5', '4', '3', '2', '1'], required: true }, { name: 'comments', label: 'Feedback or testimonial', type: 'textarea' },
  ],
}

const statusOptions: Partial<Record<ResourceKey, string[]>> = {
  leads: ['new', 'contacted', 'qualified', 'consultation_booked', 'site_visit', 'measurement', 'quotation_sent', 'proposal', 'negotiation', 'won', 'lost'],
  projects: ['active', 'on_hold', 'complete', 'cancelled'],
  quotes: ['draft', 'sent', 'accepted', 'declined', 'expired'],
  invoices: ['draft', 'sent', 'partial', 'overdue', 'cancelled'],
  tasks: ['todo', 'in_progress', 'done'],
  campaigns: ['draft', 'active', 'paused', 'complete'],
  channelPosts: ['draft', 'scheduled', 'published', 'archived'],
}

function money(value: number | string | undefined) {
  return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(Number(value || 0))
}

function displayDate(value: string | Date | null | undefined) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.valueOf()) ? '—' : new Intl.DateTimeFormat('en-BD', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function getRows(data: Snapshot, key: ResourceKey): DisplayRecord[] {
  const { records } = data
  if (key === 'leads') return records.leads.map((row) => ({ id: row.id, title: row.name, subtitle: row.projectType || row.email || row.phone || 'Enquiry', status: row.status, meta: row.source, amount: Number(row.estimatedValue) }))
  if (key === 'clients') return records.clients.map((row) => ({ id: row.id, title: row.name, subtitle: row.company || row.email || row.phone || 'Client profile', status: '', meta: row.email || row.phone || '—' }))
  if (key === 'projects') return records.projects.map((row) => ({ id: row.id, title: row.name, subtitle: [row.propertyType, row.neighborhood].filter(Boolean).join(' · ') || 'Interior project', status: row.status, meta: row.dueDate ? `Due ${displayDate(row.dueDate)}` : row.stage, amount: Number(row.budget) }))
  if (key === 'quotes') return records.quotes.map((row) => ({ id: row.id, title: row.quoteNumber, subtitle: row.notes || 'Client proposal', status: row.status, meta: `Created ${displayDate(row.createdAt)}`, amount: Number(row.total) }))
  if (key === 'invoices') return records.invoices.map((row) => {
    const paymentCount = records.payments.filter((payment) => payment.invoiceId === row.id).length
    const remaining = Math.max(0, Number(row.amount) - Number(row.paidAmount))
    return { id: row.id, title: row.invoiceNumber, subtitle: `${row.notes || 'Studio invoice'} · ${paymentCount} payment${paymentCount === 1 ? '' : 's'} recorded`, status: row.status, meta: `Balance ${money(remaining)}${row.dueAt ? ` · due ${displayDate(row.dueAt)}` : ''}`, amount: Number(row.amount), remaining }
  })
  if (key === 'expenses') return records.expenses.map((row) => ({ id: row.id, title: row.description, subtitle: row.category, status: row.billable ? 'billable' : 'recorded', meta: displayDate(row.spentAt), amount: Number(row.amount) }))
  if (key === 'campaigns') return records.campaigns.map((row) => ({ id: row.id, title: row.name, subtitle: row.objective || row.channel, status: row.status, meta: row.channel, amount: Number(row.spend) }))
  if (key === 'tasks') return records.tasks.map((row) => ({ id: row.id, title: row.title, subtitle: row.description || 'Studio action', status: row.status, meta: row.dueAt ? `Due ${displayDate(row.dueAt)}` : row.priority }))
  if (key === 'vendors') return records.vendors.map((row) => ({ id: row.id, title: row.name, subtitle: row.category || row.contactName || 'Supplier', status: '', meta: row.email || row.phone || '—' }))
  if (key === 'channelPosts') return records.channelPosts.map((row) => ({ id: row.id, title: row.platform, subtitle: row.content, status: row.status, meta: row.scheduledAt ? displayDate(row.scheduledAt) : 'Unscheduled' }))
  return records.feedback.map((row) => ({ id: row.id, title: `${row.rating}/5 client rating`, subtitle: row.comments || 'No written feedback', status: '', meta: displayDate(row.receivedAt) }))
}

export function StudioWorkspace({ data }: { data: Snapshot }) {
  const [workspaceData, setWorkspaceData] = useState(data)
  const [active, setActive] = useState<ResourceKey | 'overview' | 'growth'>('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [loadedSections, setLoadedSections] = useState<Set<string>>(() => new Set())
  const [loadingSections, setLoadingSections] = useState<Set<string>>(() => new Set())
  const requests = useRef(new Map<string, Promise<boolean>>())
  const section = sections.find((item) => item.key === active)!
  const currentRows = active === 'overview' || active === 'growth' ? [] : getRows(workspaceData, active)
  const filteredRows = useMemo(() => currentRows.filter((row) => `${row.title} ${row.subtitle} ${row.status} ${row.meta}`.toLowerCase().includes(search.toLowerCase())), [currentRows, search])
  const activeLeads = workspaceData.summary.openLeads
  const nextSteps = workspaceData.records.tasks.slice(0, 4)

  async function navigateTo(key: ResourceKey | 'overview' | 'growth') {
    setActive(key)
    setMobileOpen(false)
    setSearch('')
    if (key === 'overview' || loadedSections.has(key)) return true

    let request = requests.current.get(key)
    if (!request) {
      setLoadingSections((current) => new Set(current).add(key))
      request = getStudioSectionRecords(key)
        .then((records) => {
          setWorkspaceData((current) => ({ ...current, records: { ...current.records, ...records } }))
          setLoadedSections((current) => new Set(current).add(key))
          return true
        })
        .catch(() => {
          setNotice(`Could not load ${sections.find((item) => item.key === key)?.label.toLowerCase()}. Please try again.`)
          return false
        })
        .finally(() => {
          requests.current.delete(key)
          setLoadingSections((current) => {
            const next = new Set(current)
            next.delete(key)
            return next
          })
        })
      requests.current.set(key, request)
    }
    return request
  }

  async function handleSignOut() {
    try {
      await authClient.signOut()
    } finally {
      window.location.assign('/auth/sign-in')
    }
  }

  return (
    <div className="studio-shell">
      {mobileOpen && <button className="studio-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`studio-sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Studio navigation">
        <a href="/" className="studio-brand"><span className="brand-mark">r<span>.</span></span><span><strong>rofsia</strong><small>INTERIORS · DHAKA</small></span><button type="button" className="studio-mobile-close" aria-label="Close navigation" onClick={(event) => { event.preventDefault(); setMobileOpen(false) }}><X size={18} /></button></a>
        <div className="studio-workspace-label">STUDIO WORKSPACE</div>
        <div className="studio-workspace-card"><span className="studio-workspace-avatar">{workspaceData.user.name.slice(0, 1).toUpperCase()}</span><span><strong>{workspaceData.user.name}</strong><small>Owner workspace</small></span></div>
        {['Workspace', 'Delivery', 'Business', 'Growth'].map((group) => <div className="studio-nav-group" key={group}><p>{group}</p><nav aria-label={`${group} navigation`}>{sections.filter((item) => item.group === group).map(({ key, label, icon: Icon }) => <button key={key} className={`studio-nav-link ${active === key ? 'is-active' : ''}`} onMouseEnter={key === 'growth' ? warmGrowth : undefined} onFocus={key === 'growth' ? warmGrowth : undefined} onClick={() => { void navigateTo(key) }}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{key === 'leads' && workspaceData.summary.leadCount > 0 && <small>{workspaceData.summary.leadCount}</small>}</button>)}</nav></div>)}
        <div className="studio-connect-card"><CircleHelp size={19} /><strong>Ready to connect?</strong><p>Connect accounts and CRM after owners approve consent and event definitions.</p><button type="button" onClick={() => { void navigateTo('growth') }}>Review growth setup <ArrowRight size={14} /></button></div>
        <div className="studio-sidebar-bottom"><div className="studio-user"><span className="studio-avatar">{workspaceData.user.name.slice(0, 1).toUpperCase()}</span><span><strong>{workspaceData.user.name}</strong><small>{workspaceData.user.email}</small></span><button type="button" className="studio-user-menu" aria-label="Sign out" onClick={handleSignOut}><ChevronDown size={15} /></button></div><button className="studio-nav-link" onClick={() => setNotice('Studio settings are in your account profile.')}><CircleHelp size={17} /><span>Help & settings</span></button></div>
      </aside>

      <main className="studio-main">
        <header className="studio-topbar"><div className="studio-crumb"><button className="studio-menu-button" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><span>Rofsia Studio</span><span className="crumb-slash">/</span><strong>{section.label}</strong></div><div className="studio-top-actions"><label className="studio-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={active === 'overview' ? 'Search your studio' : `Search ${section.label.toLowerCase()}`} aria-label="Search studio records" disabled={active === 'growth'} /></label><button className="studio-icon-button" aria-label="Notifications" onClick={() => setNotice(workspaceData.summary.openTasks ? `You have ${workspaceData.summary.openTasks} open studio task${workspaceData.summary.openTasks === 1 ? '' : 's'}.` : 'You’re all caught up.')}><Bell size={18} /></button><span className="studio-top-divider" /><button className="studio-profile" onClick={handleSignOut} aria-label={`Sign out ${workspaceData.user.name}`}><span className="studio-avatar">{workspaceData.user.name.slice(0, 1).toUpperCase()}</span></button></div></header>

        <div className="studio-content">
          {active === 'overview' ? <Overview data={workspaceData} activeLeads={activeLeads} nextSteps={nextSteps} onNavigate={(key) => { void navigateTo(key) }} onCreate={() => { void navigateTo('projects').then((loaded) => { if (loaded) setCreateOpen(true) }) }} /> : active === 'growth' ? loadingSections.has('growth') ? <section className="records-view" role="status">Loading growth insights…</section> : <GrowthIntelligence studioData={workspaceData} onNavigate={(key) => { void navigateTo(key) }} /> : <section className="records-view"><div className="page-heading"><div><span className="studio-eyebrow"><span /> {section.group.toUpperCase()}</span><h1>{section.label}</h1><p>Keep the detail, the next action, and the business context together.</p></div><button className="studio-primary-button" onClick={() => setCreateOpen(true)} disabled={loadingSections.has(active)}><Plus size={16} /> Add {section.key === 'channelPosts' ? 'draft' : section.key === 'feedback' ? 'feedback' : section.key === 'leads' ? 'enquiry' : section.key.slice(0, -1)}</button></div><div className="records-toolbar"><span>{loadingSections.has(active) ? 'Loading records…' : `${filteredRows.length} ${filteredRows.length === 1 ? 'record' : 'records'}`}</span><span>Private to your workspace</span></div>{loadingSections.has(active) ? <div className="records-loading" role="status">Loading your {section.label.toLowerCase()}…</div> : <RecordList resource={active} rows={filteredRows} />}
            {active === 'invoices' && <div className="finance-note"><Wallet size={18} /><div><strong>Outstanding balance</strong><span>{money(workspaceData.summary.outstanding)} across {workspaceData.summary.openInvoiceCount} open invoices</span></div></div>}
          </section>}
          <footer className="studio-footer"><span>ROFSIA STUDIO · DHAKA</span><span>BDT · All business records are account-scoped</span></footer>
        </div>
      </main>

      {createOpen && active !== 'overview' && active !== 'growth' && <CreateModal resource={active} data={workspaceData} onClose={() => setCreateOpen(false)} />}
      {notice && <div className="studio-toast" role="status"><Check size={15} />{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={14} /></button></div>}
    </div>
  )
}

function Overview({ data, activeLeads, nextSteps, onNavigate, onCreate }: { data: Snapshot; activeLeads: number; nextSteps: Snapshot['records']['tasks']; onNavigate: (key: ResourceKey) => void; onCreate: () => void }) {
  const cards = [
    { label: 'Active projects', value: data.summary.activeProjects, note: `${data.summary.projectCount} total in your workspace`, icon: BriefcaseBusiness, resource: 'projects' as ResourceKey },
    { label: 'Open enquiries', value: activeLeads, note: `${data.summary.leadCount} enquiries captured`, icon: Sparkles, resource: 'leads' as ResourceKey },
    { label: 'Cash received', value: money(data.summary.cashReceived), note: `${data.summary.openInvoiceCount} invoices still open`, icon: Wallet, resource: 'invoices' as ResourceKey },
    { label: 'Open actions', value: data.summary.openTasks, note: 'Studio tasks to move forward', icon: Activity, resource: 'tasks' as ResourceKey },
  ]
  const recentProjects = data.records.projects.slice(0, 4)
  return <section className="overview-view"><div className="overview-hero"><div><span className="studio-eyebrow"><span /> YOUR STUDIO AT A GLANCE</span><h1>Good work,<br /><em>well run.</em></h1><p>One clear view of what’s moving Rofsia forward.</p></div><div className="overview-actions"><DemoSeeder /><button className="studio-primary-button" onClick={onCreate}><Plus size={16} /> New project</button></div></div>
    <div className="studio-scorecards">{cards.map(({ label, value, note, icon: Icon, resource }) => <button className="studio-scorecard" key={label} onClick={() => onNavigate(resource)}><div className="scorecard-top"><span>{label}</span><Icon size={18} /></div><strong>{value}</strong><small>{note}</small></button>)}</div>
    <div className="studio-overview-grid"><section className="studio-panel"><div className="studio-panel-heading"><div><span className="panel-kicker">DELIVERY</span><h2>Projects in motion</h2></div><button className="studio-text-link" onClick={() => onNavigate('projects')}>All projects <ArrowRight size={14} /></button></div>
      {recentProjects.length ? <div className="project-snapshot-list">{recentProjects.map((project) => <button key={project.id} className="project-snapshot" onClick={() => onNavigate('projects')}><span className="project-monogram">{project.name.slice(0, 2).toUpperCase()}</span><span className="project-snapshot-copy"><strong>{project.name}</strong><small>{project.propertyType || 'Interior project'}{project.neighborhood ? ` · ${project.neighborhood}` : ''}</small><span className="project-progress"><span style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }} /></span></span><span className="project-snapshot-status">{project.status.replaceAll('_', ' ')}</span></button>)}</div> : <EmptyBlock title="Your first project starts here" copy="Add the space, scope, and budget. Your delivery timeline can grow from there." onClick={() => onNavigate('projects')} action="Create a project" />}
    </section><section className="studio-panel finance-panel"><div className="studio-panel-heading"><div><span className="panel-kicker">FINANCE</span><h2>Money in motion</h2></div><button className="panel-icon-button" aria-label="Open invoices" onClick={() => onNavigate('invoices')}><ArrowUpRight size={16} /></button></div><div className="finance-total"><strong>{money(data.summary.outstanding)}</strong><span>outstanding</span></div><div className="finance-split"><span>Received to date</span><strong>{money(data.summary.cashReceived)}</strong></div><div className="finance-split"><span>Tracked expenses</span><strong>{money(data.summary.expenseTotal)}</strong></div><button className="finance-action" onClick={() => onNavigate('invoices')}>Review studio finances <ArrowRight size={14} /></button></section>
      <section className="studio-panel action-panel"><div className="studio-panel-heading"><div><span className="panel-kicker">NEXT UP</span><h2>Studio actions</h2></div><button className="studio-text-link" onClick={() => onNavigate('tasks')}>Task list <ArrowRight size={14} /></button></div>{nextSteps.length ? <div className="next-step-list">{nextSteps.map((task) => <div className="next-step" key={task.id}><span className="task-dot" /><span><strong>{task.title}</strong><small>{task.dueAt ? `Due ${displayDate(task.dueAt)}` : task.priority}</small></span></div>)}</div> : <EmptyBlock title="A little room to plan" copy="Capture tasks so client promises and on-site details stay visible." onClick={() => onNavigate('tasks')} action="Add a task" />}</section>
      <section className="studio-panel pulse-panel"><div className="studio-panel-heading"><div><span className="panel-kicker">GROWTH & CARE</span><h2>Business pulse</h2></div><Megaphone size={17} /></div><div className="pulse-metric"><span>Campaigns</span><strong>{data.summary.campaignCount}</strong></div><div className="pulse-metric"><span>Supplier partners</span><strong>{data.summary.vendorCount}</strong></div><div className="pulse-metric"><span>Client feedback</span><strong>{data.summary.feedbackCount}</strong></div><button className="finance-action" onClick={() => onNavigate('campaigns')}>Open growth toolkit <ArrowRight size={14} /></button></section></div>
    <div className="studio-bottom-callout"><div className="callout-mark"><ArrowDownRight size={18} /></div><div><strong>Your numbers follow your records.</strong><span>Demo records are clearly marked; remove them before live business reporting.</span></div><button className="studio-text-link" onClick={() => onNavigate('leads')}>Capture an enquiry <ArrowRight size={14} /></button></div>
  </section>
}

function DemoSeeder() {
  const [state, formAction, pending] = useActionState(seedStudioDemoRecords, null)
  return <form action={formAction} className="demo-seed-form">
    <button type="submit" className="studio-secondary-button" disabled={pending}>
      <Sparkles size={15} /> {pending ? 'Adding samples…' : 'Add 2 demo records per area'}
    </button>
    {state?.message && <span className="demo-seed-feedback" role="status">{state.message}</span>}
    {state?.error && <span className="demo-seed-feedback form-error" role="alert">{state.error}</span>}
  </form>
}

function EmptyBlock({ title, copy, action, onClick }: { title: string; copy: string; action: string; onClick: () => void }) {
  return <div className="empty-block"><h3>{title}</h3><p>{copy}</p><button className="studio-text-link" onClick={onClick}>{action} <ArrowRight size={14} /></button></div>
}

function RecordList({ resource, rows }: { resource: ResourceKey; rows: DisplayRecord[] }) {
  if (!rows.length) return <div className="records-empty"><div className="empty-mark"><FileText size={19} /></div><h2>No {sections.find((item) => item.key === resource)?.label.toLowerCase()} yet</h2><p>When you add records, they’ll appear here and feed your studio overview.</p></div>
  return <div className="record-list">{rows.map((row) => <article className="record-row" key={row.id}><div className="record-avatar">{row.title.slice(0, 1).toUpperCase()}</div><div className="record-main"><strong>{row.title}</strong><span>{row.subtitle}</span></div><div className="record-meta"><span>{row.meta}</span>{row.amount !== undefined && <strong>{money(row.amount)}</strong>}</div><div className="record-actions">{row.status && <StatusControl resource={resource} row={row} />}{resource === 'invoices' && (row.remaining || 0) > 0 && <PaymentAction row={row} />}</div></article>)}</div>
}

function StatusControl({ resource, row }: { resource: ResourceKey; row: DisplayRecord }) {
  const options = statusOptions[resource]
  const [state, formAction] = useActionState(updateStudioStatus, null)
  if (!options || (resource === 'invoices' && row.status === 'paid')) return <span className={`record-status status-${row.status.replaceAll('_', '-')}`}>{row.status.replaceAll('_', ' ')}</span>
  return <div className="status-control"><form action={formAction} className="status-form"><input type="hidden" name="resource" value={resource} /><input type="hidden" name="id" value={row.id} /><label className="sr-only" htmlFor={`status-${row.id}`}>Status for {row.title}</label><select id={`status-${row.id}`} name="status" defaultValue={row.status} onChange={(event) => event.currentTarget.form?.requestSubmit()}>{options.map((option) => <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>)}</select></form>{state?.error && <span className="status-error" role="alert">{state.error}</span>}</div>
}

function PaymentAction({ row }: { row: DisplayRecord }) {
  const [open, setOpen] = useState(false)
  const [state, formAction, pending] = useActionState(recordInvoicePayment, null)
  if (row.remaining === undefined || row.remaining <= 0) return null
  return <>
    <button className="payment-trigger" type="button" onClick={() => setOpen(true)}>Record payment</button>
    {open && <div className="studio-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}><section className="payment-modal" role="dialog" aria-modal="true" aria-labelledby={`payment-title-${row.id}`}><div className="modal-heading"><div><span className="studio-eyebrow"><span /> INVOICE LEDGER</span><h2 id={`payment-title-${row.id}`}>Add received payment</h2></div><button className="panel-icon-button" type="button" aria-label="Close payment form" onClick={() => setOpen(false)}><X size={17} /></button></div><p className="modal-description">{row.title} · {money(row.remaining)} remaining. This records a payment already received; it does not charge a card.</p><form action={formAction} className="payment-form"><input type="hidden" name="invoiceId" value={row.id} /><label className="studio-form-field"><span>Amount received (BDT)</span><input name="amount" type="number" min="0.01" max={row.remaining} step="0.01" defaultValue={row.remaining} required /></label><label className="studio-form-field"><span>Payment method</span><select name="method" defaultValue="bank_transfer"><option value="bank_transfer">Bank transfer</option><option value="mobile_banking">Mobile banking</option><option value="cash">Cash</option><option value="card">Card</option><option value="cheque">Cheque</option><option value="other">Other</option></select></label><label className="studio-form-field"><span>Reference (optional)</span><input name="reference" maxLength={160} placeholder="Receipt or transfer reference" /></label>{state?.error && <p className="form-error" role="alert">{state.error}</p>}{state?.ok && <p className="form-success" role="status">Payment saved to the invoice ledger.</p>}<div className="modal-actions"><button type="button" className="studio-secondary-button" onClick={() => setOpen(false)}>Close</button><button className="studio-primary-button" type="submit" disabled={pending}>{pending ? 'Saving…' : <><Check size={15} /> Save payment</>}</button></div></form></section></div>}
  </>
}

function CreateModal({ resource, data, onClose }: { resource: ResourceKey; data: Snapshot; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(createStudioRecord, null)
  const [landingUrl, setLandingUrl] = useState('')
  const [attribution, setAttribution] = useState({ source: '', medium: '', campaign: '' })
  const [utmFeedback, setUtmFeedback] = useState('')
  const label = sections.find((item) => item.key === resource)?.label || 'record'

  function updateLandingUrl(value: string) {
    setLandingUrl(value)
    if (!value.trim()) {
      setAttribution({ source: '', medium: '', campaign: '' })
      setUtmFeedback('')
      return
    }
    try {
      const url = new URL(value.trim())
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('invalid')
      const nextAttribution = {
        source: url.searchParams.get('utm_source')?.slice(0, 80) ?? '',
        medium: url.searchParams.get('utm_medium')?.slice(0, 80) ?? '',
        campaign: url.searchParams.get('utm_campaign')?.slice(0, 120) ?? '',
      }
      setAttribution(nextAttribution)
      setUtmFeedback(Object.values(nextAttribution).some(Boolean) ? 'UTM values copied into the first-touch fields below. Content and term are not stored.' : 'This URL has no supported UTM source, medium, or campaign values.')
    } catch {
      setUtmFeedback('Paste a complete public http or https URL to read its UTM values.')
    }
  }
  const relatedRows: Record<NonNullable<Field['related']>, { id: string; name: string }[]> = {
    clients: data.records.clients.map((item) => ({ id: item.id, name: item.name })),
    projects: data.records.projects.map((item) => ({ id: item.id, name: item.name })),
    vendors: data.records.vendors.map((item) => ({ id: item.id, name: item.name })),
    campaigns: data.records.campaigns.map((item) => ({ id: item.id, name: item.name })),
  }
  return <div className="studio-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="studio-modal" role="dialog" aria-modal="true" aria-labelledby="create-record-title"><div className="modal-heading"><div><span className="studio-eyebrow"><span /> STUDIO RECORD</span><h2 id="create-record-title">Add {label.toLowerCase()}</h2></div><button className="panel-icon-button" aria-label="Close form" onClick={onClose}><X size={17} /></button></div><p className="modal-description">This record is saved to your private Rofsia workspace.</p><form action={formAction} className="studio-record-form"><input type="hidden" name="resource" value={resource} />{fields[resource].map((field) => <label className={`studio-form-field ${field.type === 'textarea' ? 'is-wide' : ''} ${field.type === 'checkbox' ? 'is-checkbox' : ''}`} key={field.name}><span>{field.label}{field.required && <b> *</b>}</span>{field.type === 'textarea' ? <textarea name={field.name} required={field.required} maxLength={field.name === 'content' ? 5000 : 4000} placeholder={field.placeholder} rows={3} /> : field.type === 'select' ? <select name={field.name} required={field.required} defaultValue="">{field.related ? <><option value="">No selection</option>{relatedRows[field.related].map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</> : <>{!field.required && <option value="">Choose one</option>}{field.options?.map((option) => <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>)}</>}</select> : field.type === 'checkbox' ? <input name={field.name} type="checkbox" /> : field.type === 'url' ? <><input type="url" value={landingUrl} onChange={(event) => updateLandingUrl(event.target.value)} maxLength={2000} placeholder={field.placeholder} aria-describedby="lead-utm-feedback" /><small id="lead-utm-feedback" role="status">{utmFeedback || 'Paste a tagged campaign URL to fill source, medium, and campaign below. This CRM does not capture visits from an external site automatically.'}</small></> : resource === 'leads' && ['source', 'medium', 'campaign'].includes(field.name) ? <input name={field.name} value={attribution[field.name as keyof typeof attribution]} onChange={(event) => setAttribution((current) => ({ ...current, [field.name]: event.target.value }))} maxLength={field.name === 'campaign' ? 120 : 80} placeholder={field.placeholder} /> : <input name={field.name} type={field.type || 'text'} required={field.required} maxLength={field.type === 'email' ? 254 : 200} min={field.type === 'number' ? 0 : undefined} step={field.type === 'number' ? '0.01' : undefined} placeholder={field.placeholder} />}</label>)}{state?.error && <p className="form-error" role="alert">{state.error}</p>}{state?.ok && <p className="form-success" role="status">{state.message}</p>}<div className="modal-actions"><button type="button" className="studio-secondary-button" onClick={onClose}>Close</button><button className="studio-primary-button" type="submit" disabled={pending}>{pending ? 'Saving…' : <><Plus size={15} /> Save record</>}</button></div></form></section></div>
}
