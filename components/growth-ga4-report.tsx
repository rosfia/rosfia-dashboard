'use client'

import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, CalendarDays, ChartNoAxesCombined, MousePointer2, Smartphone, Sparkles, Users } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { eventGuides } from '@/lib/event-library'
import { InteriorGrowthReport } from '@/components/growth-analytics'
import type { getStudioSnapshot } from '@/lib/studio-data'

type Records = Awaited<ReturnType<typeof getStudioSnapshot>>['records']
type Props = { records: Records; events: Awaited<ReturnType<typeof import('@/lib/growth-data').getGrowthSnapshot>>['events'] }
type ReportView = 'overview' | 'acquisition' | 'engagement' | 'conversions' | 'revenue'
const metricFields = ['sessions', 'users', 'engaged', 'conversions', 'portfolioViews', 'projectViews', 'serviceViews', 'materialGuideViews', 'designPackageViews', 'brochureDownloads', 'formStarts', 'formSubmits', 'formSuccesses', 'generateLeads', 'quoteRequests', 'contactSales', 'consultationRequests', 'consultationBookings', 'whatsappClicks', 'callClicks', 'emailClicks', 'chatStarts', 'companySizeSelections', 'industrySelections', 'businessNeedSelections', 'qualifiedLeads', 'salesOpportunities', 'consultationsCompleted', 'proposalsSent', 'customerWins', 'purchases', 'subscriptionRenewals', 'upsells', 'revenue'] as const
type MetricField = (typeof metricFields)[number]
type DemoMetrics = Record<MetricField, number>
type DemoRow = { date: string; day: string; age: number; country: string; product: string; source: string; campaign: string; device: string } & DemoMetrics
type TrendRow = Pick<DemoRow, 'date' | 'day' | 'sessions' | 'users' | 'engaged' | 'conversions' | 'revenue'>
type GroupTotal = { name: string; sessions: number; conversions: number; revenue: number; generateLeads: number; quoteRequests: number; consultationBookings: number }

const countries = ['Bangladesh', 'United Arab Emirates', 'India']
const products = ['Interior design', 'Renovation', 'Commercial fit-out']
const sources = ['Organic search', 'Paid search', 'Instagram', 'Direct']
const campaigns = ['Dhaka design guide', 'Apartment makeover', 'Studio consultation', 'Brand discovery']
const devices = ['Mobile', 'Desktop', 'Tablet']
const tabs: { key: ReportView; label: string }[] = [
  { key: 'overview', label: 'Executive overview' },
  { key: 'acquisition', label: 'Acquisition' },
  { key: 'engagement', label: 'Engagement' },
  { key: 'conversions', label: 'Conversions' },
  { key: 'revenue', label: 'Revenue & value' },
]
const chartConfig = {
  sessions: { label: 'Sessions', color: 'var(--chart-1)' },
  users: { label: 'Active users', color: 'var(--chart-2)' },
  engaged: { label: 'Engaged sessions', color: 'var(--chart-2)' },
  conversions: { label: 'Key-event actions', color: 'var(--chart-3)' },
  revenue: { label: 'Estimated project value', color: 'var(--chart-1)' },
  organic: { label: 'Organic search', color: 'var(--chart-1)' },
  paid: { label: 'Paid search', color: 'var(--chart-2)' },
  social: { label: 'Instagram', color: 'var(--chart-3)' },
  direct: { label: 'Direct', color: 'var(--chart-4)' },
} satisfies ChartConfig

function emptyMetrics(): DemoMetrics {
  return Object.fromEntries(metricFields.map((field) => [field, 0])) as DemoMetrics
}

