'use client'

import { useActionState, useMemo, useState } from 'react'
import { updateProjectCostReview } from '@/app/actions/studio'
import { ArrowRight, BarChart3, BookOpen, ExternalLink, MapPin, Search, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { eventGuides } from '@/lib/event-library'
import { competitorBenchmarks } from '@/lib/competitor-benchmarks'
import type { getStudioSnapshot } from '@/lib/studio-data'
import type { getGrowthSnapshot } from '@/lib/growth-data'

type StudioSnapshot = Awaited<ReturnType<typeof getStudioSnapshot>>
type Records = StudioSnapshot['records']
type Props = { records: Records }
type ReportProps = { records: Records; events: Awaited<ReturnType<typeof getGrowthSnapshot>>['events'] }

const DEMO_SEED_MARKER = '[ROFSIA_DEMO_SEED_V1]'
const qualifiedStages = ['qualified', 'consultation_booked', 'site_visit', 'measurement', 'proposal', 'quotation_sent', 'negotiation', 'won']
const consultationStages = ['consultation_booked', 'site_visit', 'measurement', 'proposal', 'quotation_sent', 'negotiation', 'won']
const proposalStages = ['proposal', 'quotation_sent', 'negotiation', 'won']

function money(value: number) {
  return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(value)
}

function rate(numerator: number, denominator: number) {
  return denominator ? `${((numerator / denominator) * 100).toFixed(1)}%` : '—'
}

function ProjectCostReviewControl({ projectId, projectName, confirmedAt }: { projectId: string; projectName: string; confirmedAt: Date | null }) {
  const [state, formAction, pending] = useActionState(updateProjectCostReview, null)
  const nextValue = confirmedAt ? 'false' : 'true'

  return <div className="growth-cost-review">
    <form action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="confirmed" value={nextValue} />
      <button className={`growth-cost-review-button${confirmedAt ? ' is-confirmed' : ''}`} type="submit" disabled={pending} aria-label={`${confirmedAt ? 'Reopen cost review for' : 'Confirm all project costs are recorded for'} ${projectName}`}>
        {pending ? 'Saving…' : confirmedAt ? 'Reopen review' : 'Confirm all costs recorded'}
      </button>
    </form>
    <span className="growth-cost-review-state" role="status">
      {confirmedAt ? `Confirmed ${new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium' }).format(confirmedAt)} · new linked costs reset this` : 'Not confirmed · verify every project cost first'}
    </span>
    {state?.error && <span className="growth-cost-review-error" role="alert">{state.error}</span>}
  </div>
}

function groupBy<T>(items: T[], keyFor: (item: T) => string) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = keyFor(item).trim() || 'Not set'
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
}

