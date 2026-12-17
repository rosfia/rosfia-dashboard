'use client'

import { BarChart3, BookOpen, MapPin, TrendingUp } from 'lucide-react'
import type { getStudioSnapshot } from '@/lib/studio-data'

type StudioSnapshot = Awaited<ReturnType<typeof getStudioSnapshot>>
type Records = StudioSnapshot['records']

type Props = { records: Records }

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
  const qualified = leads.filter((lead) => ['qualified', 'consultation_booked', 'site_visit', 'measurement', 'proposal', 'quotation_sent', 'negotiation', 'won'].includes(lead.status)).length
  const closed = leads.filter((lead) => lead.status === 'won').length
  const invoiced = records.invoices.reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0)
  const collected = records.payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
  const outstanding = records.invoices.reduce((sum, invoice) => sum + Math.max(0, Number(invoice.amount || 0) - Number(invoice.paidAmount || 0)), 0)
  const campaignSpend = records.campaigns.reduce((sum, campaign) => sum + Number(campaign.spend || 0), 0)

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">MANUAL ATTRIBUTION · RECENT RECORDS</span><h2>Channel performance</h2><p>Lead source and campaign values are owner-entered. They are not synced or independently verified.</p></div><span className="growth-honesty"><BarChart3 size={14} /> {leads.length} latest enquiries</span></div>
    <div className="growth-analysis-grid">
      {channels.length ? channels.map(([channel, items]) => {
        const qualifiedCount = items.filter((lead) => ['qualified', 'consultation_booked', 'site_visit', 'measurement', 'proposal', 'quotation_sent', 'negotiation', 'won'].includes(lead.status)).length
        const wonValue = items.filter((lead) => lead.status === 'won').reduce((sum, lead) => sum + Number(lead.estimatedValue || 0), 0)
        return <article className="growth-analysis-card" key={channel}><div className="growth-record-top"><span>{channel}</span><span>MANUAL</span></div><strong>{items.length} <small>enquiries</small></strong><p>{qualifiedCount} qualified · {rate(qualifiedCount, items.length)} qualification rate</p><p>{items.filter((lead) => lead.status === 'won').length} won · {money(wonValue)} estimated value</p></article>
      }) : <div className="growth-empty"><BarChart3 size={18} /><strong>No lead attribution yet</strong><span>Add source details to enquiries to compare channels.</span></div>}
    </div>
    <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">CAMPAIGN MATCHING</span><h2>Campaign attribution</h2><p>Matches lead campaign text to campaign names exactly; unmatched records stay unassigned.</p></div></div>
    {records.campaigns.length ? <div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th>Campaign</th><th>Channel</th><th>Spend</th><th>Matched leads</th><th>Cost / matched lead</th></tr></thead><tbody>{records.campaigns.map((campaign) => {
      const matched = leads.filter((lead) => lead.campaign?.trim().toLowerCase() === campaign.name.trim().toLowerCase())
      const spend = Number(campaign.spend || 0)
      return <tr key={campaign.id}><th scope="row">{campaign.name}</th><td>{campaign.channel}</td><td>{money(spend)}</td><td>{matched.length}</td><td>{matched.length && spend ? money(spend / matched.length) : 'Unavailable'}</td></tr>
    })}</tbody></table></div> : <div className="growth-empty"><strong>No campaigns recorded</strong><span>Create campaigns in the Campaigns workspace before attributing spend.</span></div>}
    <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">KPI REFERENCE</span><h2>Definitions &amp; source quality</h2><p>Use these definitions consistently; unavailable inputs remain unavailable, never zero-filled.</p></div><span className="growth-honesty"><BookOpen size={14} /> Owner reporting</span></div>
    <div className="growth-analysis-table-wrap"><table className="growth-analysis-table"><thead><tr><th>KPI</th><th>Definition</th><th>Current value</th><th>Data quality</th></tr></thead><tbody>
      <tr><th scope="row">Invoiced amount</th><td>Sum of invoice amounts in the loaded workspace record window</td><td>{money(invoiced)}</td><td>Internal invoice records · latest 100</td></tr>
      <tr><th scope="row">Collected cash</th><td>Sum of payment ledger entries in the loaded workspace record window</td><td>{money(collected)}</td><td>Internal payment ledger · latest 500</td></tr>
      <tr><th scope="row">Outstanding receivables</th><td>Invoice amount less paid amount, floored at zero</td><td>{money(outstanding)}</td><td>Internal invoice records · latest 100</td></tr>
      <tr><th scope="row">Owner-entered campaign spend</th><td>Sum of spend recorded on campaign records</td><td>{money(campaignSpend)}</td><td>Manual campaign inputs · latest 100</td></tr>
      <tr><th scope="row">Lead qualification rate</th><td>Qualified-or-later enquiries ÷ enquiries in the displayed record window</td><td>{rate(qualified, leads.length)}</td><td>Manual status · recent record sample</td></tr>
      <tr><th scope="row">Lead-to-won rate</th><td>Won enquiries ÷ enquiries in the displayed record window</td><td>{rate(closed, leads.length)}</td><td>Manual status · recent record sample</td></tr>
      <tr><th scope="row">Cost per matched lead</th><td>Owner-entered campaign spend ÷ exact-name matched enquiries</td><td>{records.campaigns.some((campaign) => Number(campaign.spend) > 0) ? 'See campaign table' : 'Unavailable'}</td><td>Manual spend and campaign string match</td></tr>
      <tr><th scope="row">Marketing ROI / ROAS</th><td>Attributed collected revenue compared with verified channel spend</td><td>Unavailable</td><td>No verified platform spend or revenue attribution</td></tr>
      <tr><th scope="row">Gross / net profit</th><td>Recognized project revenue less direct / all operating costs</td><td>Unavailable</td><td>Costs and recognized revenue are not fully reconciled</td></tr>
      <tr><th scope="row">Customer acquisition cost</th><td>Verified acquisition spend ÷ new customers in the same period</td><td>Unavailable</td><td>Requires verified spend and period-matched customer attribution</td></tr>
    </tbody></table></div>
    <p className="growth-analysis-footnote">Calculations use the latest records loaded for your authenticated workspace, not a complete historical or date-filtered ledger. Validate the data window before making budget decisions.</p>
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
    ['Quotation / negotiation', records.leads.filter((lead) => ['proposal', 'quotation_sent', 'negotiation'].includes(lead.status)).length],
    ['Won', records.leads.filter((lead) => lead.status === 'won').length],
    ['Lost', records.leads.filter((lead) => lead.status === 'lost').length],
  ]
  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">INTERIOR DESIGN CRM</span><h2>Sales funnel &amp; service mix</h2><p>Legacy categories are kept intact. Add consistent property and project-type labels to improve comparisons.</p></div><span className="growth-honesty"><MapPin size={14} /> Owner-entered</span></div>
    <div className="growth-analysis-grid">
      {funnel.map(([label, value]) => <article className="growth-analysis-card" key={label}><span>{label}</span><strong>{value}</strong><p>Lead status in current workspace sample</p></article>)}
    </div>
    <div className="growth-analysis-split">
      <section><h3>Project types</h3>{projects.length ? <ul className="growth-breakdown-list">{projects.map(([label, items]) => <li key={label}><span>{label}</span><strong>{items.length} projects</strong></li>)}</ul> : <p className="growth-analysis-muted">No project categories recorded.</p>}</section>
      <section><h3>Enquiry interests</h3>{leadTypes.length ? <ul className="growth-breakdown-list">{leadTypes.map(([label, items]) => <li key={label}><span>{label}</span><strong>{items.length} enquiries</strong></li>)}</ul> : <p className="growth-analysis-muted">No enquiry project types recorded.</p>}</section>
    </div>
    <div className="growth-analysis-callout"><TrendingUp size={17} /><p><strong>CRM follow-up signal:</strong> {records.leads.filter((lead) => lead.status === 'new').length} enquiries remain in New. Use the existing Tasks workspace to schedule follow-up; no messages are sent automatically.</p></div>
  </div>
}

