'use client'

import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, CalendarDays, ChartNoAxesCombined, MousePointer2, Smartphone, Sparkles, Users } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { InteriorGrowthReport } from '@/components/growth-analytics'
import type { getStudioSnapshot } from '@/lib/studio-data'

type Records = Awaited<ReturnType<typeof getStudioSnapshot>>['records']
type Props = { records: Records; events: Awaited<ReturnType<typeof import('@/lib/growth-data').getGrowthSnapshot>>['events'] }
type ReportView = 'overview' | 'acquisition' | 'engagement' | 'conversions' | 'revenue'
type DemoRow = { date: string; day: string; country: string; product: string; source: string; campaign: string; device: string; sessions: number; users: number; engaged: number; conversions: number; portfolioViews: number; projectViews: number; serviceViews: number; generateLeads: number; consultationBookings: number; revenue: number }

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
  conversions: { label: 'Conversions', color: 'var(--chart-3)' },
  revenue: { label: 'Estimated revenue', color: 'var(--chart-1)' },
  organic: { label: 'Organic search', color: 'var(--chart-1)' },
  paid: { label: 'Paid search', color: 'var(--chart-2)' },
  social: { label: 'Instagram', color: 'var(--chart-3)' },
  direct: { label: 'Direct', color: 'var(--chart-4)' },
} satisfies ChartConfig

function createDemoData(): DemoRow[] {
  const rows: DemoRow[] = []
  for (let offset = 179; offset >= 0; offset--) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const day = date.toISOString().slice(0, 10)
    const dayIndex = 179 - offset
    const dailyWave = Math.sin(dayIndex / 8) * 110 + Math.cos(dayIndex / 17) * 75
    countries.forEach((country, countryIndex) => products.forEach((product, productIndex) => sources.forEach((source, sourceIndex) => devices.forEach((device, deviceIndex) => {
      const weight = [1.25, 0.82, 0.63][countryIndex] * [1.15, 0.92, 0.75][productIndex] * [1.2, 0.84, 0.76, 0.92][sourceIndex] * [1.12, 0.9, 0.5][deviceIndex]
      const sessions = Math.max(1, Math.round((17 + dailyWave / 24 + ((dayIndex * 7 + countryIndex * 3 + productIndex * 5 + sourceIndex * 2 + deviceIndex) % 13)) * weight))
      const users = Math.round(sessions * (0.68 + ((countryIndex + sourceIndex + deviceIndex) % 5) * 0.035))
      const engaged = Math.round(sessions * (0.48 + ((productIndex + sourceIndex + dayIndex) % 5) * 0.055))
      const conversions = Math.max(0, Math.round(engaged * (0.012 + ((sourceIndex + productIndex + countryIndex) % 4) * 0.004)))
      const portfolioViews = Math.round(sessions * (0.28 + productIndex * 0.035 + sourceIndex * 0.015))
      const projectViews = Math.round(portfolioViews * (0.55 + (dayIndex % 3) * 0.04))
      const serviceViews = Math.round(sessions * (0.12 + productIndex * 0.025))
      const generateLeads = Math.max(0, Math.round(engaged * (0.012 + sourceIndex * 0.003 + productIndex * 0.002)))
      const consultationBookings = Math.round(generateLeads * 0.36)
      const campaign = campaigns[(sourceIndex + productIndex + (countryIndex === 0 ? 0 : 1)) % campaigns.length]
      rows.push({ date: day, day: date.toLocaleDateString('en', { month: 'short', day: 'numeric' }), country, product, source, campaign, device, sessions, users, engaged, conversions, portfolioViews, projectViews, serviceViews, generateLeads, consultationBookings, revenue: conversions * (42000 + productIndex * 12500) })
    }))))
  }
  return rows
}