export function InteriorGrowthKpis({ records }: Props) {
  const leads = records.leads
  const qualified = leads.filter((lead) => qualifiedStages.includes(lead.status)).length
  const consultationStages = ['consultation_booked', 'site_visit', 'measurement', 'quotation_sent', 'proposal', 'negotiation', 'won']
  const consultationOrLater = leads.filter((lead) => consultationStages.includes(lead.status)).length
  const won = leads.filter((lead) => lead.status === 'won').length
  const sentQuotes = records.quotes.filter((quote) => quote.status !== 'draft').length
  const acceptedQuotes = records.quotes.filter((quote) => quote.status === 'accepted').length
  const budgetedProjects = records.projects.map((project) => Number(project.budget)).filter((budget) => Number.isFinite(budget) && budget > 0)
  const averageProjectBudget = budgetedProjects.length ? budgetedProjects.reduce((sum, budget) => sum + budget, 0) / budgetedProjects.length : null
  const invoiceTotal = records.invoices.reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0)
  const invoicePaid = records.invoices.reduce((sum, invoice) => sum + Number(invoice.paidAmount || 0), 0)
  const feedbackAverage = records.feedback.length ? records.feedback.reduce((sum, item) => sum + Number(item.rating || 0), 0) / records.feedback.length : null
  const projectMarginRows = records.projects.map((project) => {
    const linkedInvoices = records.invoices.filter((invoice) => invoice.projectId === project.id && !['draft', 'cancelled'].includes(invoice.status))
    const linkedExpenses = records.expenses.filter((expense) => expense.projectId === project.id)
    const invoicedRevenue = linkedInvoices.reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0)
    const directCosts = linkedExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0)
    const costsConfirmed = project.costsConfirmedAt !== null
    const hasPairedAmounts = invoicedRevenue > 0 && (directCosts > 0 || costsConfirmed)
    const grossProfit = hasPairedAmounts ? invoicedRevenue - directCosts : null
    return {
      project,
      invoicedRevenue,
      directCosts,
      grossProfit,
      grossMargin: grossProfit === null ? null : (grossProfit / invoicedRevenue) * 100,
      dataStatus: invoicedRevenue <= 0 ? 'Invoice data missing' : costsConfirmed ? 'Costs confirmed' : directCosts > 0 ? 'Estimate · confirm all costs' : 'Costs not recorded',
    }
  })
  const projectsWithMarginData = projectMarginRows.filter((row) => row.grossMargin !== null).length
  const marginInputWindowLimited = records.projects.length === 100 || records.invoices.length === 100 || records.expenses.length === 100
  const kpis = [
    { area: 'SALES PIPELINE', name: 'Qualified enquiry rate', current: rate(qualified, leads.length), meaning: 'মোট enquiry-এর মধ্যে কতটি service area, কাজের scope, budget ও timeline অনুযায়ী উপযুক্ত।', formula: 'Qualified বা পরের CRM stage ÷ loaded enquiries.', action: 'প্রথম ৩০ দিনের baseline নিন; এরপর fit checklist ও response quality উন্নত করে নিজের ৯০ দিনের লক্ষ্য ঠিক করুন।' },
    { area: 'SALES PIPELINE', name: 'Consultation / site-visit rate', current: rate(consultationOrLater, leads.length), meaning: 'কত enquiry বাস্তব consultation, measurement বা quotation পর্যায়ে এগিয়েছে—শুধু form fill নয়।', formula: 'Consultation/visit বা পরের stage-এ থাকা enquiry ÷ loaded enquiries.', action: 'যেখানে enquiry থেমে আছে তা দেখুন; confirmed consultation, site access ও measurement details দ্রুত নথিভুক্ত করুন।' },
    { area: 'SALES PIPELINE', name: 'Quote acceptance rate', current: rate(acceptedQuotes, sentQuotes), meaning: 'পাঠানো quotation-এর কত অংশ client গ্রহণ করেছে; proposal-এর scope ও price clarity যাচাই করতে সাহায্য করে।', formula: 'Accepted quotes ÷ non-draft quotes.', action: 'প্রথমে baseline তৈরি করুন; তারপর scope, exclusions, material options, payment milestones এবং follow-up-এর মান উন্নত করুন।' },
    { area: 'SALES PIPELINE', name: 'Enquiry-to-won rate', current: rate(won, leads.length), meaning: 'CRM-এ থাকা enquiry-এর কতটি confirmed project-এ পরিণত হয়েছে।', formula: 'Won enquiries ÷ loaded enquiries.', action: 'Won ও lost কাজের service type, area, budget এবং client decision কারণ মাসে একবার পর্যালোচনা করুন।' },
    { area: 'PROJECT ECONOMICS', name: 'Average recorded project budget', current: averageProjectBudget === null ? '—' : money(averageProjectBudget), meaning: 'যেসব project-এ budget লেখা আছে, সেগুলোর গড় পরিকল্পিত budget—এটি collected revenue নয়।', formula: 'Budget-সহ project-এর মোট recorded budget ÷ ঐ project-এর সংখ্যা.', action: 'Design fee, materials, labour ও installation আলাদা করে দেখুন; শুধু বড় budget নয়, বাস্তবসম্মত scope-সহ উপযুক্ত project-কে অগ্রাধিকার দিন।' },
    { area: 'CASH FLOW', name: 'Invoice collection rate', current: rate(invoicePaid, invoiceTotal), meaning: 'তৈরি করা invoice-এর কত টাকার payment ledger-এ recorded হয়েছে।', formula: 'Loaded invoices-এ paid amount-এর যোগফল ÷ invoice amount-এর যোগফল.', action: 'চুক্তির milestone অনুযায়ী invoice দিন; বকেয়া ও due date সাপ্তাহিক review করে collection follow-up করুন।' },
    { area: 'CLIENT EXPERIENCE', name: 'Client satisfaction rating', current: feedbackAverage === null ? '—' : `${feedbackAverage.toFixed(1)} / 5`, meaning: 'সম্পন্ন কাজের client feedback থেকে গড় rating; handover experience ও referral readiness বুঝতে সহায়তা করে।', formula: 'Loaded feedback rating-এর গড়; পাশে feedback count দেখানো হয়েছে.', action: 'Handover-এর পর নিয়মিত feedback চান; সমস্যা থাকলে testimonial চাওয়ার আগে সমাধান করুন।' },
    { area: 'PROJECT ECONOMICS', name: 'Project gross margin', current: projectMarginRows.length ? `${projectsWithMarginData}/${projectMarginRows.length} projects` : 'No projects', meaning: 'প্রতি project-এর billed invoice value থেকে সেই project-এর সঙ্গে যুক্ত recorded direct cost বাদ দিলে যা থাকে।', formula: 'Recorded gross profit = invoiced amount (draft/cancelled বাদ) − linked expenses; margin = gross profit ÷ invoiced amount.', action: 'প্রতিটি materials, labour, transport ও subcontractor expense যোগ করার সময় Project নির্বাচন করুন। এই margin provisional—সব direct cost reconcile না হওয়া পর্যন্ত final profitability ধরে নেবেন না।' },
    { area: 'PROJECT DELIVERY', name: 'On-time handover rate', current: 'Not measured', meaning: 'যে project-গুলো agreed handover date-এর মধ্যে শেষ হয়েছে তার অনুপাত।', formula: 'Due date-এর মধ্যে complete project ÷ due হওয়া project.', action: 'Agreed due date-এর সঙ্গে actual completion date সংরক্ষণ শুরু করুন; প্রথম ৩০ দিনের baseline-এর পর বাস্তবসম্মত target নিন।' },
  ]

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">INTERIOR BUSINESS · KPI STRATEGY</span><h2>Growth KPIs that guide decisions</h2><p>প্রতিটি KPI-এর বর্তমান reading, অর্থ, হিসাব ও পরবর্তী business action এক জায়গায় দেখুন।</p></div><span className="growth-honesty"><BookOpen size={14} /> Workspace records</span></div>
    <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>লক্ষ্য নির্ধারণের নিয়ম:</strong> বর্তমান value সর্বশেষ loaded workspace record থেকে আসে। আগে ৩০ দিনের baseline নিন, তারপর team capacity ও project economics অনুযায়ী ৯০ দিনের target ঠিক করুন—এগুলো কোনো industry benchmark নয়।</p></div>
    <div className="growth-kpi-grid" aria-label="Interior business growth KPI guide">
      {kpis.map((kpi) => <article className="growth-kpi-card" key={kpi.name}>
        <div className="growth-kpi-top"><div><span className="growth-kpi-area">{kpi.area}</span><h3>{kpi.name}</h3></div><strong>{kpi.current}</strong></div>
        <div className="growth-kpi-detail"><strong>কী বোঝায়</strong><p>{kpi.meaning}</p></div>
        <div className="growth-kpi-detail"><strong>হিসাব</strong><p>{kpi.formula}{kpi.name === 'Client satisfaction rating' && records.feedback.length > 0 ? ` · ${records.feedback.length}টি feedback` : ''}</p></div>
        <div className="growth-kpi-action"><strong>Growth action</strong><p>{kpi.action}</p></div>
      </article>)}
    </div>
    <section className="growth-report-card" aria-labelledby="project-margin-title">
      <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">PROJECT ECONOMICS</span><h3 id="project-margin-title">Project margin tracker</h3><p>প্রতি project-এর billed amount ও সেই project-এ যুক্ত খরচ মিলিয়ে provisional gross profit এবং margin দেখুন।</p></div><span className="growth-honesty">{projectsWithMarginData}/{projectMarginRows.length} with paired data</span></div>
      {projectMarginRows.length ? <div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><caption className="sr-only">Project-by-project recorded revenue, costs and provisional margin</caption><thead><tr><th scope="col">Project</th><th scope="col">Invoiced revenue</th><th scope="col">Linked costs</th><th scope="col">Recorded gross profit</th><th scope="col">Recorded margin</th><th scope="col">Cost completeness</th><th scope="col">Data status</th></tr></thead><tbody>{projectMarginRows.map((row) => <tr key={row.project.id}><th scope="row">{row.project.name}</th><td>{row.invoicedRevenue > 0 ? money(row.invoicedRevenue) : '—'}</td><td>{row.directCosts > 0 || row.project.costsConfirmedAt ? money(row.directCosts) : 'No linked costs'}</td><td>{row.grossProfit === null ? '—' : money(row.grossProfit)}</td><td>{row.grossMargin === null ? '—' : `${row.grossMargin.toFixed(1)}%`}</td><td><ProjectCostReviewControl projectId={row.project.id} projectName={row.project.name} confirmedAt={row.project.costsConfirmedAt} /></td><td>{row.dataStatus}</td></tr>)}</tbody></table></div> : <div className="growth-empty"><strong>No projects to track yet</strong><span>Create a project, then link its invoices and direct expenses to see a margin estimate.</span></div>}
      <p className="growth-analysis-footnote">{marginInputWindowLimited ? 'The project, invoice, or expense list has reached its 100-record limit; these totals may be incomplete.' : 'Only loaded project, invoice, and expense records are included.'} An unconfirmed missing cost is unavailable, never assumed to be zero; confirming records a deliberate zero-cost project when applicable. Adding a new project-linked expense clears its confirmation.</p>
    </section>
    <p className="growth-analysis-footnote">লিড, project, quote, invoice ও feedback—সব value সাম্প্রতিক সীমিত record window-এর ওপর নির্ভরশীল। On-time handover এখনো মাপা যায় না, কারণ actual completion date সংরক্ষিত নেই।</p>
  </div>
}