function createDemoData(): DemoRow[] {
  const rows: DemoRow[] = []
  const dimensions = countries.flatMap((country, countryIndex) => products.flatMap((product, productIndex) => sources.flatMap((source, sourceIndex) => devices.map((device, deviceIndex) => ({
    country, product, source, device, countryIndex, productIndex, sourceIndex, deviceIndex,
    weight: [1.25, 0.82, 0.63][countryIndex] * [1.15, 0.92, 0.75][productIndex] * [1.2, 0.84, 0.76, 0.92][sourceIndex] * [1.12, 0.9, 0.5][deviceIndex],
    campaign: campaigns[(sourceIndex + productIndex + (countryIndex === 0 ? 0 : 1)) % campaigns.length],
  })))))

  for (let age = 179; age >= 0; age--) {
    const date = new Date()
    date.setDate(date.getDate() - age)
    const dateKey = date.toISOString().slice(0, 10)
    const day = date.toLocaleDateString('en', { month: 'short', day: 'numeric' })
    const dayIndex = 179 - age
    const dailyWave = Math.sin(dayIndex / 8) * 110 + Math.cos(dayIndex / 17) * 75

    for (const dimension of dimensions) {
      const { country, product, source, device, countryIndex, productIndex, sourceIndex, deviceIndex, weight, campaign } = dimension
      const sessions = Math.max(1, Math.round((17 + dailyWave / 24 + ((dayIndex * 7 + countryIndex * 3 + productIndex * 5 + sourceIndex * 2 + deviceIndex) % 13)) * weight))
      const users = Math.round(sessions * (0.68 + ((countryIndex + sourceIndex + deviceIndex) % 5) * 0.035))
      const engaged = Math.round(sessions * (0.48 + ((productIndex + sourceIndex + dayIndex) % 5) * 0.055))
      const portfolioViews = Math.round(sessions * (0.28 + productIndex * 0.035 + sourceIndex * 0.015))
      const projectViews = Math.round(portfolioViews * (0.55 + (dayIndex % 3) * 0.04))
      const serviceViews = Math.round(sessions * (0.12 + productIndex * 0.025))
      const materialGuideViews = Math.round(sessions * (0.055 + sourceIndex * 0.008))
      const designPackageViews = Math.round(sessions * (0.07 + productIndex * 0.018))
      const brochureDownloads = Math.round(portfolioViews * 0.075)
      const formStarts = Math.round(engaged * 0.085)
      const formSubmits = Math.round(formStarts * 0.58)
      const formSuccesses = Math.round(formSubmits * 0.86)
      const generateLeads = Math.max(0, Math.round(engaged * (0.012 + sourceIndex * 0.003 + productIndex * 0.002)))
      const quoteRequests = Math.round(generateLeads * 0.46)
      const contactSales = Math.round(generateLeads * 0.64)
      const consultationRequests = Math.round(generateLeads * 0.72)
      const consultationBookings = Math.round(consultationRequests * 0.72)
      const whatsappClicks = Math.round(engaged * 0.024)
      const callClicks = Math.round(engaged * 0.013)
      const emailClicks = Math.round(engaged * 0.008)
      const chatStarts = Math.round(engaged * 0.018)
      const companySizeSelections = Math.round(formStarts * 0.42)
      const industrySelections = Math.round(formStarts * 0.36)
      const businessNeedSelections = Math.round(formStarts * 0.51)
      const qualifiedLeads = Math.round(generateLeads * 0.43)
      const salesOpportunities = Math.round(qualifiedLeads * 0.76)
      const consultationsCompleted = Math.round(consultationBookings * 0.78)
      const proposalsSent = Math.round(consultationsCompleted * 0.54)
      const customerWins = Math.round(proposalsSent * 0.27)
      const purchases = Math.round(customerWins * 0.78)
      const subscriptionRenewals = Math.round(purchases * 0.08)
      const upsells = Math.round(customerWins * 0.1)
      const conversions = generateLeads + quoteRequests + contactSales + consultationBookings + qualifiedLeads + proposalsSent + customerWins + purchases
      rows.push({
        date: dateKey, day, age, country, product, source, device, campaign,
        sessions, users, engaged, conversions, portfolioViews, projectViews, serviceViews, materialGuideViews, designPackageViews, brochureDownloads,
        formStarts, formSubmits, formSuccesses, generateLeads, quoteRequests, contactSales, consultationRequests, consultationBookings,
        whatsappClicks, callClicks, emailClicks, chatStarts, companySizeSelections, industrySelections, businessNeedSelections, qualifiedLeads, salesOpportunities, consultationsCompleted, proposalsSent, customerWins, purchases, subscriptionRenewals, upsells,
        revenue: purchases * (90000 + productIndex * 30000),
      })
    }
  }
  return rows
}

