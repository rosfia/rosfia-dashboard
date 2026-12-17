'use client'

import { useMemo, useState } from 'react'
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

type DemoCampaign = {
  month: string
  channel: string
  campaign: string
  service: string
  area: string
  sessions: number
  clicks: number
  leads: number
  qualified: number
  consultations: number
  won: number
  spend: number
  revenue: number
}

const demoCampaigns: DemoCampaign[] = [
  { month: '2026-10', channel: 'Google Ads', campaign: 'Dhaka home interior search', service: 'Full-home design', area: 'Dhanmondi', sessions: 470, clicks: 168, leads: 15, qualified: 8, consultations: 5, won: 2, spend: 24500, revenue: 360000 },
  { month: '2026-10', channel: 'Meta Ads', campaign: 'Living room makeover reel', service: 'Living room', area: 'Gulshan', sessions: 720, clicks: 214, leads: 13, qualified: 6, consultations: 4, won: 1, spend: 18000, revenue: 145000 },
  { month: '2026-10', channel: 'Instagram organic', campaign: 'Before and after portfolio', service: 'Full-home design', area: 'Uttara', sessions: 390, clicks: 102, leads: 9, qualified: 5, consultations: 3, won: 1, spend: 0, revenue: 210000 },
  { month: '2026-10', channel: 'Google Business Profile', campaign: 'Local map discovery', service: 'Kitchen design', area: 'Banani', sessions: 260, clicks: 88, leads: 8, qualified: 5, consultations: 4, won: 2, spend: 0, revenue: 275000 },
  { month: '2026-10', channel: 'Pinterest organic', campaign: 'Small apartment inspiration', service: 'Full-home design', area: 'Mirpur', sessions: 310, clicks: 77, leads: 4, qualified: 2, consultations: 1, won: 0, spend: 0, revenue: 0 },
  { month: '2026-10', channel: 'Referral', campaign: 'Client and architect referrals', service: 'Office design', area: 'Mohakhali', sessions: 120, clicks: 45, leads: 7, qualified: 6, consultations: 5, won: 3, spend: 2500, revenue: 510000 },
  { month: '2026-11', channel: 'Google Ads', campaign: 'Dhaka home interior search', service: 'Full-home design', area: 'Dhanmondi', sessions: 530, clicks: 192, leads: 18, qualified: 10, consultations: 6, won: 3, spend: 28200, revenue: 545000 },
  { month: '2026-11', channel: 'Meta Ads', campaign: 'Living room makeover reel', service: 'Living room', area: 'Gulshan', sessions: 810, clicks: 239, leads: 16, qualified: 8, consultations: 5, won: 2, spend: 21600, revenue: 310000 },
  { month: '2026-11', channel: 'Instagram organic', campaign: 'Before and after portfolio', service: 'Full-home design', area: 'Uttara', sessions: 440, clicks: 120, leads: 11, qualified: 7, consultations: 4, won: 2, spend: 0, revenue: 390000 },
  { month: '2026-11', channel: 'Google Business Profile', campaign: 'Local map discovery', service: 'Kitchen design', area: 'Banani', sessions: 300, clicks: 101, leads: 10, qualified: 7, consultations: 5, won: 3, spend: 0, revenue: 460000 },
  { month: '2026-11', channel: 'Pinterest organic', campaign: 'Small apartment inspiration', service: 'Full-home design', area: 'Mirpur', sessions: 380, clicks: 94, leads: 6, qualified: 3, consultations: 2, won: 1, spend: 0, revenue: 175000 },
  { month: '2026-11', channel: 'Referral', campaign: 'Client and architect referrals', service: 'Office design', area: 'Mohakhali', sessions: 145, clicks: 56, leads: 9, qualified: 8, consultations: 7, won: 4, spend: 3000, revenue: 720000 },
  { month: '2026-12', channel: 'Google Ads', campaign: 'Dhaka home interior search', service: 'Full-home design', area: 'Dhanmondi', sessions: 610, clicks: 226, leads: 21, qualified: 12, consultations: 8, won: 4, spend: 32400, revenue: 760000 },
  { month: '2026-12', channel: 'Meta Ads', campaign: 'Living room makeover reel', service: 'Living room', area: 'Gulshan', sessions: 920, clicks: 286, leads: 19, qualified: 9, consultations: 6, won: 3, spend: 25800, revenue: 465000 },
  { month: '2026-12', channel: 'Instagram organic', campaign: 'Before and after portfolio', service: 'Full-home design', area: 'Uttara', sessions: 510, clicks: 148, leads: 14, qualified: 9, consultations: 6, won: 3, spend: 0, revenue: 585000 },
  { month: '2026-12', channel: 'Google Business Profile', campaign: 'Local map discovery', service: 'Kitchen design', area: 'Banani', sessions: 355, clicks: 128, leads: 13, qualified: 9, consultations: 7, won: 4, spend: 0, revenue: 670000 },
  { month: '2026-12', channel: 'Pinterest organic', campaign: 'Small apartment inspiration', service: 'Full-home design', area: 'Mirpur', sessions: 455, clicks: 119, leads: 8, qualified: 4, consultations: 3, won: 1, spend: 0, revenue: 245000 },
  { month: '2026-12', channel: 'Referral', campaign: 'Client and architect referrals', service: 'Office design', area: 'Mohakhali', sessions: 180, clicks: 72, leads: 12, qualified: 10, consultations: 9, won: 5, spend: 3500, revenue: 960000 },
]