export function SectorIntelligence({ records }: Props) {
  const projects = groupBy(records.projects, (project) => project.propertyType || 'Not categorized')
  const leadTypes = groupBy(records.leads, (lead) => lead.projectType || 'Not categorized')
  const funnel = [
    ['New', records.leads.filter((lead) => lead.status === 'new').length],
    ['Contacted', records.leads.filter((lead) => lead.status === 'contacted').length],
    ['Qualified', records.leads.filter((lead) => lead.status === 'qualified').length],
    ['Consultation', records.leads.filter((lead) => lead.status === 'consultation_booked').length],
    ['Site visit', records.leads.filter((lead) => ['site_visit', 'measurement'].includes(lead.status)).length],
    ['Quotation / negotiation', records.leads.filter((lead) => proposalStages.includes(lead.status)).length],
    ['Won', records.leads.filter((lead) => lead.status === 'won').length],
    ['Lost', records.leads.filter((lead) => lead.status === 'lost').length],
  ]
  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">INTERIOR DESIGN CRM</span><h2>Sales funnel &amp; service mix</h2><p>Use consistent service, property and location labels to make this sample useful for decisions.</p></div><span className="growth-honesty"><MapPin size={14} /> Owner-entered</span></div>
    <div className="growth-analysis-grid">{funnel.map(([label, value]) => <article className="growth-analysis-card" key={label}><span>{label}</span><strong>{value}</strong><p>Lead status in current loaded records</p></article>)}</div>
    <div className="growth-analysis-split">
      <section><h3>Project types</h3>{projects.length ? <ul className="growth-breakdown-list">{projects.map(([label, items]) => <li key={label}><span>{label}</span><strong>{items.length} projects</strong></li>)}</ul> : <p className="growth-analysis-muted">No project categories recorded.</p>}</section>
      <section><h3>Enquiry interests</h3>{leadTypes.length ? <ul className="growth-breakdown-list">{leadTypes.map(([label, items]) => <li key={label}><span>{label}</span><strong>{items.length} enquiries</strong></li>)}</ul> : <p className="growth-analysis-muted">No enquiry project types recorded.</p>}</section>
    </div>
    <div className="growth-analysis-callout"><TrendingUp size={17} /><p><strong>Next action:</strong> {records.leads.filter((lead) => lead.status === 'new').length} enquiries are still New. Assign an owner and a due-dated follow-up task before increasing promotion.</p></div>
  </div>
}