const demoRows = createDemoData()
const number = (value: number) => new Intl.NumberFormat('en', { notation: value > 9999 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value)
const taka = (value: number) => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', notation: value > 999999 ? 'compact' : 'standard', maximumFractionDigits: 0 }).format(value)
const percent = (numerator: number, denominator: number) => denominator ? `${(numerator / denominator * 100).toFixed(1)}%` : '0.0%'

function sum(rows: DemoRow[], field: 'sessions' | 'users' | 'engaged' | 'conversions' | 'portfolioViews' | 'projectViews' | 'serviceViews' | 'generateLeads' | 'consultationBookings' | 'revenue') {
  return rows.reduce((total, row) => total + row[field], 0)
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

  const filtered = useMemo(() => demoRows.filter((row) => {
    const age = Math.floor((Date.now() - new Date(`${row.date}T23:59:59`).getTime()) / 86400000)
    return age >= 0 && age < rangeDays && (country === 'All' || row.country === country) && (product === 'All' || row.product === product) && (source === 'All' || row.source === source) && (campaign === 'All' || row.campaign === campaign) && (device === 'All' || row.device === device)
  }), [rangeDays, country, product, source, campaign, device])
  const previous = useMemo(() => compare ? demoRows.filter((row) => {
    const age = Math.floor((Date.now() - new Date(`${row.date}T23:59:59`).getTime()) / 86400000)
    return age >= rangeDays && age < rangeDays * 2 && (country === 'All' || row.country === country) && (product === 'All' || row.product === product) && (source === 'All' || row.source === source) && (campaign === 'All' || row.campaign === campaign) && (device === 'All' || row.device === device)
  }) : [], [compare, rangeDays, country, product, source, campaign, device])

  const totals = useMemo(() => ({ sessions: sum(filtered, 'sessions'), users: sum(filtered, 'users'), engaged: sum(filtered, 'engaged'), conversions: sum(filtered, 'conversions'), portfolioViews: sum(filtered, 'portfolioViews'), projectViews: sum(filtered, 'projectViews'), serviceViews: sum(filtered, 'serviceViews'), generateLeads: sum(filtered, 'generateLeads'), consultationBookings: sum(filtered, 'consultationBookings'), revenue: sum(filtered, 'revenue') }), [filtered])
  const priorTotals = useMemo(() => ({ sessions: sum(previous, 'sessions'), users: sum(previous, 'users'), engaged: sum(previous, 'engaged'), conversions: sum(previous, 'conversions'), portfolioViews: sum(previous, 'portfolioViews'), projectViews: sum(previous, 'projectViews'), serviceViews: sum(previous, 'serviceViews'), generateLeads: sum(previous, 'generateLeads'), consultationBookings: sum(previous, 'consultationBookings'), revenue: sum(previous, 'revenue') }), [previous])
  const daily = useMemo(() => {
    const grouped = new Map<string, DemoRow>()
    filtered.forEach((row) => {
      const current = grouped.get(row.date) ?? { ...row, sessions: 0, users: 0, engaged: 0, conversions: 0, portfolioViews: 0, projectViews: 0, serviceViews: 0, generateLeads: 0, consultationBookings: 0, revenue: 0 }
      current.sessions += row.sessions
      current.users += row.users
      current.engaged += row.engaged
      current.conversions += row.conversions
      current.portfolioViews += row.portfolioViews
      current.projectViews += row.projectViews
      current.serviceViews += row.serviceViews
      current.generateLeads += row.generateLeads
      current.consultationBookings += row.consultationBookings
      current.revenue += row.revenue
      grouped.set(row.date, current)
    })
    return [...grouped.values()].sort((a, b) => a.date.localeCompare(b.date))
  }, [filtered])
  const bySource = useMemo(() => sources.map((name) => ({ name, sessions: sum(filtered.filter((row) => row.source === name), 'sessions'), conversions: sum(filtered.filter((row) => row.source === name), 'conversions'), revenue: sum(filtered.filter((row) => row.source === name), 'revenue') })).filter((row) => row.sessions), [filtered])
  const byDevice = useMemo(() => devices.map((name) => ({ name, value: sum(filtered.filter((row) => row.device === name), 'sessions') })).filter((row) => row.value), [filtered])
  const byProduct = useMemo(() => products.map((name) => ({ name, revenue: sum(filtered.filter((row) => row.product === name), 'revenue'), conversions: sum(filtered.filter((row) => row.product === name), 'conversions') })).filter((row) => row.revenue), [filtered])
  const funnel = [{ name: 'Portfolio visits', value: totals.portfolioViews }, { name: 'Project views', value: totals.projectViews }, { name: 'Service views', value: totals.serviceViews }, { name: 'Generate lead', value: totals.generateLeads }, { name: 'Consultation booked', value: totals.consultationBookings }]
  const pageRows = useMemo(() => [
    { path: '/', title: 'Home page', views: Math.round(totals.sessions * 1.6), events: Math.round(totals.engaged * 1.5) },
    { path: '/portfolio', title: 'Portfolio visits', views: totals.portfolioViews, events: totals.projectViews },
    { path: '/services/interior-design', title: 'Interior service views', views: totals.serviceViews, events: totals.generateLeads },
    { path: '/contact', title: 'Contact & consultation', views: Math.round(totals.generateLeads * 1.8), events: totals.consultationBookings },
  ], [totals.sessions, totals.engaged, totals.portfolioViews, totals.projectViews, totals.serviceViews, totals.generateLeads, totals.consultationBookings])

  function changePercent(current: number, prior: number) {
    if (!compare || !prior) return null
    const change = (current - prior) / prior * 100
    return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`
  }

  function exportReport() {
    const rows = [['Metric', 'Demo value'], ['Sessions', totals.sessions], ['Active users', totals.users], ['Engaged sessions', totals.engaged], ['Portfolio visits', totals.portfolioViews], ['Project detail views', totals.projectViews], ['Service detail views', totals.serviceViews], ['Generate lead events', totals.generateLeads], ['Consultation bookings', totals.consultationBookings], ['Key events', totals.conversions], ['Estimated revenue (BDT)', totals.revenue], ['Date range (days)', rangeDays], ['Country filter', country], ['Product filter', product], ['Source filter', source], ['Campaign filter', campaign], ['Device filter', device]]
    const blob = new Blob([rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ga4-demo-growth-${rangeDays}d.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const metrics = [
    { label: 'Sessions', key: 'sessions' as const, value: number(totals.sessions), change: changePercent(totals.sessions, priorTotals.sessions), note: 'All sessions in selected sample' },
    { label: 'Active users', key: 'users' as const, value: number(totals.users), change: changePercent(totals.users, priorTotals.users), note: 'Modeled user total; not deduplicated' },
    { label: 'Engagement rate', key: 'engaged' as const, value: percent(totals.engaged, totals.sessions), change: changePercent(totals.engaged, priorTotals.engaged), note: `${number(totals.engaged)} engaged sessions` },
    { label: 'Portfolio visits', key: 'portfolioViews' as const, value: number(totals.portfolioViews), change: changePercent(totals.portfolioViews, priorTotals.portfolioViews), note: 'Portfolio listing views' },
    { label: 'Project views', key: 'projectViews' as const, value: number(totals.projectViews), change: changePercent(totals.projectViews, priorTotals.projectViews), note: 'Individual project detail views' },
    { label: 'Generate lead', key: 'generateLeads' as const, value: number(totals.generateLeads), change: changePercent(totals.generateLeads, priorTotals.generateLeads), note: `${percent(totals.generateLeads, totals.sessions)} of sessions` },
    { label: 'Consultations booked', key: 'consultationBookings' as const, value: number(totals.consultationBookings), change: changePercent(totals.consultationBookings, priorTotals.consultationBookings), note: 'Illustrative booking events' },
    { label: 'Key events', key: 'conversions' as const, value: number(totals.conversions), change: changePercent(totals.conversions, priorTotals.conversions), note: `${percent(totals.conversions, totals.sessions)} session event rate` },
    { label: 'Estimated revenue', key: 'revenue' as const, value: taka(totals.revenue), change: changePercent(totals.revenue, priorTotals.revenue), note: 'Illustrative BDT event value' },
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
      {view === 'conversions' && <div className="ga4-charts-grid"><ChartCard title="Interior demand events" detail="Modeled event counts · not a user-level path"><ChartContainer config={chartConfig} className="ga4-chart"><BarChart data={funnel} layout="vertical" margin={{ left: 28, right: 20 }}><CartesianGrid horizontal={false} stroke="var(--border)" /><XAxis type="number" tickLine={false} axisLine={false} /><YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={112} /><Tooltip content={<ChartTooltipContent />} /><Bar dataKey="value" fill="var(--color-conversions)" radius={[0, 5, 5, 0]} /></BarChart></ChartContainer></ChartCard><ChartCard title="Lead events by campaign" detail="Modeled generate_lead events across campaigns"><div className="ga4-campaign-list">{campaigns.map((name, index) => { const rows = filtered.filter((row) => row.campaign === name); const count = sum(rows, 'generateLeads'); return <div className="ga4-campaign-row" key={name}><span>{name}</span><div><i style={{ width: `${totals.generateLeads ? Math.max(4, count / totals.generateLeads * 100) : 0}%` }} /></div><strong>{number(count)}</strong><small>{percent(count, totals.generateLeads)} share</small>{index === 0 && <span className="sr-only">Example campaign</span>}</div> })}</div></ChartCard></div>}
      {view === 'revenue' && <div className="ga4-charts-grid"><ChartCard title="Estimated value trend" detail="Illustrative BDT values by day"><ChartContainer config={chartConfig} className="ga4-chart"><AreaChart data={daily}><defs><linearGradient id="ga4RevenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.22} /><stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={30} /><YAxis tickLine={false} axisLine={false} width={50} tickFormatter={(value: number) => `${Math.round(value / 1000)}k`} /><Tooltip content={<ChartTooltipContent formatter={(value) => taka(Number(value))} />} /><Area type="monotone" dataKey="revenue" stroke="var(--color-revenue)" fill="url(#ga4RevenueFill)" strokeWidth={2.3} /></AreaChart></ChartContainer></ChartCard><ChartCard title="Value by service" detail="Illustrative estimated value and key events"><ChartContainer config={chartConfig} className="ga4-chart"><BarChart data={byProduct}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} /><YAxis tickLine={false} axisLine={false} tickFormatter={(value: number) => `${Math.round(value / 1000)}k`} /><Tooltip content={<ChartTooltipContent formatter={(value, name) => name === 'revenue' ? taka(Number(value)) : number(Number(value))} />} /><Legend /><Bar dataKey="revenue" fill="var(--color-revenue)" radius={[5, 5, 0, 0]} /><Bar dataKey="conversions" fill="var(--color-conversions)" radius={[5, 5, 0, 0]} /></BarChart></ChartContainer></ChartCard></div>}
      <div className="ga4-insight-note"><Sparkles size={16} /><p><strong>How to read this report:</strong> comparison is between equivalent synthetic periods. Filters apply across the KPI totals and charts; samples are modeled, not observed GA4 results. The prior-period comparison is unavailable when the date range exceeds the demo history.</p></div>
    </>}
  </div>
}
