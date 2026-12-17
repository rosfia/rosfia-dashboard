'use client'

import { ArrowRight, BriefcaseBusiness, CalendarCheck, ClipboardCheck, FileText, HandCoins, PackageCheck, Sparkles, Wallet } from 'lucide-react'
import type { getStudioSnapshot } from '@/lib/studio-data'

type Records = Awaited<ReturnType<typeof getStudioSnapshot>>['records']
type StudioArea = 'leads' | 'projects' | 'quotes' | 'tasks' | 'vendors' | 'invoices' | 'feedback' | 'channelPosts'

const destinationLabels: Record<StudioArea, string> = {
  leads: 'enquiries',
  projects: 'projects',
  quotes: 'quotes',
  tasks: 'tasks & calendar',
  vendors: 'suppliers',
  invoices: 'invoices',
  feedback: 'client feedback',
  channelPosts: 'content planner',
}

function WorkflowCard({ title, scenario, nextStep, count, countLabel, section, icon: Icon, onNavigate }: {
  title: string
  scenario: string
  nextStep: string
  count: number
  countLabel: string
  section: StudioArea
  icon: typeof Sparkles
  onNavigate: (section: StudioArea) => void
}) {
  return <article className="growth-workflow-card">
    <div className="growth-workflow-top"><span className="growth-workflow-icon"><Icon size={17} /></span><span className="growth-workflow-count"><strong>{count}</strong> {countLabel}</span></div>
    <h3>{title}</h3>
    <p className="growth-workflow-scenario">{scenario}</p>
    <div className="growth-workflow-next"><strong>Practical next step</strong><p>{nextStep}</p></div>
    <button type="button" className="growth-workflow-link" onClick={() => onNavigate(section)}>Open {destinationLabels[section]}<ArrowRight size={14} /></button>
  </article>
}

export function StudioWorkflowHub({ records, onNavigate }: { records: Records; onNavigate: (section: StudioArea) => void }) {
  const openLeads = records.leads.filter((lead) => !['won', 'lost'].includes(lead.status))
  const newLeads = records.leads.filter((lead) => lead.status === 'new')
  const visitLeads = records.leads.filter((lead) => ['site_visit', 'measurement'].includes(lead.status))
  const awaitingQuotes = records.quotes.filter((quote) => ['draft', 'sent'].includes(quote.status))
  const activeProjects = records.projects.filter((project) => ['active', 'on_hold'].includes(project.status))
  const openTasks = records.tasks.filter((task) => task.status !== 'done')
  const outstandingInvoices = records.invoices.filter((invoice) => Number(invoice.amount) > Number(invoice.paidAmount) && !['cancelled'].includes(invoice.status))
  const projectsWithoutFeedback = records.projects.filter((project) => project.status === 'complete' && !records.feedback.some((feedback) => feedback.projectId === project.id)).length

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">INTERIOR STUDIO OPERATIONS</span><h2>Workflows that move projects forward</h2><p>Real counts from your private studio records, paired with the next practical action for a design-and-build business.</p></div><span className="growth-honesty"><BriefcaseBusiness size={14} /> Workspace records</span></div>
    <div className="growth-analysis-callout"><ClipboardCheck size={17} /><p><strong>Built for the real project journey.</strong> From first enquiry and site measurement through scope approval, material coordination, installation, payment collection and client handover. Counts below reflect saved records, not demo estimates.</p></div>
    <div className="growth-workflow-grid">
      <WorkflowCard title="Qualify each enquiry" scenario="Capture the room or property type, Dhaka service area, budget range, decision maker and target start date before promising a consultation." nextStep="Assign one owner, record the original source and create a dated first-response task." count={openLeads.length} countLabel="open enquiries" section="leads" icon={Sparkles} onNavigate={onNavigate} />
      <WorkflowCard title="Book site visits & measurements" scenario="Confirm address/area, attendee, access window, rooms to measure, existing-condition photos and client priorities." nextStep="Turn each agreed visit into a calendar task; record a visit only after the client confirms the time." count={visitLeads.length} countLabel="visit / measurement leads" section="tasks" icon={CalendarCheck} onNavigate={onNavigate} />
      <WorkflowCard title="Send clear, comparable quotes" scenario="Separate design fee, materials, labour, delivery and installation; list assumptions, exclusions, revisions and quote validity." nextStep="Follow up on sent quotes, log the client decision and create a project only after approval." count={awaitingQuotes.length} countLabel="draft / sent quotes" section="quotes" icon={FileText} onNavigate={onNavigate} />
      <WorkflowCard title="Coordinate materials & trades" scenario="Track supplier, trade, lead time, finish/sample approval and delivery dependencies before site work is scheduled." nextStep="Link supplier costs to a project and raise a task when a sample, order or delivery is pending." count={records.vendors.length} countLabel="saved suppliers" section="vendors" icon={PackageCheck} onNavigate={onNavigate} />
      <WorkflowCard title="Keep delivery on schedule" scenario="Review installation milestones, site readiness, client decisions, change requests and snags together for every active project." nextStep="Assign each blocker to a named owner with a due date; document approved scope changes before work proceeds." count={activeProjects.length} countLabel="active / on-hold projects" section="projects" icon={BriefcaseBusiness} onNavigate={onNavigate} />
      <WorkflowCard title="Protect cash flow by milestone" scenario="Invoice against agreed stages such as booking, design approval, material procurement and handover; reconcile each receipt." nextStep="Review balances and due dates weekly, then record a collection follow-up instead of relying on memory." count={outstandingInvoices.length} countLabel="unpaid invoices" section="invoices" icon={Wallet} onNavigate={onNavigate} />
      <WorkflowCard title="Close out & earn referrals" scenario="Before handover, confirm snag closure, final walkthrough, care instructions, keys/documents and client sign-off." nextStep="Request feedback after completion and ask permission before using project photos or testimonials in marketing." count={projectsWithoutFeedback} countLabel="completed projects to review" section="feedback" icon={HandCoins} onNavigate={onNavigate} />
      <WorkflowCard title="Follow up before leads go cold" scenario="A new enquiry needs a real response; a form submit or WhatsApp click alone is not a qualified client." nextStep="Prioritize uncontacted enquiries and record the outcome, next date and fit reason in the CRM." count={newLeads.length} countLabel="new enquiries" section="leads" icon={ArrowRight} onNavigate={onNavigate} />
    </div>
    <div className="growth-workflow-footer"><span>{openTasks.length} open task{openTasks.length === 1 ? '' : 's'} across the workspace</span><button type="button" className="growth-workflow-link" onClick={() => onNavigate('tasks')}>Open task calendar<ArrowRight size={14} /></button></div>
  </div>
}