export function CompetitorBenchmarkLibrary() {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => competitorBenchmarks.filter((firm) => `${firm.name} ${firm.segment} ${firm.publicStrength}`.toLowerCase().includes(query.trim().toLowerCase())), [query])
  return <section className="growth-benchmark-section" aria-labelledby="benchmark-title">
    <div className="growth-panel-heading"><div><span className="panel-kicker">PUBLIC WEBSITE REVIEW · BANGLADESH</span><h2 id="benchmark-title">10 market reference firms</h2><p>Curated examples, not an objective ranking. Strengths below summarize each company&apos;s own public positioning—not a claim that it is better overall.</p></div><span className="growth-honesty">Source checked Dec 2026</span></div>
    <label className="growth-benchmark-search"><Search size={16} /><span className="sr-only">Search competitor benchmarks</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search firm, segment, or strength" /></label>
    <div className="growth-benchmark-grid">{filtered.map((firm) => <article className="growth-benchmark-card" key={firm.name}>
      <div className="growth-benchmark-top"><span className="growth-data-tag">PUBLIC POSITIONING</span><a href={firm.source} target="_blank" rel="noreferrer" aria-label={`Open ${firm.name} official website`}><ExternalLink size={15} /></a></div>
      <h3>{firm.name}</h3><p className="growth-benchmark-segment">{firm.segment}</p>
      <div><strong>Visible strength</strong><p>{firm.publicStrength}</p></div>
      <div><strong>Evidence note</strong><p>{firm.evidence}</p></div>
      <div className="growth-benchmark-opportunity"><strong>Rofsia counter-play</strong><p>{firm.rofsiaOpportunity}</p></div>
      <a className="growth-benchmark-source" href={firm.source} target="_blank" rel="noreferrer">Open official source <ExternalLink size={13} /></a>
    </article>)}</div>
    {!filtered.length && <div className="growth-empty"><strong>No matching firms</strong><span>Try a shorter search term.</span></div>}
    <p className="growth-analysis-footnote">Profiles are snapshots of public company websites, checked December 2026. Scale, awards, client counts and delivery claims belong to the firms themselves and are not independently audited. Treat the counter-plays as hypotheses to test—not confirmed competitor weaknesses.</p>
  </section>
}