let cachedDemoRows: DemoRow[] | null = null
function getDemoRows() {
  if (!cachedDemoRows) cachedDemoRows = createDemoData()
  return cachedDemoRows
}

const number = (value: number) => new Intl.NumberFormat('en', { notation: value > 9999 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value)
const taka = (value: number) => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', notation: value > 999999 ? 'compact' : 'standard', maximumFractionDigits: 0 }).format(value)
const percent = (numerator: number, denominator: number) => denominator ? `${(numerator / denominator * 100).toFixed(1)}%` : '0.0%'

function summarizeRows(rows: DemoRow[]) {
  const totals = emptyMetrics()
  const daily = new Map<string, TrendRow>()
  const bySource = new Map<string, GroupTotal>()
  const byCampaign = new Map<string, GroupTotal>()
  const byProduct = new Map<string, GroupTotal>()
  const byDevice = new Map<string, { name: string; value: number }>()

  for (const row of rows) {
    for (const field of metricFields) totals[field] += row[field]
    let trend = daily.get(row.date)
    if (!trend) {
      trend = { date: row.date, day: row.day, sessions: 0, users: 0, engaged: 0, conversions: 0, revenue: 0 }
      daily.set(row.date, trend)
    }
    trend.sessions += row.sessions
    trend.users += row.users
    trend.engaged += row.engaged
    trend.conversions += row.conversions
    trend.revenue += row.revenue

    for (const [groups, key] of [[bySource, row.source], [byCampaign, row.campaign], [byProduct, row.product]] as const) {
      let group = groups.get(key)
      if (!group) {
        group = { name: key, sessions: 0, conversions: 0, revenue: 0, generateLeads: 0, quoteRequests: 0, consultationBookings: 0 }
        groups.set(key, group)
      }
      group.sessions += row.sessions
      group.conversions += row.conversions
      group.revenue += row.revenue
      group.generateLeads += row.generateLeads
      group.quoteRequests += row.quoteRequests
      group.consultationBookings += row.consultationBookings
    }
    let device = byDevice.get(row.device)
    if (!device) {
      device = { name: row.device, value: 0 }
      byDevice.set(row.device, device)
    }
    device.value += row.sessions
  }
  return { totals, daily: [...daily.values()].sort((a, b) => a.date.localeCompare(b.date)), bySource, byCampaign, byProduct, byDevice }
}

function ReportSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="ga4-filter"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}><option value="All">All {label.toLowerCase().replace(/y$/, 'ies')}{label.endsWith('y') ? '' : 's'}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
}

function ChartCard({ title, detail, children, className = '' }: { title: string; detail: string; children: React.ReactNode; className?: string }) {
  return <section className={`ga4-chart-card ${className}`}><div className="ga4-chart-heading"><div><h3>{title}</h3><p>{detail}</p></div><span aria-hidden="true"><ChartNoAxesCombined size={16} /></span></div>{children}</section>
}