export function GrowthSignals({ records }: Props) {
  const now = Date.now()
  const uncontacted = records.leads.filter((lead) => lead.status === 'new' && now - lead.createdAt.getTime() > 48 * 60 * 60 * 1000)
  const lateTasks = records.tasks.filter((task) => task.status !== 'done' && task.dueAt && task.dueAt.getTime() < now)
  const lateProjects = records.projects.filter((project) => project.status === 'active' && project.dueDate && new Date(`${project.dueDate}T23:59:59`).getTime() < now)
  const signals = [
    { title: 'Uncontacted enquiries', count: uncontacted.length, detail: 'New for more than 48 hours. Consider assigning an owner and scheduling a manual follow-up.' },
    { title: 'Overdue tasks', count: lateTasks.length, detail: 'Open tasks past their due time. Review the delivery plan and update task status.' },
    { title: 'Projects past target handover', count: lateProjects.length, detail: 'Active projects with a target date in the past. Confirm whether the date or project status needs updating.' },
  ]
  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">RULE-BASED · NOT AI GENERATED</span><h2>Operational growth signals</h2><p>Transparent checks over workspace records, intended as review prompts—not verified performance claims.</p></div><span className="growth-honesty"><TrendingUp size={14} /> Current record sample</span></div>
    <div className="growth-analysis-grid">{signals.map((signal) => <article className="growth-analysis-card" key={signal.title}><div className="growth-record-top"><span>{signal.title}</span><span>REVIEW</span></div><strong>{signal.count}</strong><p>{signal.detail}</p></article>)}</div>
    <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>Data boundary:</strong> these checks inspect only the latest records loaded in this workspace. They do not connect to advertising, analytics, messaging, calendar, or external search services.</p></div>
  </div>
}