export function InteriorGrowthReport({ records, events }: ReportProps) {
  const [range, setRange] = useState('30')
  const cutoff = range === 'all' ? 0 : Date.now() - Number(range) * 86_400_000
  const realLeads = records.leads.filter((lead) => !lead.notes?.includes(DEMO_SEED_MARKER))
  const leads = realLeads.filter((lead) => range === 'all' || lead.createdAt.getTime() >= cutoff)
  const realEvents = events.filter((event) => event.context?.demo !== true && !event.source?.startsWith('DEMO ·'))
  const reportEvents = realEvents.filter((event) => range === 'all' || new Date(event.occurredAt).getTime() >= cutoff)
  const eventCounts = new Map<string, number>()
  for (const event of reportEvents) eventCounts.set(event.eventName, (eventCounts.get(event.eventName) ?? 0) + 1)
  const qualified = leads.filter((lead) => qualifiedStages.includes(lead.status)).length
  const consultations = leads.filter((lead) => consultationStages.includes(lead.status)).length
  const proposal = leads.filter((lead) => proposalStages.includes(lead.status)).length
  const won = leads.filter((lead) => lead.status === 'won').length
  const sourceComplete = leads.filter((lead) => lead.source?.trim() && !['unknown', 'not set'].includes(lead.source.trim().toLowerCase())).length
  const collection = records.payments.filter((payment) => range === 'all' || payment.paidAt.getTime() >= cutoff).reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
  const realCampaigns = records.campaigns.filter((campaign) => !campaign.name.startsWith('DEMO ·'))
  const spend = realCampaigns.reduce((sum, campaign) => sum + Number(campaign.spend || 0), 0)
  const estimatedQualifiedPipeline = leads.filter((lead) => qualifiedStages.includes(lead.status)).reduce((sum, lead) => sum + Number(lead.estimatedValue || 0), 0)
  const overdueInvoices = records.invoices.filter((invoice) => !invoice.notes?.includes(DEMO_SEED_MARKER) && invoice.dueAt && new Date(`${invoice.dueAt}T23:59:59`).getTime() < Date.now() && Number(invoice.amount) > Number(invoice.paidAmount)).length
  const byChannel = groupBy(leads, (lead) => lead.source)
  const byService = groupBy(leads, (lead) => lead.projectType || 'Not set')
  const interestEvents = reportEvents.filter((event) => ['portfolio_view', 'service_view', 'material_guide_view', 'design_package_view'].includes(event.eventName))
  const byInterest = groupBy(interestEvents, (event) => String(event.context.portfolio_project_type || event.context.service_line || event.context.package_type || event.landingPage || event.eventName))
  const eventCount = (name: string) => eventCounts.get(name) ?? 0
  const sourceCoverage = rate(sourceComplete, leads.length)
  const qualifiedRate = rate(qualified, leads.length)
  const leadWinRate = rate(won, leads.length)
  const rangeLabel = range === 'all' ? 'All loaded records' : `Last ${range} days`
  const campaignKey = (value: string | null | undefined) => value?.trim().toLocaleLowerCase() ?? ''
  const campaignNames = new Map<string, string>()
  for (const campaign of realCampaigns) campaignNames.set(campaignKey(campaign.name), campaign.name)
  for (const lead of leads) if (lead.campaign?.trim()) campaignNames.set(campaignKey(lead.campaign), campaignNames.get(campaignKey(lead.campaign)) ?? lead.campaign.trim())
  for (const event of reportEvents) if (event.campaign?.trim()) campaignNames.set(campaignKey(event.campaign), campaignNames.get(campaignKey(event.campaign)) ?? event.campaign.trim())
  const campaignAttribution = [...campaignNames.entries()].map(([key, name]) => {
    const campaignLeads = leads.filter((lead) => campaignKey(lead.campaign) === key)
    const campaignEvents = reportEvents.filter((event) => campaignKey(event.campaign) === key)
    const registeredCampaign = realCampaigns.find((campaign) => campaignKey(campaign.name) === key)
    const sourceLabels = new Set([...campaignLeads.map((lead) => lead.source), ...campaignEvents.map((event) => event.source)].filter((value): value is string => Boolean(value?.trim())))
    const mediumLabels = new Set([...campaignLeads.map((lead) => lead.medium), ...campaignEvents.map((event) => event.medium)].filter((value): value is string => Boolean(value?.trim())))
    const dimensions = [
      ...[...sourceLabels].map((value) => `source: ${value}`),
      ...[...mediumLabels].map((value) => `medium: ${value}`),
    ]
    const qualifiedLeads = campaignLeads.filter((lead) => qualifiedStages.includes(lead.status))
    return {
      name,
      channel: registeredCampaign?.channel ?? 'Not registered',
      dimensions,
      events: campaignEvents.length,
      enquiries: campaignLeads.length,
      qualified: qualifiedLeads.length,
      won: campaignLeads.filter((lead) => lead.status === 'won').length,
      pipeline: qualifiedLeads.reduce((sum, lead) => sum + Number(lead.estimatedValue || 0), 0),
      spend: registeredCampaign ? Number(registeredCampaign.spend || 0) : null,
    }
  }).sort((a, b) => b.enquiries - a.enquiries || b.events - a.events || a.name.localeCompare(b.name))

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">OWNER VIEW · CRM + EVENT LEDGER</span><h2>Acquisition to paid project</h2><p>Follow recorded interest, CRM stage, and cash collection using your workspace records—not modeled sessions.</p></div><span className="growth-honesty"><BarChart3 size={14} /> Real records · demo rows excluded</span></div>
    <div className="growth-report-filters"><label htmlFor="growth-report-range">Lead and event cohort<select id="growth-report-range" value={range} onChange={(event) => setRange(event.target.value)}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="all">All loaded records</option></select></label><span>{rangeLabel} · {leads.length} enquiries · {reportEvents.length} event rows</span></div>
    <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>Source-aware, not fabricated.</strong> Seeded demo rows are excluded. Visit and contact counts are event-ledger rows, not unique users or sessions; CRM stages show the lead&apos;s current status, not historical stage transitions. Campaign spend is owner-entered and lifetime; ROAS stays unavailable until verified campaign-linked revenue exists.</p></div>
    <div className="growth-report-kpis" aria-label="Actual workspace results">
      <article className="growth-report-kpi"><span>Enquiries in cohort</span><strong>{leads.length}</strong><p>Real CRM leads created in {rangeLabel.toLowerCase()} · max 100 loaded.</p></article>
      <article className="growth-report-kpi"><span>Qualified or later</span><strong>{qualified}</strong><p>{qualifiedRate} of cohort by current CRM stage.</p></article>
      <article className="growth-report-kpi"><span>Consultation or later</span><strong>{consultations}</strong><p>Cumulative current stage includes proposal and won.</p></article>
      <article className="growth-report-kpi"><span>Proposal or later</span><strong>{proposal}</strong><p>Proposal, quotation, negotiation or won.</p></article>
      <article className="growth-report-kpi"><span>Won</span><strong>{won}</strong><p>{leadWinRate} of cohort currently marked won.</p></article>
      <article className="growth-report-kpi"><span>Cash collected</span><strong>{money(collection)}</strong><p>Payments recorded in {rangeLabel.toLowerCase()} · max 500 loaded.</p></article>
      <article className="growth-report-kpi"><span>Campaign spend</span><strong>{money(spend)}</strong><p>All-time owner-entered spend · demo campaigns excluded.</p></article>
      <article className="growth-report-kpi"><span>Overdue invoices</span><strong>{overdueInvoices}</strong><p>Real loaded invoices past due with an open balance.</p></article>
      <article className="growth-report-kpi"><span>Portfolio detail views</span><strong>{eventCount('portfolio_view')}</strong><p>Recorded event rows · not deduplicated visitors.</p></article>
      <article className="growth-report-kpi"><span>Service detail views</span><strong>{eventCount('service_view')}</strong><p>Recorded interest events from this workspace.</p></article>
      <article className="growth-report-kpi"><span>Recorded page views</span><strong>{eventCount('page_view')}</strong><p>Event ledger rows only; not GA4 sessions.</p></article>
      <article className="growth-report-kpi"><span>WhatsApp clicks</span><strong>{eventCount('whatsapp_click')}</strong><p>Click intent only; no conversation data.</p></article>
      <article className="growth-report-kpi"><span>Call clicks</span><strong>{eventCount('call_click')}</strong><p>Click intent only; no connected-call claim.</p></article>
      <article className="growth-report-kpi"><span>Qualified pipeline estimate</span><strong>{money(estimatedQualifiedPipeline)}</strong><p>CRM estimates · not signed value or cash.</p></article>
      <article className="growth-report-kpi"><span>Campaign ROAS</span><strong>Unavailable</strong><p>No verified campaign-to-paid-project attribution is stored.</p></article>
    </div>
    <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">CRM SOURCE SEGMENTATION</span><h2>Lead source → qualification → win</h2><p>Owner-entered source compared with current CRM outcomes; source labels are not verified ad attribution.</p></div></div>
    <section className="growth-report-card" aria-labelledby="campaign-attribution-title">
      <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">UTM + CRM CAMPAIGN MATCH</span><h3 id="campaign-attribution-title">Campaign attribution overview</h3><p>Match exact campaign labels from lead records and tagged event rows. Campaign spend is lifetime owner-entered data; outcomes are current CRM stages.</p></div><span className="growth-honesty">{campaignAttribution.length} campaign labels</span></div>
      {campaignAttribution.length ? <div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><caption className="sr-only">Campaign-tagged events, enquiries, current outcomes, estimated qualified pipeline, and recorded lifetime spend</caption><thead><tr><th scope="col">Campaign</th><th scope="col">Registered channel</th><th scope="col">Source / medium labels</th><th scope="col">Tagged events</th><th scope="col">Enquiries</th><th scope="col">Qualified or later</th><th scope="col">Won</th><th scope="col">Qualified pipeline estimate</th><th scope="col">Lifetime spend</th></tr></thead><tbody>{campaignAttribution.map((row) => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.channel}</td><td>{row.dimensions.join(' · ') || 'Not recorded'}</td><td>{row.events}</td><td>{row.enquiries}</td><td>{row.qualified}</td><td>{row.won}</td><td>{money(row.pipeline)}</td><td>{row.spend === null ? 'Not registered' : money(row.spend)}</td></tr>)}</tbody></table></div> : <div className="growth-empty"><strong>No campaign labels in this cohort</strong><span>Add campaign names consistently to enquiries and tagged event records to see attribution context here.</span></div>}
      <p className="growth-analysis-footnote">Campaign names are matched case-insensitively across manually recorded fields; similar but differently spelled labels remain separate. Tagged events are rows, not unique visitors. Spend is not time-filtered. Estimated pipeline is not signed revenue, collected cash, or ROAS.</p>
    </section>
    <div className="growth-report-columns">
      <section className="growth-report-card"><h3>Recorded source performance</h3><p>Filtered lead cohort by recorded source. Compare counts, not causal channel effectiveness.</p><div className="growth-channel-bars">{byChannel.length ? byChannel.map(([name, items]) => <div className="growth-channel-bar" key={name}><span>{name}</span><div className="growth-channel-track" aria-label={`${items.length} enquiries`}><div className="growth-channel-fill" style={{ width: `${items.length / Math.max(1, ...byChannel.map(([, group]) => group.length)) * 100}%` }} /></div><strong>{items.length} leads · {items.filter((lead) => qualifiedStages.includes(lead.status)).length} qualified · {items.filter((lead) => lead.status === 'won').length} won</strong></div>) : <p className="growth-analysis-muted">No real leads in this period.</p>}</div></section>
      <section className="growth-report-card"><h3>Funnel review</h3><p>Current-stage distribution in the selected creation cohort—not timestamped conversion rates.</p><div className="growth-funnel-row"><span>Source label present</span><strong>{sourceCoverage} <small>· {sourceComplete}/{leads.length}</small></strong></div><div className="growth-funnel-row"><span>Qualified or later</span><strong>{qualifiedRate} <small>· {qualified}</small></strong></div><div className="growth-funnel-row"><span>Consultation or later</span><strong>{qualified ? rate(consultations, qualified) : '—'} <small>· {consultations}</small></strong></div><div className="growth-funnel-row"><span>Proposal or later</span><strong>{qualified ? rate(proposal, qualified) : '—'} <small>· {proposal}</small></strong></div><div className="growth-funnel-row"><span>Won</span><strong>{leadWinRate} <small>· {won}</small></strong></div><div className="growth-analysis-callout"><TrendingUp size={16} /><p><strong>Better next step:</strong> standardize source/campaign at intake, then review where current leads stall. Historical conversion time needs stage-change timestamps before it can be calculated accurately.</p></div></section>
    </div>
    <div className="growth-report-columns">
      <section className="growth-report-card"><h3>Lead outcomes by service interest</h3><p>Real CRM project-type segments; estimates reflect qualified-or-later records, not signed value.</p><div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th scope="col">Service / project type</th><th scope="col">Enquiries</th><th scope="col">Qualified or later</th><th scope="col">Consult / visit or later</th><th scope="col">Won</th><th scope="col">Pipeline estimate</th></tr></thead><tbody>{byService.map(([name, items]) => <tr key={name}><th scope="row">{name}</th><td>{items.length}</td><td>{items.filter((lead) => qualifiedStages.includes(lead.status)).length}</td><td>{items.filter((lead) => consultationStages.includes(lead.status)).length}</td><td>{items.filter((lead) => lead.status === 'won').length}</td><td>{money(items.filter((lead) => qualifiedStages.includes(lead.status)).reduce((sum, lead) => sum + Number(lead.estimatedValue || 0), 0))}</td></tr>)}</tbody></table></div>{!byService.length && <p className="growth-analysis-muted">No real service segments in this period.</p>}</section>
      <section className="growth-report-card"><h3>Recorded portfolio &amp; service interest</h3><p>Ledger rows only. Repeated events can come from one visitor; no session or person deduplication is available.</p><div className="growth-funnel-row"><span>Portfolio detail views</span><strong>{eventCount('portfolio_view')}</strong></div><div className="growth-funnel-row"><span>Service detail views</span><strong>{eventCount('service_view')}</strong></div><div className="growth-funnel-row"><span>Material / package views</span><strong>{eventCount('material_guide_view') + eventCount('design_package_view')}</strong></div><div className="growth-funnel-row"><span>Phone / WhatsApp clicks</span><strong>{eventCount('call_click')} / {eventCount('whatsapp_click')}</strong></div>{byInterest.length > 0 && <div className="growth-interest-list"><strong>Recorded project or page interests</strong>{byInterest.slice(0, 6).map(([name, items]) => <div className="growth-funnel-row" key={name}><span>{name}</span><strong>{items.length} events</strong></div>)}</div>}<div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th scope="col">Business stage</th><th scope="col">Event name</th><th scope="col">Rows</th><th scope="col">Tracking definition</th></tr></thead><tbody>{eventGuides.map(({ name, category, description }) => { const count = eventCount(name); return <tr key={name}><td>{category}</td><th scope="row"><code>{name}</code></th><td>{count}</td><td>{description}</td></tr> })}</tbody></table></div><p className="growth-analysis-footnote">Rows cover the newest 100 loaded events. Zero means no matching event row was recorded in this period; it does not prove the website tag is missing. Events are not deduplicated people or sessions.</p></section>
    </div>
    <section className="growth-report-card"><h3>90-day growth priorities</h3><p>Practical operating targets; treat these as internal hypotheses until a 30-day real-data baseline and adequate sample size exist.</p><div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th scope="col">Priority</th><th scope="col">Current evidence</th><th scope="col">Suggested next action</th></tr></thead><tbody>
      <tr><th scope="row">Attribution quality</th><td>{sourceCoverage} of cohort has a non-empty source label.</td><td>Require normalized source, medium, campaign and service on new enquiries; keep unknown distinct from direct.</td></tr>
      <tr><th scope="row">Lead qualification</th><td>{qualified} qualified-or-later leads in this cohort.</td><td>Record fit dimensions consistently: location, scope, budget band and timeline.</td></tr>
      <tr><th scope="row">Stage velocity</th><td>Not measurable: stage-change timestamps are not stored.</td><td>Add an auditable lead-stage history before reporting response SLA or conversion time.</td></tr>
      <tr><th scope="row">Cash collection</th><td>{money(collection)} recorded in period.</td><td>Use payment ledger dates and invoice aging for collection reviews; avoid counting invoice face value as cash.</td></tr>
      <tr><th scope="row">Campaign ROAS</th><td>Unavailable · spend and paid revenue are not joined by campaign.</td><td>Persist platform spend and connect won project payments to an explicit attribution model before calculating ROAS.</td></tr>
      <tr><th scope="row">Tracking integrity</th><td>{reportEvents.length} non-seeded event rows · not platform-verified.</td><td>Validate consent, event IDs, deduplication and test/live status before using events for bidding or remarketing.</td></tr>
    </tbody></table></div></section>
    <p className="growth-analysis-footnote">Data scope: at most the newest 100 leads/invoices/campaigns and 500 payments; events are limited to the newest 100. Demo-seeded leads, campaigns and flagged demo events are excluded. Current CRM status is not a historical funnel; blank or unmeasured metrics are not treated as zero. Campaign spend remains all-time because the record stores a lifetime total, not daily spend.</p>
  </div>
}

