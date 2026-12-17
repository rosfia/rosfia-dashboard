'use client'

import { useMemo, useState } from 'react'
import { BarChart3, BookOpen, ExternalLink, MapPin, Search, TrendingUp } from 'lucide-react'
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

function groupBy<T>(items: T[], keyFor: (item: T) => string) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = keyFor(item).trim() || 'Not set'
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
}

export function ChannelKpis({ records }: Props) {
  const leads = records.leads
  const channels = groupBy(leads, (lead) => lead.source)
  const qualified = leads.filter((lead) => qualifiedStages.includes(lead.status)).length
  const closed = leads.filter((lead) => lead.status === 'won').length
  const invoiced = records.invoices.reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0)
  const collected = records.payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
  const outstanding = records.invoices.reduce((sum, invoice) => sum + Math.max(0, Number(invoice.amount || 0) - Number(invoice.paidAmount || 0)), 0)
  const campaignSpend = records.campaigns.reduce((sum, campaign) => sum + Number(campaign.spend || 0), 0)

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">OWNER-ENTERED ATTRIBUTION</span><h2>Channel performance</h2><p>Actual CRM records only. Source and campaign values are manually entered, not synced or independently verified.</p></div><span className="growth-honesty"><BarChart3 size={14} /> {leads.length} loaded enquiries</span></div>
    <div className="growth-analysis-grid">
      {channels.length ? channels.map(([channel, items]) => {
        const qualifiedCount = items.filter((lead) => qualifiedStages.includes(lead.status)).length
        const wonValue = items.filter((lead) => lead.status === 'won').reduce((sum, lead) => sum + Number(lead.estimatedValue || 0), 0)
        return <article className="growth-analysis-card" key={channel}><div className="growth-record-top"><span>{channel}</span><span>MANUAL</span></div><strong>{items.length} <small>enquiries</small></strong><p>{qualifiedCount} qualified · {rate(qualifiedCount, items.length)} qualification rate</p><p>{items.filter((lead) => lead.status === 'won').length} won · {money(wonValue)} estimated value</p></article>
      }) : <div className="growth-empty"><BarChart3 size={18} /><strong>No lead attribution yet</strong><span>Add source details to enquiries to compare channels.</span></div>}
    </div>
    <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">CAMPAIGN MATCHING</span><h2>Campaign attribution</h2><p>Campaign text must match exactly; matched enquiries are not proof of causal impact.</p></div></div>
    {records.campaigns.length ? <div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th>Campaign</th><th>Channel</th><th>Spend</th><th>Matched leads</th><th>Cost / matched lead</th></tr></thead><tbody>{records.campaigns.map((campaign) => {
      const matched = leads.filter((lead) => lead.campaign?.trim().toLowerCase() === campaign.name.trim().toLowerCase())
      const spend = Number(campaign.spend || 0)
      return <tr key={campaign.id}><th scope="row">{campaign.name}</th><td>{campaign.channel}</td><td>{money(spend)}</td><td>{matched.length}</td><td>{matched.length && spend ? money(spend / matched.length) : 'Unavailable'}</td></tr>
    })}</tbody></table></div> : <div className="growth-empty"><strong>No campaigns recorded</strong><span>Log campaign spend in Campaigns before comparing cost per enquiry.</span></div>}
    <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">KPI DICTIONARY</span><h2>What each number means</h2><p>Current values are calculated from the latest loaded records; unavailable values are deliberately not estimated.</p></div><span className="growth-honesty"><BookOpen size={14} /> Owner reporting</span></div>
    <div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th>KPI</th><th>Definition</th><th>Current value</th><th>Source / limitation</th></tr></thead><tbody>
      <tr><th scope="row">Invoiced amount</th><td>Sum of loaded invoice amounts</td><td>{money(invoiced)}</td><td>Internal invoices · latest 100</td></tr>
      <tr><th scope="row">Collected cash</th><td>Sum of payment ledger entries</td><td>{money(collected)}</td><td>Internal payments · latest 500</td></tr>
      <tr><th scope="row">Outstanding receivables</th><td>Invoice amount less paid amount, floored at zero</td><td>{money(outstanding)}</td><td>Internal invoices · latest 100</td></tr>
      <tr><th scope="row">Campaign spend</th><td>Owner-entered spend total</td><td>{money(campaignSpend)}</td><td>Campaign records · latest 100</td></tr>
      <tr><th scope="row">Lead qualification rate</th><td>Qualified-or-later leads ÷ loaded leads</td><td>{rate(qualified, leads.length)}</td><td>CRM stage · loaded lead sample</td></tr>
      <tr><th scope="row">Lead-to-won rate</th><td>Won leads ÷ loaded leads</td><td>{rate(closed, leads.length)}</td><td>CRM stage · loaded lead sample</td></tr>
      <tr><th scope="row">Cost per matched lead</th><td>Manual campaign spend ÷ exact-name matched leads</td><td>{records.campaigns.some((campaign) => Number(campaign.spend) > 0) ? 'See campaign table' : 'Unavailable'}</td><td>Manual inputs; no causal attribution</td></tr>
      <tr><th scope="row">Marketing ROAS / ROI</th><td>Attributed revenue relative to verified ad spend</td><td>Unavailable</td><td>No verified platform spend and revenue link</td></tr>
      <tr><th scope="row">Project margin / CAC</th><td>Reconciled project costs or period-matched acquisition costs</td><td>Unavailable</td><td>Current records do not support the calculation</td></tr>
    </tbody></table></div>
    <p className="growth-analysis-footnote">This view uses bounded recent records, not a full historical ledger or a date-filtered cohort. Do not compare channels until source entry and date windows are consistent.</p>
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

export function GrowthSignals({ records }: Props) {
  const now = Date.now()
  const uncontacted = records.leads.filter((lead) => lead.status === 'new' && now - lead.createdAt.getTime() > 48 * 60 * 60 * 1000)
  const lateTasks = records.tasks.filter((task) => task.status !== 'done' && task.dueAt && task.dueAt.getTime() < now)
  const lateProjects = records.projects.filter((project) => project.status === 'active' && project.dueDate && new Date(`${project.dueDate}T23:59:59`).getTime() < now)
  const signals = [
    { title: 'Uncontacted enquiries', count: uncontacted.length, detail: 'New for more than 48 hours. Assign an owner and schedule a human follow-up.' },
    { title: 'Overdue tasks', count: lateTasks.length, detail: 'Open tasks past due. Review the delivery plan and update status.' },
    { title: 'Projects past target handover', count: lateProjects.length, detail: 'Active projects with a target date in the past. Confirm the date or status.' },
  ]
  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">RULE-BASED · NOT AI GENERATED</span><h2>Operational growth signals</h2><p>Transparent checks over workspace records, intended as review prompts—not verified performance claims.</p></div><span className="growth-honesty"><TrendingUp size={14} /> Current record sample</span></div>
    <div className="growth-analysis-grid">{signals.map((signal) => <article className="growth-analysis-card" key={signal.title}><div className="growth-record-top"><span>{signal.title}</span><span>REVIEW</span></div><strong>{signal.count}</strong><p>{signal.detail}</p></article>)}</div>
    <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>Data boundary:</strong> checks inspect only the latest records loaded here. They do not connect to ads, analytics, messaging, calendar or search platforms.</p></div>
  </div>
}