export function GrowthReportStudio({ records, events }: Props) {
  const [mode, setMode] = useState<'demo' | 'workspace'>('workspace')
  const [view, setView] = useState<ReportView>('overview')
  const [range, setRange] = useState('28')
  const [country, setCountry] = useState('All')
  const [product, setProduct] = useState('All')
  const [source, setSource] = useState('All')
  const [campaign, setCampaign] = useState('All')
  const [device, setDevice] = useState('All')
  const [compare, setCompare] = useState(true)
  const rangeDays = Number(range)
  const demoRows = useMemo(() => mode === 'demo' ? getDemoRows() : [], [mode])
  const { filtered, previous } = useMemo(() => {
    const currentRows: DemoRow[] = []
    const previousRows: DemoRow[] = []
    for (const row of demoRows) {
      if ((country !== 'All' && row.country !== country) || (product !== 'All' && row.product !== product) || (source !== 'All' && row.source !== source) || (campaign !== 'All' && row.campaign !== campaign) || (device !== 'All' && row.device !== device)) continue
      if (row.age < rangeDays) currentRows.push(row)
      else if (compare && row.age < rangeDays * 2) previousRows.push(row)
    }
    return { filtered: currentRows, previous: previousRows }
  }, [demoRows, rangeDays, compare, country, product, source, campaign, device])
  const currentSummary = useMemo(() => summarizeRows(filtered), [filtered])
  const previousSummary = useMemo(() => summarizeRows(previous), [previous])
  const totals = currentSummary.totals
  const priorTotals = previousSummary.totals
  const daily = currentSummary.daily
  const bySource = sources.flatMap((name) => {
    const row = currentSummary.bySource.get(name)
    return row && row.sessions ? [row] : []
  })
  const byDevice = devices.flatMap((name) => {
    const row = currentSummary.byDevice.get(name)
    return row && row.value ? [row] : []
  })
  const byProduct = products.flatMap((name) => {
    const row = currentSummary.byProduct.get(name)
    return row && row.revenue ? [row] : []
  })
  const funnel = [
    { name: 'Project detail views', value: totals.projectViews },
    { name: 'Service detail views', value: totals.serviceViews },
    { name: 'Quote requests', value: totals.quoteRequests },
    { name: 'Consultation requests', value: totals.consultationRequests },
    { name: 'Bookings confirmed', value: totals.consultationBookings },
    { name: 'Proposals sent', value: totals.proposalsSent },
    { name: 'Projects won', value: totals.customerWins },
  ]
  const pageRows = useMemo(() => [
    { path: '/', title: 'Home page', views: Math.round(totals.sessions * 1.6), events: Math.round(totals.engaged * 1.5) },
    { path: '/portfolio', title: 'Portfolio visits', views: totals.portfolioViews, events: totals.projectViews },
    { path: '/services/interior-design', title: 'Interior service views', views: totals.serviceViews, events: totals.generateLeads },
    { path: '/contact', title: 'Contact & consultation', views: Math.round(totals.generateLeads * 1.8), events: totals.consultationBookings },
  ], [totals.sessions, totals.engaged, totals.portfolioViews, totals.projectViews, totals.serviceViews, totals.generateLeads, totals.consultationBookings])
  const modeledEventCounts = new Map<string, number>([
    ['page_view', Math.round(totals.sessions * 1.6)], ['generate_lead', totals.generateLeads], ['form_start', totals.formStarts], ['form_submit', totals.formSubmits], ['form_success', totals.formSuccesses],
    ['request_demo', totals.consultationRequests], ['schedule_demo', totals.consultationBookings], ['request_quote', totals.quoteRequests], ['contact_sales', totals.contactSales],
    ['whatsapp_click', totals.whatsappClicks], ['call_click', totals.callClicks], ['email_click', totals.emailClicks], ['chat_start', totals.chatStarts],
    ['download_brochure', totals.brochureDownloads], ['portfolio_view', totals.projectViews], ['service_view', totals.serviceViews], ['material_guide_view', totals.materialGuideViews], ['design_package_view', totals.designPackageViews],
    ['select_company_size', totals.companySizeSelections], ['select_industry', totals.industrySelections], ['select_business_need', totals.businessNeedSelections],
    ['qualified_lead', totals.qualifiedLeads], ['sales_opportunity', totals.salesOpportunities], ['demo_completed', totals.consultationsCompleted], ['proposal_sent', totals.proposalsSent], ['customer_won', totals.customerWins], ['purchase', totals.purchases], ['subscription_renewal', totals.subscriptionRenewals], ['upsell', totals.upsells],
  ])
  const eventRows = eventGuides.map((event) => ({ stage: event.category, label: event.description, name: event.name, count: modeledEventCounts.get(event.name) ?? 0 }))

  function changePercent(current: number, prior: number) {
    if (!compare || !prior) return null
    const change = (current - prior) / prior * 100
    return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`
  }

  function exportReport() {
    const rows: (string | number)[][] = [['Metric', 'Demo value'], ['Sessions', totals.sessions], ['Active users (modeled)', totals.users], ['Engaged sessions', totals.engaged], ['Portfolio listing views', totals.portfolioViews], ['Project detail views', totals.projectViews], ['Service detail views', totals.serviceViews], ['Material guide views', totals.materialGuideViews], ['Design package views', totals.designPackageViews], ['Brochure downloads', totals.brochureDownloads], ['Form starts', totals.formStarts], ['Form submit attempts', totals.formSubmits], ['Accepted forms', totals.formSuccesses], ['Accepted enquiries', totals.generateLeads], ['Quote requests', totals.quoteRequests], ['Consultation requests', totals.consultationRequests], ['Consultation bookings', totals.consultationBookings], ['WhatsApp clicks', totals.whatsappClicks], ['Call clicks', totals.callClicks], ['Email clicks', totals.emailClicks], ['Qualified leads', totals.qualifiedLeads], ['Proposals sent', totals.proposalsSent], ['Projects won', totals.customerWins], ['Purchases', totals.purchases], ['Modeled key-event actions', totals.conversions], ['Illustrative project value (BDT)', totals.revenue], ...eventRows.map((event) => [`Event · ${event.name}`, event.count]), ['Date range (days)', rangeDays], ['Country filter', country], ['Product filter', product], ['Source filter', source], ['Campaign filter', campaign], ['Device filter', device]]
    const blob = new Blob([rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ga4-demo-growth-${rangeDays}d.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const metrics = [
    { label: 'Sessions', key: 'sessions' as const, value: number(totals.sessions), change: changePercent(totals.sessions, priorTotals.sessions), note: 'Synthetic visit estimate' },
    { label: 'Active users', key: 'users' as const, value: number(totals.users), change: changePercent(totals.users, priorTotals.users), note: 'Modeled, not deduplicated' },
    { label: 'Engagement rate', key: 'engaged' as const, value: percent(totals.engaged, totals.sessions), change: changePercent(totals.engaged, priorTotals.engaged), note: `${number(totals.engaged)} engaged sessions` },
    { label: 'Portfolio visits', key: 'portfolioViews' as const, value: number(totals.portfolioViews), change: changePercent(totals.portfolioViews, priorTotals.portfolioViews), note: 'Modeled listing views' },
    { label: 'Project detail views', key: 'projectViews' as const, value: number(totals.projectViews), change: changePercent(totals.projectViews, priorTotals.projectViews), note: 'Individual project pages' },
    { label: 'Service detail views', key: 'serviceViews' as const, value: number(totals.serviceViews), change: changePercent(totals.serviceViews, priorTotals.serviceViews), note: 'Interior service pages' },
    { label: 'Accepted enquiries', key: 'generateLeads' as const, value: number(totals.generateLeads), change: changePercent(totals.generateLeads, priorTotals.generateLeads), note: `${percent(totals.generateLeads, totals.sessions)} of sessions` },
    { label: 'Quote requests', key: 'quoteRequests' as const, value: number(totals.quoteRequests), change: changePercent(totals.quoteRequests, priorTotals.quoteRequests), note: 'Accepted quote requests' },
    { label: 'Consultation requests', key: 'consultationRequests' as const, value: number(totals.consultationRequests), change: changePercent(totals.consultationRequests, priorTotals.consultationRequests), note: 'Requests routed to studio' },
    { label: 'Consultations booked', key: 'consultationBookings' as const, value: number(totals.consultationBookings), change: changePercent(totals.consultationBookings, priorTotals.consultationBookings), note: 'Confirmed booking events' },
    { label: 'Qualified leads', key: 'qualifiedLeads' as const, value: number(totals.qualifiedLeads), change: changePercent(totals.qualifiedLeads, priorTotals.qualifiedLeads), note: 'Modeled CRM qualification' },
    { label: 'Projects won', key: 'customerWins' as const, value: number(totals.customerWins), change: changePercent(totals.customerWins, priorTotals.customerWins), note: 'Modeled CRM outcomes' },
    { label: 'Key-event actions', key: 'conversions' as const, value: number(totals.conversions), change: changePercent(totals.conversions, priorTotals.conversions), note: 'Actions can repeat across stages' },
    { label: 'Estimated project value', key: 'revenue' as const, value: taka(totals.revenue), change: changePercent(totals.revenue, priorTotals.revenue), note: 'Illustrative BDT; not cash collected' },
  ]

  return <div className="growth-analysis-stack ga4-report">
    <div className="ga4-mode-switch" role="tablist" aria-label="Growth report data mode"><button type="button" role="tab" aria-selected={mode === 'demo'} className={mode === 'demo' ? 'is-active' : ''} onClick={() => setMode('demo')}><Sparkles size={15} /> GA4 intelligence demo</button><button type="button" role="tab" aria-selected={mode === 'workspace'} className={mode === 'workspace' ? 'is-active' : ''} onClick={() => setMode('workspace')}><Users size={15} /> Workspace report</button></div>
    {mode === 'workspace' ? <InteriorGrowthReport records={records} events={events} /> : <>
      <div className="ga4-demo-banner"><span><Sparkles size={17} /></span><div><strong>Demo mode · synthetic GA4-style sample</strong><p>Illustrative events and BDT values only. This report is not connected to Google Analytics, Ads, CRM or finance, and must not be used for business decisions.</p></div><span className="ga4-demo-badge">NOT CONNECTED</span></div>
      <div className="ga4-toolbar"><label className="ga4-range"><CalendarDays size={16} /><span className="sr-only">Reporting period</span><select value={range} onChange={(event) => setRange(event.target.value)}><option value="7">Last 7 days</option><option value="28">Last 28 days</option><option value="90">Last 90 days</option></select></label><label className="ga4-compare"><input type="checkbox" checked={compare} onChange={(event) => setCompare(event.target.checked)} /> Compare previous period</label><span className="ga4-toolbar-spacer" /><button className="ga4-export" type="button" onClick={exportReport}><ArrowDownToLine size={15} /> Export CSV</button><button className="ga4-export" type="button" onClick={() => window.print()}><ArrowDownToLine size={15} /> Print</button></div>
      <div className="ga4-filter-panel"><div className="ga4-filter-title"><span><MousePointer2 size={15} /> Report filters</span><button type="button" onClick={() => { setCountry('All'); setProduct('All'); setSource('All'); setCampaign('All'); setDevice('All') }}>Reset filters</button></div><div className="ga4-filter-grid"><ReportSelect label="Country" value={country} options={countries} onChange={setCountry} /><ReportSelect label="Product" value={product} options={products} onChange={setProduct} /><ReportSelect label="Source" value={source} options={sources} onChange={setSource} /><ReportSelect label="Campaign" value={campaign} options={campaigns} onChange={setCampaign} /><ReportSelect label="Device" value={device} options={devices} onChange={setDevice} /></div></div>
      <div className="ga4-report-meta"><span><strong>Reporting period:</strong> Last {rangeDays} days</span><span>·</span><span>{compare ? 'Compared with previous equivalent period' : 'Comparison off'}</span><span className="ga4-dimension-count">{filtered.length.toLocaleString()} demo dimension rows</span></div>
      <nav className="ga4-report-tabs" aria-label="GA4 demo reports">{tabs.map((tab) => <button type="button" key={tab.key} className={view === tab.key ? 'is-active' : ''} aria-pressed={view === tab.key} onClick={() => setView(tab.key)}>{tab.label}</button>)}</nav>
      <div className="ga4-report-heading"><div><span>GA4-STYLE INTELLIGENCE · {view.toUpperCase()}</span><h3>{tabs.find((tab) => tab.key === view)?.label}</h3><p>Explore acquisition, on-site engagement, key-event paths and estimated value across the selected dimensions.</p></div><span className="ga4-report-status"><i /> Synthetic sample</span></div>
      <div className="ga4-kpi-grid">{metrics.map((metric) => <article className="ga4-kpi" key={metric.label}><div><span>{metric.label}</span><small>DEMO</small></div><strong>{metric.value}</strong><p>{metric.change && <b className={metric.change.startsWith('-') ? 'is-down' : 'is-up'}><ArrowUpRight size={12} /> {metric.change}</b>}{metric.note}</p></article>)}</div>
      {view === 'overview' && <div className="ga4-charts-grid"><ChartCard title="Traffic trend" detail="Sessions and active users · daily"><ChartContainer config={chartConfig} className="ga4-chart"><LineChart data={daily}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={30} /><YAxis tickLine={false} axisLine={false} width={38} /><Tooltip content={<ChartTooltipContent />} /><Legend /><Line type="monotone" dataKey="sessions" stroke="var(--color-sessions)" strokeWidth={2.4} dot={false} /><Line type="monotone" dataKey="users" stroke="var(--color-users)" strokeWidth={2} dot={false} /></LineChart></ChartContainer></ChartCard><ChartCard title="Acquisition mix" detail="Sessions by first-touch source"><ChartContainer config={chartConfig} className="ga4-chart"><BarChart data={bySource} layout="vertical" margin={{ left: 12, right: 14 }}><CartesianGrid horizontal={false} stroke="var(--border)" /><XAxis type="number" hide /><YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={100} /><Tooltip content={<ChartTooltipContent />} /><Bar dataKey="sessions" fill="var(--color-sessions)" radius={[0, 5, 5, 0]} /></BarChart></ChartContainer></ChartCard></div>}
      {view === 'acquisition' && <div className="ga4-charts-grid"><ChartCard title="Source quality" detail="Sessions and key events by source"><ChartContainer config={chartConfig} className="ga4-chart"><BarChart data={bySource}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} /><YAxis tickLine={false} axisLine={false} /><Tooltip content={<ChartTooltipContent />} /><Legend /><Bar dataKey="sessions" fill="var(--color-sessions)" radius={[5, 5, 0, 0]} /><Bar dataKey="conversions" fill="var(--color-conversions)" radius={[5, 5, 0, 0]} /></BarChart></ChartContainer></ChartCard><ChartCard title="Device category" detail="Share of synthetic sessions"><ChartContainer config={chartConfig} className="ga4-chart ga4-pie"><PieChart><Tooltip content={<ChartTooltipContent nameKey="name" />} /><Pie data={byDevice} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={3}>{byDevice.map((item, index) => <Cell key={item.name} fill={`var(--chart-${index + 1})`} />)}</Pie><Legend /></PieChart></ChartContainer></ChartCard></div>}
      {view === 'engagement' && <div className="ga4-charts-grid"><ChartCard title="Engaged sessions" detail="Daily activity trend"><ChartContainer config={chartConfig} className="ga4-chart"><AreaChart data={daily}><defs><linearGradient id="ga4EngagedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-engaged)" stopOpacity={0.26} /><stop offset="95%" stopColor="var(--color-engaged)" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={30} /><YAxis tickLine={false} axisLine={false} width={38} /><Tooltip content={<ChartTooltipContent />} /><Area type="monotone" dataKey="engaged" stroke="var(--color-engaged)" fill="url(#ga4EngagedFill)" strokeWidth={2.3} /></AreaChart></ChartContainer></ChartCard><ChartCard title="Interior pages & events" detail="Portfolio, service and contact activity"><div className="ga4-table-wrap"><table className="ga4-data-table"><thead><tr><th>Page / event</th><th>Views</th><th>Key events</th></tr></thead><tbody>{pageRows.map((row) => <tr key={row.path}><th scope="row"><span>{row.title}</span><small>{row.path}</small></th><td>{number(row.views)}</td><td>{number(row.events)}</td></tr>)}</tbody></table></div></ChartCard></div>}
      {view === 'conversions' && <><div className="ga4-charts-grid"><ChartCard title="Interior demand events" detail="Illustrative stages · not a deduplicated visitor funnel"><ChartContainer config={chartConfig} className="ga4-chart"><BarChart data={funnel} layout="vertical" margin={{ left: 28, right: 20 }}><CartesianGrid horizontal={false} stroke="var(--border)" /><XAxis type="number" tickLine={false} axisLine={false} /><YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={132} /><Tooltip content={<ChartTooltipContent />} /><Bar dataKey="value" fill="var(--color-conversions)" radius={[0, 5, 5, 0]} /></BarChart></ChartContainer></ChartCard><ChartCard title="Lead events by campaign" detail="Modeled accepted enquiries across campaigns"><div className="ga4-campaign-list">{campaigns.map((name, index) => { const count = currentSummary.byCampaign.get(name)?.generateLeads ?? 0; return <div className="ga4-campaign-row" key={name}><span>{name}</span><div><i style={{ width: `${totals.generateLeads ? Math.max(4, count / totals.generateLeads * 100) : 0}%` }} /></div><strong>{number(count)}</strong><small>{percent(count, totals.generateLeads)} share</small>{index === 0 && <span className="sr-only">Example campaign</span>}</div> })}</div></ChartCard></div><ChartCard title="Interior business event coverage" detail="Synthetic event counts for discovery, quote requests, consultation bookings, CRM milestones and revenue · not unique people"><div className="ga4-table-wrap"><table className="ga4-data-table"><thead><tr><th>Business stage</th><th>What it tracks</th><th>GA4 event name</th><th>Event rows</th></tr></thead><tbody>{eventRows.map((event) => <tr key={event.name}><td>{event.stage}</td><th scope="row">{event.label}</th><td><code>{event.name}</code></td><td>{number(event.count)}</td></tr>)}</tbody></table></div></ChartCard></>}
      {view === 'revenue' && <div className="ga4-charts-grid"><ChartCard title="Estimated value trend" detail="Illustrative BDT values by day"><ChartContainer config={chartConfig} className="ga4-chart"><AreaChart data={daily}><defs><linearGradient id="ga4RevenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.22} /><stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={30} /><YAxis tickLine={false} axisLine={false} width={50} tickFormatter={(value: number) => `${Math.round(value / 1000)}k`} /><Tooltip content={<ChartTooltipContent formatter={(value) => taka(Number(value))} />} /><Area type="monotone" dataKey="revenue" stroke="var(--color-revenue)" fill="url(#ga4RevenueFill)" strokeWidth={2.3} /></AreaChart></ChartContainer></ChartCard><ChartCard title="Value by service" detail="Illustrative estimated value and key events"><ChartContainer config={chartConfig} className="ga4-chart"><BarChart data={byProduct}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} /><YAxis tickLine={false} axisLine={false} tickFormatter={(value: number) => `${Math.round(value / 1000)}k`} /><Tooltip content={<ChartTooltipContent formatter={(value, name) => name === 'revenue' ? taka(Number(value)) : number(Number(value))} />} /><Legend /><Bar dataKey="revenue" fill="var(--color-revenue)" radius={[5, 5, 0, 0]} /><Bar dataKey="conversions" fill="var(--color-conversions)" radius={[5, 5, 0, 0]} /></BarChart></ChartContainer></ChartCard></div>}
      <div className="ga4-insight-note"><Sparkles size={16} /><p><strong>How to read this report:</strong> comparison is between equivalent synthetic periods. Filters apply across the KPI totals and charts; samples are modeled, not observed GA4 results. The prior-period comparison is unavailable when the date range exceeds the demo history.</p></div>
    </>}
  </div>
}