const signalChartConfig = { count: { label: 'Records', color: 'var(--chart-1)' } } satisfies ChartConfig
const demoSignalCounts = [3, 2, 1, 4, 1]

export function GrowthSignals({ records, onNavigate }: { records: Records; onNavigate: (section: 'leads' | 'projects' | 'quotes' | 'tasks' | 'invoices') => void }) {
  const [mode, setMode] = useState<'workspace' | 'demo'>('workspace')
  const now = Date.now()
  const sevenDaysFromNow = now + 7 * 24 * 60 * 60 * 1000
  const uncontacted = records.leads.filter((lead) => lead.status === 'new' && now - lead.createdAt.getTime() > 48 * 60 * 60 * 1000)
  const lateTasks = records.tasks.filter((task) => task.status !== 'done' && task.dueAt && task.dueAt.getTime() < now)
  const lateProjects = records.projects.filter((project) => project.status === 'active' && project.dueDate && new Date(`${project.dueDate}T23:59:59`).getTime() < now)
  const quotesExpiringSoon = records.quotes.filter((quote) => quote.status === 'sent' && quote.validUntil && new Date(`${quote.validUntil}T23:59:59`).getTime() >= now && new Date(`${quote.validUntil}T00:00:00`).getTime() <= sevenDaysFromNow)
  const overdueInvoices = records.invoices.filter((invoice) => invoice.status !== 'paid' && invoice.status !== 'cancelled' && Number(invoice.paidAmount) < Number(invoice.amount) && invoice.dueAt && new Date(`${invoice.dueAt}T23:59:59`).getTime() < now)
  const signals = [
    { title: 'Uncontacted enquiries · 48h+', chartLabel: 'Uncontacted enquiries', count: uncontacted.length, rule: 'Status is New and created more than 48 hours ago.', detail: 'Older new enquiries may be waiting for a first reply. Check the record and assign a human follow-up.', action: 'Review enquiries', section: 'leads' as const },
    { title: 'Sent quotes expiring · 7 days', chartLabel: 'Quotes expiring', count: quotesExpiringSoon.length, rule: 'Status is Sent and the validity date falls within the next 7 days.', detail: 'Confirm scope and timing with the client, then record accept, revise, or decline.', action: 'Review quotes', section: 'quotes' as const },
    { title: 'Overdue invoices with balance', chartLabel: 'Overdue invoices', count: overdueInvoices.length, rule: 'Due date has passed and paid amount is lower than invoice amount.', detail: 'Check the payment ledger before arranging a respectful payment reminder.', action: 'Review invoices', section: 'invoices' as const },
    { title: 'Overdue studio tasks', chartLabel: 'Overdue tasks', count: lateTasks.length, rule: 'Task is not Done and its due date is before today.', detail: 'Reassign or reschedule the task and check whether a client or project is blocked.', action: 'Review tasks', section: 'tasks' as const },
    { title: 'Projects past target handover', chartLabel: 'Late projects', count: lateProjects.length, rule: 'Project is Active and its target due date has passed.', detail: 'Confirm a revised date with the client and update the project record.', action: 'Review projects', section: 'projects' as const },
  ]
  const displayedSignals = signals.map((signal, index) => ({ ...signal, count: mode === 'demo' ? demoSignalCounts[index] : signal.count }))
  const signalsToReview = displayedSignals.filter((signal) => signal.count > 0).length
  const chartRows = displayedSignals.map(({ chartLabel, count }) => ({ name: chartLabel, count }))

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">TRANSPARENT RULES · HUMAN REVIEW</span><h2>Actionable growth signals</h2><p>Live mode counts only matching records in your workspace. Switch to the labeled sample to see how the rules work.</p></div><span className="growth-honesty"><TrendingUp size={14} /> {signalsToReview} of {signals.length} checks need review</span></div>
    <div className="growth-signal-toolbar" role="group" aria-label="Growth signal data mode"><button type="button" className={mode === 'workspace' ? 'is-active' : ''} aria-pressed={mode === 'workspace'} onClick={() => setMode('workspace')}>Workspace data</button><button type="button" className={mode === 'demo' ? 'is-active' : ''} aria-pressed={mode === 'demo'} onClick={() => setMode('demo')}>Demo sample</button><span>{mode === 'workspace' ? 'Private CRM records · latest loaded window' : 'Synthetic counts · not your records'}</span></div>
    {mode === 'demo' && <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>Demo data only.</strong> Sample counts (3, 2, 1, 4, 1) are invented to demonstrate the rules. They do not describe Rofsia, customers, or real business performance and cannot open real records.</p></div>}
    <section className="growth-signal-chart-card" aria-labelledby="growth-signal-chart-title"><div className="growth-signal-chart-heading"><div><h3 id="growth-signal-chart-title">Records matching each rule</h3><p>{mode === 'workspace' ? 'Counts from current private workspace records' : 'Illustrative sample counts for the five rules'}</p></div><span className="growth-honesty">{mode === 'workspace' ? 'LIVE WORKSPACE' : 'DEMO'}</span></div><ChartContainer config={signalChartConfig} className="growth-signal-chart"><BarChart data={chartRows} layout="vertical" margin={{ left: 8, right: 16 }}><CartesianGrid horizontal={false} stroke="var(--border)" /><XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} /><YAxis dataKey="name" type="category" width={145} tickLine={false} axisLine={false} /><Tooltip content={<ChartTooltipContent />} /><Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} /></BarChart></ChartContainer></section>
    <div className="growth-analysis-grid">{displayedSignals.map((signal) => {
      const needsReview = signal.count > 0
      return <article className={`growth-analysis-card growth-signal-card ${needsReview ? 'is-actionable' : ''}`} key={signal.title}>
        <div className="growth-record-top"><span>{signal.title}</span><span>{needsReview ? 'NEEDS REVIEW' : 'NO MATCHES'}</span></div>
        <strong>{signal.count}</strong>
        <div className="growth-signal-explanation"><span>Detection rule</span><p>{signal.rule}</p></div>
        <div className="growth-signal-explanation"><span>Why it matters</span><p>{signal.detail}</p></div>
        {mode === 'workspace' && needsReview && <button className="growth-signal-action" type="button" onClick={() => onNavigate(signal.section)}>{signal.action}<ArrowRight size={14} /></button>}
        {mode === 'demo' && <span className="growth-signal-demo-note">Sample only · no record linked</span>}
      </article>
    })}</div>
    <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>How to use live signals:</strong> open matching records, verify details, and choose a human follow-up; nothing is sent automatically. Counts are based on at most the latest 100 records per module, so zero matches is not a whole-account guarantee. Demo mode is illustrative only.</p></div>
  </div>
}
