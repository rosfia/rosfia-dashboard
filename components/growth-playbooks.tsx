import { ArrowRight, CheckCircle2, CircleDollarSign, ClipboardList, Compass, MessageSquareText, ShieldCheck, Timer } from 'lucide-react'
import type { getStudioSnapshot } from '@/lib/studio-data'

type Records = Awaited<ReturnType<typeof getStudioSnapshot>>['records']

const decisionUseCases = [
  {
    trigger: 'A new enquiry is still in New after one business day',
    decision: 'Assign one person to respond before adding more lead volume.',
    work: 'Open the enquiry, confirm phone/email and service, create a due-today follow-up task, then log the contact outcome.',
    measure: 'Share of new leads contacted within one business day',
    icon: Timer,
  },
  {
    trigger: 'Many enquiries are not reaching Qualified',
    decision: 'Fix fit and clarity before changing the ad budget.',
    work: 'Review the last 10 lost/unqualified leads; tag service, area, budget band and reason; simplify the enquiry form if the same question blocks them.',
    measure: 'Qualified leads ÷ enquiries, by source and service',
    icon: Compass,
  },
  {
    trigger: 'Qualified enquiries stall before consultation or site visit',
    decision: 'Test a clearer consultation offer and faster appointment handoff.',
    work: 'Offer two appointment windows, confirm who attends, record the site address/area and create a reminder. Do not count a link click as a booked visit.',
    measure: 'Consultations/site visits ÷ qualified enquiries',
    icon: MessageSquareText,
  },
  {
    trigger: 'Proposals are sent but few move to Won',
    decision: 'Improve proposal confidence before discounting.',
    work: 'Audit three recent proposals for itemized scope, exclusions, material alternatives, milestones, validity date and a scheduled follow-up.',
    measure: 'Won projects ÷ proposal-stage leads; discount rate separately',
    icon: ClipboardList,
  },
  {
    trigger: 'An invoice is overdue or project cash is tight',
    decision: 'Review cash timing and payment milestones before taking another low-margin job.',
    work: 'Open overdue invoices, confirm payment status with the client, assign a collection task and reconcile receipts against the payment ledger.',
    measure: 'Overdue balance and days past due—not invoice count alone',
    icon: CircleDollarSign,
  },
  {
    trigger: 'A channel looks busy but source or outcome data is incomplete',
    decision: 'Do not scale spend until spend and won revenue can be reconciled.',
    work: 'Standardize campaign names, capture the source on every lead, verify the conversion event with consent, and compare a full 30-day cohort.',
    measure: 'Source completeness; verified cost per qualified lead; attributed collected revenue',
    icon: ShieldCheck,
  },
]

const roadmap = [
  { phase: 'Days 1–30 · Make the basics reliable', owner: 'Owner + sales lead', tasks: ['Choose one lead owner and a backup; review the New queue every morning.', 'Set a simple fit checklist: service, area, scope, budget band, timeline and decision maker.', 'Standardize source, medium, campaign, service type and lost reason in CRM.', 'Create a proposal checklist: scope, exclusions, material options, schedule, payment stages and expiry.', 'Take a 30-day baseline: enquiry count, source coverage, qualified rate, stage aging, overdue balance.'], checkpoint: 'Baseline signed off; every new enquiry has an owner, next action and source.' },
  { phase: 'Days 31–60 · Improve conversion and delivery', owner: 'Sales lead + project manager', tasks: ['Review the 10 most recent lost or stalled leads; group by actual reason, not assumptions.', 'Pilot a one-business-day response SLA and a two-business-day proposal follow-up task.', 'Publish 3 case studies with client permission: brief, constraints, materials, timeline and finished result.', 'Audit active projects weekly for schedule variance, pending client decisions and change orders.', 'Reconcile invoice balances and payment receipts; create a weekly overdue follow-up queue.'], checkpoint: 'Compare the same funnel definitions to day 1–30; keep only changes that improve qualified movement or cash discipline.' },
  { phase: 'Days 61–90 · Invest where evidence supports it', owner: 'Owner + marketing lead', tasks: ['Compare lead quality and won outcomes by service, area and source over a full 30-day period.', 'Test one small, capped campaign or landing-page change; define a stop rule before spending.', 'Verify analytics events with consent and a test submission; do not send message contents or personal data.', 'Set a capacity limit with delivery team before promising a new project start date.', 'Review the 90-day scorecard; set next-quarter targets from actual capacity, margin and collected cash.'], checkpoint: 'Owner chooses scale, refine or stop for each channel based on verified costs and business outcomes.' },
]

export function OwnerDecisionPlaybook({ records }: { records: Records }) {
  const overdue = records.invoices.filter((invoice) => invoice.dueAt && new Date(`${invoice.dueAt}T23:59:59`).getTime() < Date.now() && Number(invoice.amount) > Number(invoice.paidAmount)).length
  const newLeads = records.leads.filter((lead) => lead.status === 'new').length
  return <div className="growth-analysis-stack">
    <div className="growth-analysis-callout"><ShieldCheck size={17} /><p><strong>Decision discipline:</strong> treat each item as a playbook, not an automated recommendation. Check the trigger in your records, assign an owner, take the action, then review the named KPI.</p></div>
    <div className="growth-playbook-current"><strong>Current workspace cues</strong><span>{newLeads} leads currently in New</span><span>{overdue} overdue invoices in loaded records</span><span>Use Growth signals and actual records to verify the cue before acting</span></div>
    <div className="growth-decision-grid">{decisionUseCases.map(({ trigger, decision, work, measure, icon: Icon }) => <article className="growth-decision-card" key={trigger}>
      <span className="growth-decision-icon"><Icon size={17} /></span><span className="panel-kicker">WHEN THIS HAPPENS</span><h3>{trigger}</h3>
      <div><strong>Owner decision</strong><p>{decision}</p></div>
      <div><strong>Real work to do</strong><p>{work}</p></div>
      <div className="growth-decision-measure"><strong>Review this KPI</strong><p>{measure}</p></div>
    </article>)}</div>
  </div>
}

export function NinetyDayRoadmap() {
  return <div className="growth-analysis-stack">
    <div className="growth-analysis-callout"><ClipboardList size={17} /><p><strong>How to use this plan:</strong> create the actions you accept as roadmap records, assign a named owner and due date, and update status weekly. Targets are operating hypotheses; establish a real 30-day baseline before locking numeric growth goals.</p></div>
    <div className="growth-roadmap-timeline">{roadmap.map((phase) => <section className="growth-roadmap-phase" key={phase.phase}>
      <div className="growth-roadmap-heading"><div><span className="panel-kicker">OWNER · {phase.owner}</span><h3>{phase.phase}</h3></div><ArrowRight size={17} /></div>
      <ul>{phase.tasks.map((task) => <li key={task}><CheckCircle2 size={15} /><span>{task}</span></li>)}</ul>
      <p className="growth-roadmap-checkpoint"><strong>Exit check:</strong> {phase.checkpoint}</p>
    </section>)}</div>
  </div>
}