const monthLabels: Record<string, string> = { '2026-10': 'Oct 2026', '2026-11': 'Nov 2026', '2026-12': 'Dec 2026' }
const formatBDT = (value: number) => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(value)

export function InteriorGrowthReport() {
  const [period, setPeriod] = useState('90')
  const [channel, setChannel] = useState('All channels')
  const [service, setService] = useState('All services')
  const [area, setArea] = useState('All areas')
  const [activeMonths, setActiveMonths] = useState(['2026-12'])

  const filtered = useMemo(() => demoCampaigns.filter((row) => activeMonths.includes(row.month)
    && (channel === 'All channels' || row.channel === channel)
    && (service === 'All services' || row.service === service)
    && (area === 'All areas' || row.area === area)), [activeMonths, channel, service, area])
  const totals = useMemo(() => filtered.reduce((sum, row) => ({
    sessions: sum.sessions + row.sessions, clicks: sum.clicks + row.clicks, leads: sum.leads + row.leads,
    qualified: sum.qualified + row.qualified, consultations: sum.consultations + row.consultations,
    won: sum.won + row.won, spend: sum.spend + row.spend, revenue: sum.revenue + row.revenue,
  }), { sessions: 0, clicks: 0, leads: 0, qualified: 0, consultations: 0, won: 0, spend: 0, revenue: 0 }), [filtered])
  const byChannel = useMemo(() => {
    const map = new Map<string, { leads: number; spend: number; revenue: number }>()
    filtered.forEach((row) => {
      const current = map.get(row.channel) ?? { leads: 0, spend: 0, revenue: 0 }
      map.set(row.channel, { leads: current.leads + row.leads, spend: current.spend + row.spend, revenue: current.revenue + row.revenue })
    })
    return [...map.entries()].sort((a, b) => b[1].leads - a[1].leads)
  }, [filtered])
  const maxLeads = Math.max(1, ...byChannel.map(([, value]) => value.leads))
  const paidRevenue = filtered.filter((row) => row.channel === 'Google Ads' || row.channel === 'Meta Ads').reduce((sum, row) => sum + row.revenue, 0)
  const roas = totals.spend ? (paidRevenue / totals.spend).toFixed(1) : '—'
  const closeRate = totals.leads ? `${((totals.won / totals.leads) * 100).toFixed(1)}%` : '—'
  const setPeriodRange = (value: string) => {
    setPeriod(value)
    setActiveMonths(value === '30' ? ['2026-12'] : value === '60' ? ['2026-11', '2026-12'] : ['2026-10', '2026-11', '2026-12'])
  }

  return <div className="growth-analysis-stack">
    <div className="growth-panel-heading"><div><span className="panel-kicker">OWNER VIEW · INTERIOR DESIGN BUSINESS</span><h2>Marketing to booked projects</h2><p>Follow the journey from ad or local search, to a qualified enquiry, consultation, won project, and collected revenue.</p></div><span className="growth-honesty"><BarChart3 size={14} /> Demo report</span></div>
    <div className="growth-analysis-callout"><BookOpen size={17} /><p><strong>Sample data only.</strong> These realistic Dhaka studio examples are fictional—not connected to Google Ads, Meta, GA4, Maps, or your live CRM. Try the filters below; all totals and comparisons recalculate immediately.</p></div>
    <div className="growth-report-filters" aria-label="Demo report filters">
      <label>Reporting period<select aria-label="Reporting period" value={period} onChange={(event) => setPeriodRange(event.target.value)}><option value="30">Last 30 days · Dec</option><option value="60">Last 60 days · Nov–Dec</option><option value="90">Last 90 days · Oct–Dec</option></select></label>
      <label>Marketing channel<select aria-label="Marketing channel" value={channel} onChange={(event) => setChannel(event.target.value)}>{['All channels', ...new Set(demoCampaigns.map((row) => row.channel))].map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Design service<select aria-label="Design service" value={service} onChange={(event) => setService(event.target.value)}>{['All services', ...new Set(demoCampaigns.map((row) => row.service))].map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Dhaka area<select aria-label="Dhaka area" value={area} onChange={(event) => setArea(event.target.value)}>{['All areas', ...new Set(demoCampaigns.map((row) => row.area))].map((value) => <option key={value}>{value}</option>)}</select></label>
    </div>
    <span className="growth-analysis-footnote">Showing {activeMonths.map((month) => monthLabels[month]).join(', ')} · {filtered.length} campaign records · fictional model</span>
    <div className="growth-report-kpis" aria-label="Filtered demo results">
      <article className="growth-report-kpi"><span>Website visits</span><strong>{totals.sessions.toLocaleString('en-BD')}</strong><p>People who landed on a campaign page.</p></article>
      <article className="growth-report-kpi"><span>Enquiries</span><strong>{totals.leads}</strong><p>{totals.sessions ? `${(totals.leads / totals.sessions * 100).toFixed(1)}%` : '—'} of visits asked about a project.</p></article>
      <article className="growth-report-kpi"><span>Qualified leads</span><strong>{totals.qualified}</strong><p>{totals.leads ? `${(totals.qualified / totals.leads * 100).toFixed(0)}%` : '—'} fit the service, budget, and area.</p></article>
      <article className="growth-report-kpi"><span>Consultations</span><strong>{totals.consultations}</strong><p>Design conversations booked or held.</p></article>
      <article className="growth-report-kpi"><span>Projects won</span><strong>{totals.won}</strong><p>{closeRate} enquiry-to-win rate in this sample.</p></article>
      <article className="growth-report-kpi"><span>Sample ad spend</span><strong>{formatBDT(totals.spend)}</strong><p>Illustrative Google + Meta cost only.</p></article>
      <article className="growth-report-kpi"><span>Won project value</span><strong>{formatBDT(totals.revenue)}</strong><p>Modeled project value, not verified cash collection.</p></article>
      <article className="growth-report-kpi"><span>Paid campaign ROAS</span><strong>{roas}{roas !== '—' ? '×' : ''}</strong><p>Sample project value attributed to Google + Meta ÷ their ad spend.</p></article>
    </div>
    <div className="growth-report-columns">
      <section className="growth-report-card"><h3>Which channels bring enquiries?</h3><p>Bar length compares enquiry count. Value beside it shows demo won-project value—not platform-attributed revenue.</p><div className="growth-channel-bars">{byChannel.length ? byChannel.map(([name, value]) => <div className="growth-channel-bar" key={name}><span>{name}</span><div className="growth-channel-track" aria-label={`${value.leads} enquiries`}><div className="growth-channel-fill" style={{ width: `${value.leads / maxLeads * 100}%` }} /></div><strong>{value.leads} · {formatBDT(value.revenue)}</strong></div>) : <p className="growth-analysis-muted">No matching demo rows. Try a different filter.</p>}</div></section>
      <section className="growth-report-card"><h3>Where prospects stop</h3><p>A simple funnel helps locate the next follow-up or website improvement.</p><div className="growth-funnel-row"><span>Enquiry → qualified</span><strong>{totals.leads ? `${Math.round(totals.qualified / totals.leads * 100)}%` : '—'} <small>· {totals.qualified}</small></strong></div><div className="growth-funnel-row"><span>Qualified → consultation</span><strong>{totals.qualified ? `${Math.round(totals.consultations / totals.qualified * 100)}%` : '—'} <small>· {totals.consultations}</small></strong></div><div className="growth-funnel-row"><span>Consultation → won</span><strong>{totals.consultations ? `${Math.round(totals.won / totals.consultations * 100)}%` : '—'} <small>· {totals.won}</small></strong></div><div className="growth-analysis-callout"><TrendingUp size={16} /><p><strong>Simple read:</strong> If visits are high but enquiries are low, improve the landing page. If qualified leads stall before consultation, speed up human follow-up.</p></div></section>
    </div>
    <section className="growth-report-card"><h3>What to do next: practical growth playbook</h3><p>Use these demo signals to plan tests—not as automatic decisions or proven results.</p><div className="growth-action-card"><strong>1 · Google Ads + landing page</strong><p>Match each search campaign to a specific service page, show starting project scope, and make Call / WhatsApp / Book a consultation easy to find. Track successful enquiry submission in GA4 through GTM.</p></div><div className="growth-action-card"><strong>2 · Meta Ads + creative testing</strong><p>Test one room transformation or client-approved portfolio story per ad set. Compare qualified enquiries—not just likes—and exclude private client details from pixels and event payloads.</p></div><div className="growth-action-card"><strong>3 · Local discovery + CRO</strong><p>Keep Google Business Profile hours, service areas, photos, and review requests current. Improve the mobile page that gets visits but few enquiries; use one clear next step and a short form.</p></div><div className="growth-action-card"><strong>4 · Tracking + follow-up automation</strong><p>Use GTM for consent-aware GA4 and approved Meta events, share an event ID for browser/server deduplication, then assign a real CRM owner and reminder. Never claim Google, Meta, or CRM sync until verified.</p></div></section>
    <div className="growth-analysis-table-wrap"><table className="growth-analysis-table growth-report-table"><thead><tr><th>Month</th><th>Channel / campaign</th><th>Service · area</th><th>Enquiries</th><th>Qualified</th><th>Won</th><th>Spend</th><th>Project value</th></tr></thead><tbody>{filtered.map((row) => <tr key={`${row.month}-${row.channel}`}><td>{monthLabels[row.month]}</td><th scope="row">{row.channel}<br /><small>{row.campaign}</small></th><td>{row.service} · {row.area}</td><td>{row.leads}</td><td>{row.qualified}</td><td>{row.won}</td><td>{formatBDT(row.spend)}</td><td>{formatBDT(row.revenue)}</td></tr>)}{!filtered.length && <tr><td colSpan={8}>No records match these filters.</td></tr>}</tbody></table></div>
    <p className="growth-analysis-footnote">Definitions: enquiry = submitted contact request; qualified = studio confirms fit; won = project accepted; sample project value ≠ payment received. 30/90/180-day controls show only the sample months available here; connect an authorized platform before using real campaign performance.</p>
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
