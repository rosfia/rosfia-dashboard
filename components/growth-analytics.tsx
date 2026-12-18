'use client'

import { useActionState, useMemo, useState } from 'react'
import { updateProjectCostReview } from '@/app/actions/studio'
import { ArrowRight, BarChart3, BookOpen, ExternalLink, MapPin, Search, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { competitorBenchmarks } from '@/lib/competitor-benchmarks'
import type { getStudioSnapshot } from '@/lib/studio-data'

type StudioSnapshot = Awaited<ReturnType<typeof getStudioSnapshot>>
type Records = StudioSnapshot['records']
type Props = { records: Records }

const qualifiedStages = ['qualified', 'consultation_booked', 'site_visit', 'measurement', 'proposal', 'quotation_sent', 'negotiation', 'won']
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

export function InteriorGrowthReport({ records }: Props) {
  const leads = records.leads
  const qualified = leads.filter((lead) => qualifiedStages.includes(lead.status)).length
  const consultations = leads.filter((lead) => ['consultation_booked', 'site_visit', 'measurement'].includes(lead.status)).length
  const proposal = leads.filter((lead) => proposalStages.includes(lead.status)).length
  const won = leads.filter((lead) => lead.status === 'won').length
  const sourceComplete = leads.filter((lead) => lead.source?.trim() && !['unknown', 'not set'].includes(lead.source.trim().toLowerCase())).length
  const collection = records.payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
  const spend = records.campaigns.reduce((sum, campaign) => sum + Number(campaign.spend || 0), 0)
  const overdueInvoices = records.invoices.filter((invoice) => invoice.dueAt && new Date(`${invoice.dueAt}T23:59:59`).getTime() < Date.now() && Number(invoice.amount) > Number(invoice.paidAmount)).length
  const byChannel = groupBy(leads, (lead) => lead.source)
  const sourceCoverage = rate(sourceComplete, leads.length)
  const qualifiedRate = rate(qualified, leads.length)
  const leadWinRate = rate(won, leads.length)

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">OWNER VIEW · REAL WORKSPACE RECORDS</span><h2>Marketing to booked projects</h2><p>Use the CRM stages, campaigns, invoices and payment ledger to see what is known—and what is still missing.</p></div><span className="growth-honesty"><BarChart3 size={14} /> Live workspace sample</span></div>
    <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>No fabricated campaign data.</strong> These numbers are computed from your workspace records. Website visits, ad clicks and platform-attributed revenue are omitted until a verified source is connected.</p></div>
    <div className="growth-report-kpis" aria-label="Actual workspace results">
      <article className="growth-report-kpi"><span>Enquiries loaded</span><strong>{leads.length}</strong><p>CRM records · latest loaded window.</p></article>
      <article className="growth-report-kpi"><span>Qualified or later</span><strong>{qualified}</strong><p>{qualifiedRate} of enquiries by current CRM stage.</p></article>
      <article className="growth-report-kpi"><span>Consultations / visits</span><strong>{consultations}</strong><p>Booked consultation, site visit or measurement.</p></article>
      <article className="growth-report-kpi"><span>Proposal stage</span><strong>{proposal}</strong><p>Proposal, quotation, negotiation or won.</p></article>
      <article className="growth-report-kpi"><span>Won</span><strong>{won}</strong><p>{leadWinRate} of loaded enquiries marked won.</p></article>
      <article className="growth-report-kpi"><span>Collected cash</span><strong>{money(collection)}</strong><p>Payment ledger total in the loaded window.</p></article>
      <article className="growth-report-kpi"><span>Campaign spend</span><strong>{money(spend)}</strong><p>Owner-entered campaign records only.</p></article>
      <article className="growth-report-kpi"><span>Overdue invoices</span><strong>{overdueInvoices}</strong><p>Loaded invoices past due with a remaining balance.</p></article>
    </div>
    <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">REAL RECORDS · MANUAL SOURCE</span><h2>Enquiries by source</h2><p>Use this to decide what to investigate next, not to declare marketing ROI.</p></div></div>
    <div className="growth-report-columns">
      <section className="growth-report-card"><h3>What channels are recorded?</h3><p>Counts from current CRM lead sources. Missing or inconsistent labels weaken comparisons.</p><div className="growth-channel-bars">{byChannel.length ? byChannel.map(([name, items]) => <div className="growth-channel-bar" key={name}><span>{name}</span><div className="growth-channel-track" aria-label={`${items.length} enquiries`}><div className="growth-channel-fill" style={{ width: `${items.length / Math.max(1, ...byChannel.map(([, group]) => group.length)) * 100}%` }} /></div><strong>{items.length} · {rate(items.filter((lead) => lead.status === 'won').length, items.length)} won rate</strong></div>) : <p className="growth-analysis-muted">No leads recorded yet.</p>}</div></section>
      <section className="growth-report-card"><h3>Where to act next</h3><p>Choose the action based on the stage where real leads are currently stalled.</p><div className="growth-funnel-row"><span>Source captured</span><strong>{sourceCoverage} <small>· current</small></strong></div><div className="growth-funnel-row"><span>Enquiry → qualified</span><strong>{qualifiedRate} <small>· {qualified}</small></strong></div><div className="growth-funnel-row"><span>Qualified → consultation</span><strong>{qualified ? rate(consultations, qualified) : '—'} <small>· {consultations}</small></strong></div><div className="growth-funnel-row"><span>Proposal-stage → won</span><strong>{proposal ? rate(won, proposal) : '—'} <small>· {won}</small></strong></div><div className="growth-analysis-callout"><TrendingUp size={16} /><p><strong>Decision rule:</strong> if source capture is weak, fix intake first; if new leads wait, assign follow-up; if proposals stall, audit scope clarity and follow-up timing.</p></div></section>
    </div>
    <section className="growth-report-card"><h3>90-day KPI plan · owner-set targets</h3><p>These are operating targets to review after a 30-day baseline—not claimed industry averages. Adjust them to team capacity and project economics.</p><div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th>KPI</th><th>Current baseline</th><th>90-day target</th><th>How to measure / action</th></tr></thead><tbody>
      <tr><th scope="row">Lead source captured</th><td>{sourceCoverage}</td><td>≥ 90% of new leads</td><td>Require source, campaign and service on every new enquiry; review weekly.</td></tr>
      <tr><th scope="row">Qualified lead rate</th><td>{qualifiedRate}</td><td>Improve 10–15% vs. first 30-day baseline</td><td>Use a consistent fit checklist: location, service, scope, budget band and timing.</td></tr>
      <tr><th scope="row">First response within 1 business day</th><td>Not currently measured</td><td>≥ 90%</td><td>Record enquiry and first-contact activity times; assign one accountable owner.</td></tr>
      <tr><th scope="row">Proposal follow-up within 2 business days</th><td>Not currently measured</td><td>≥ 90%</td><td>Create a dated task when a quotation is sent; log the actual outcome.</td></tr>
      <tr><th scope="row">Lead-to-won rate</th><td>{leadWinRate}</td><td>Improve 10–15% vs. baseline, if sample is meaningful</td><td>Review wins and losses by service, area and quoted scope; avoid small-sample conclusions.</td></tr>
      <tr><th scope="row">Overdue invoices</th><td>{overdueInvoices} loaded invoices</td><td>Reduce overdue balance 10% vs. day-30 baseline</td><td>Review aging and payment milestones weekly; do not use invoice count as cash value.</td></tr>
      <tr><th scope="row">Campaign ROAS</th><td>Unavailable</td><td>Establish verified baseline before setting a growth target</td><td>Connect and QA ad spend plus signed-project revenue; keep this unavailable until linked.</td></tr>
    </tbody></table></div></section>
    <p className="growth-analysis-footnote">Record windows are limited by the workspace query (leads latest 100, invoices latest 100, payments latest 500, campaigns latest 100). Do not treat blank/unmeasured metrics as zero or use estimated project value as collected revenue.</p>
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
