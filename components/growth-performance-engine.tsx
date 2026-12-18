'use client'

import { useMemo, useState } from 'react'
import { ArrowRight, BarChart3, CheckCircle2, CircleAlert, Compass, Gauge, MapPin, MousePointerClick, RadioTower, SearchCheck, ShieldCheck, Sparkles, Workflow } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import type { getStudioSnapshot } from '@/lib/studio-data'

type Records = Awaited<ReturnType<typeof getStudioSnapshot>>['records']
type Mode = 'workspace' | 'demo'

const chartConfig = { count: { label: 'People / records', color: 'var(--chart-1)' } } satisfies ChartConfig

const demoFunnel = [
  { stage: 'Landing visits', count: 1160 },
  { stage: 'Accepted enquiries', count: 29 },
  { stage: 'Qualified leads', count: 16 },
  { stage: 'Consultation / visit', count: 10 },
  { stage: 'Proposal / quote', count: 6 },
  { stage: 'Won projects', count: 2 },
]

const channelPlan = [
  { workstream: 'Brand & offer', tools: 'Positioning · portfolio · proof', role: 'Make Rofsia’s service, style, process, locations and fit easy to understand.', measure: 'Qualified enquiry rate; proposal acceptance', gate: 'Confirm priority service, audience, project capacity and approved case-study rights.', icon: Compass },
  { workstream: 'Local discovery', tools: 'Google Business Profile · local SEO', role: 'Help nearby homeowners and businesses find, assess and contact the studio.', measure: 'Profile calls / website actions; qualified local enquiries', gate: 'Verify profile ownership, service areas, categories, hours, photos and review process.', icon: MapPin },
  { workstream: 'Demand creation', tools: 'Meta Ads · Facebook / Instagram', role: 'Test project visuals, before/after stories and consultation offers; retarget only with valid consent.', measure: 'Cost per qualified enquiry; site-visit rate', gate: 'Approved creative, landing page, spend cap, exclusions and lead-response owner.', icon: Sparkles },
  { workstream: 'High-intent capture', tools: 'Google Search Ads', role: 'Capture people actively searching for interior design, renovation or commercial fit-out.', measure: 'Cost per qualified enquiry; signed-project value', gate: 'Keyword and negative-keyword plan, service-area targeting, conversion QA and stop rule.', icon: SearchCheck },
  { workstream: 'Measurement foundation', tools: 'GTM · GA4 · UTMs', role: 'Create a shared event dictionary and preserve campaign source into the CRM.', measure: 'Source coverage; accepted enquiry events; QA pass rate', gate: 'Consent states, event definitions, test lead, duplicate check and published container review.', icon: BarChart3 },
  { workstream: 'Server-side outcomes', tools: 'Meta Pixel + Conversions API · offline conversions', role: 'Send only eligible, server-confirmed outcomes and deduplicate browser/server copies.', measure: 'Match and deduplication health; qualified / won imports', gate: 'Consent and lawful basis, hashed eligible identifiers, stable event ID, access review and test events.', icon: ShieldCheck },
  { workstream: 'Conversion optimization', tools: 'CRO · landing pages · enquiry forms', role: 'Improve clarity, trust, mobile usability and the path from portfolio to consultation.', measure: 'Accepted enquiry rate; qualified rate by page', gate: 'One test at a time, defined audience/window, baseline and no dark patterns.', icon: MousePointerClick },
  { workstream: 'Sales follow-through', tools: 'CRM · automation · offline feedback', role: 'Assign an owner, follow up promptly, qualify honestly, and learn from won/lost outcomes.', measure: 'Response SLA; qualified-to-proposal; proposal-to-won; collected cash', gate: 'Human owner, explicit stage rules, opt-in before messaging, verified finance outcomes.', icon: Workflow },
]

const roadmap = [
  { phase: 'Days 1–30', title: 'Build the truth', tasks: 'Choose positioning and priority service areas; finish portfolio proof; standardize CRM stages and lead-source fields; map events and consent; verify GBP and tracking before any budget is scaled.' },
  { phase: 'Days 31–60', title: 'Run controlled tests', tasks: 'Launch one capped Meta or Search test only after QA; compare qualified enquiry quality; improve the landing page; review lead response, site-visit and proposal drop-off each week.' },
  { phase: 'Days 61–90', title: 'Optimize for profitable capacity', tasks: 'Reconcile spend to signed projects and collected payments; use server-side/offline events only when eligible and verified; scale, refine or stop by channel against margin and delivery capacity.' },
]

function countStages(records: Records) {
  const leads = records.leads
  const qualified = new Set(['qualified', 'consultation_booked', 'site_visit', 'measurement', 'quotation_sent', 'proposal', 'negotiation', 'won'])
  const consultation = new Set(['consultation_booked', 'site_visit', 'measurement', 'quotation_sent', 'proposal', 'negotiation', 'won'])
  const proposals = new Set(['quotation_sent', 'proposal', 'negotiation', 'won'])
  return [
    { stage: 'CRM enquiries', count: leads.length },
    { stage: 'Qualified or later', count: leads.filter((lead) => qualified.has(lead.status)).length },
    { stage: 'Consultation / visit or later', count: leads.filter((lead) => consultation.has(lead.status)).length },
    { stage: 'Proposal / quote or later', count: leads.filter((lead) => proposals.has(lead.status)).length },
    { stage: 'Won projects', count: leads.filter((lead) => lead.status === 'won').length },
  ]
}

export function GrowthPerformanceEngine({ records }: { records: Records }) {
  const [mode, setMode] = useState<Mode>('workspace')
  const workspaceFunnel = useMemo(() => countStages(records), [records])
  const chartRows = mode === 'demo' ? demoFunnel : workspaceFunnel
  const leadsCount = records.leads.length
  const wonCount = records.leads.filter((lead) => lead.status === 'won').length
  const sourceCaptured = records.leads.filter((lead) => lead.source?.trim() && !['unknown', 'not set'].includes(lead.source.trim().toLowerCase())).length

  return <div className="growth-analysis-stack growth-engine">
    <div className="growth-panel-heading">
      <div><span className="panel-kicker">PERFORMANCE MARKETING · FROM FOUNDATION TO SCALE</span><h2>One growth system for Rofsia</h2><p>Brand creates trust. Local discovery and paid media create demand. Tracking shows what works. Sales follow-through turns the right enquiries into profitable projects.</p></div>
      <span className="growth-honesty"><Gauge size={14} /> Growth operating model</span>
    </div>

    <div className="growth-engine-principle"><span><CircleAlert size={17} /></span><p><strong>Scale business outcomes—not clicks.</strong> Treat accepted, qualified enquiries, signed projects and collected cash as the decision signals. Ad spend, attributed revenue and ROAS stay unavailable until a real platform connection and finance reconciliation are verified.</p></div>

    <div className="growth-engine-stage-flow" aria-label="Growth system stages">
      {['Brand & proof', 'Discovery', 'Qualified enquiry', 'Project won', 'Collected value'].map((stage, index) => <div className="growth-engine-stage" key={stage}><span>{stage}</span>{index < 4 && <ArrowRight size={15} aria-hidden="true" />}</div>)}
    </div>

    <section className="growth-engine-results" aria-labelledby="growth-engine-results-title">
      <div className="growth-engine-section-head"><div><span className="panel-kicker">OUTPUT · FUNNEL / DEMO</span><h3 id="growth-engine-results-title">See the reporting model</h3><p>Switch between current CRM records and a clearly illustrative worked example.</p></div><div className="growth-engine-mode" role="group" aria-label="Funnel data mode"><button type="button" aria-pressed={mode === 'workspace'} className={mode === 'workspace' ? 'is-active' : ''} onClick={() => setMode('workspace')}>Workspace records</button><button type="button" aria-pressed={mode === 'demo'} className={mode === 'demo' ? 'is-active' : ''} onClick={() => setMode('demo')}>Demo funnel</button></div></div>
      <div className="growth-engine-kpis" aria-label={mode === 'demo' ? 'Illustrative demo results' : 'Current CRM results'}>
        <article><span>{mode === 'demo' ? 'Sample landing visits' : 'CRM enquiries loaded'}</span><strong>{mode === 'demo' ? '1,160' : leadsCount}</strong><small>{mode === 'demo' ? 'Illustrative only · no ad account connected' : 'Latest loaded workspace window'}</small></article>
        <article><span>{mode === 'demo' ? 'Qualified sample' : 'Source captured'}</span><strong>{mode === 'demo' ? '16 / 29' : `${sourceCaptured} / ${leadsCount}`}</strong><small>{mode === 'demo' ? 'Example lead-quality progression' : 'CRM records with a source value'}</small></article>
        <article><span>Won projects</span><strong>{mode === 'demo' ? '2' : wonCount}</strong><small>{mode === 'demo' ? 'Synthetic scenario; not Rofsia results' : 'Current CRM stage; not attributed ROAS'}</small></article>
      </div>
      {mode === 'demo' && <div className="growth-analysis-callout"><Sparkles size={16} /><p><strong>Illustrative demo only.</strong> 1,160 visits → 29 accepted enquiries → 16 qualified → 10 consultations / visits → 6 proposals → 2 wins. These are invented example counts, not platform data, a forecast or a claimed Rofsia result.</p></div>}
      <div className="growth-engine-chart-card"><div className="growth-engine-chart-head"><div><h4>{mode === 'demo' ? 'Illustrative acquisition funnel' : 'CRM stage progression'}</h4><p>{mode === 'demo' ? 'Synthetic top-of-funnel example · no revenue or ROAS implied' : 'Cumulative current-stage counts from latest loaded CRM leads; not a time-based conversion cohort.'}</p></div><span className="growth-honesty">{mode === 'demo' ? 'DEMO DATA' : 'PRIVATE CRM'}</span></div>
        <ChartContainer config={chartConfig} className="growth-engine-chart"><BarChart data={chartRows} layout="vertical" margin={{ left: 4, right: 14 }}><CartesianGrid horizontal={false} stroke="var(--border)" /><XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} /><YAxis dataKey="stage" type="category" width={mode === 'demo' ? 126 : 164} tickLine={false} axisLine={false} /><Tooltip content={<ChartTooltipContent />} /><Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} /></BarChart></ChartContainer>
        {mode === 'workspace' && leadsCount === 0 && <p className="growth-engine-empty">No CRM enquiries are loaded yet. Add real enquiries to populate this chart; demo values are kept separate.</p>}
      </div>
    </section>

    <section className="growth-engine-channel-section" aria-labelledby="growth-engine-channel-title">
      <div className="growth-engine-section-head"><div><span className="panel-kicker">IMPLEMENTATION MAP · WHAT EACH TOOL DOES</span><h3 id="growth-engine-channel-title">Channels, measurement and launch gates</h3><p>Use this sequence as the build brief; the labels are not claims that accounts are connected or campaigns are running.</p></div></div>
      <div className="growth-engine-table-wrap"><table className="growth-engine-table"><caption className="sr-only">Rofsia performance marketing tools, purpose, success measures, and go-live requirements</caption><thead><tr><th scope="col">Workstream / tools</th><th scope="col">Role in the system</th><th scope="col">Primary measure</th><th scope="col">Go-live gate</th></tr></thead><tbody>{channelPlan.map(({ workstream, tools, role, measure, gate, icon: Icon }) => <tr key={workstream}><th scope="row"><span className="growth-engine-workstream"><Icon size={16} aria-hidden="true" /><span><strong>{workstream}</strong><small>{tools}</small></span></span></th><td>{role}</td><td>{measure}</td><td>{gate}</td></tr>)}</tbody></table></div>
    </section>

    <section className="growth-engine-roadmap-section" aria-labelledby="growth-engine-roadmap-title">
      <div className="growth-engine-section-head"><div><span className="panel-kicker">SCRATCH → IMPLEMENT → IMPROVE</span><h3 id="growth-engine-roadmap-title">First 90 days, in the right order</h3><p>Do not buy more traffic before the brand promise, tracking and lead-handling path are ready.</p></div></div>
      <div className="growth-engine-roadmap">{roadmap.map((item) => <article key={item.phase}><span>{item.phase}</span><h4>{item.title}</h4><p>{item.tasks}</p><CheckCircle2 size={17} aria-hidden="true" /></article>)}</div>
    </section>

    <div className="growth-analysis-callout"><RadioTower size={16} /><p><strong>Current platform boundary:</strong> the app has tracking guides, CRM records and manual QA. It does not yet fetch Meta, Google Ads, Google Business Profile or GA4 account data, send server-side events, or run marketing automation. Connect and verify each service before treating its metrics as live.</p></div>
  </div>
}
