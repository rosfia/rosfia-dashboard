'use client'

import { useActionState, useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import useSWR from 'swr'
import { Activity, ArrowUpRight, Check, CircleAlert, CircleHelp, Copy, Database, Eye, Flag, Gauge, Link2, MousePointerClick, Plus, Radio, Search, ShieldCheck, Workflow, X } from 'lucide-react'
import { addCompetitorObservation, addRoadmapItem, addTrackingEvent, saveTrackingIntegration, type GrowthActionState } from '@/app/actions/growth'
import { EDITABLE_TRACKING_STATUSES, TRACKING_EVENT_NAMES, trackingModules, type TrackingStatus } from '@/lib/growth-catalog'
import { buildEventSnippet, eventCategories, eventGuides, type EventCategory } from '@/lib/event-library'
import type { getGrowthSnapshot } from '@/lib/growth-data'
import type { getStudioSnapshot } from '@/lib/studio-data'

function GrowthTabLoading() {
  return <div className="growth-tab-loading" role="status" aria-live="polite"><span /><span /><span /><span /></div>
}

const GrowthPerformanceEngine = dynamic(() => import('@/components/growth-performance-engine').then((module) => module.GrowthPerformanceEngine), { loading: GrowthTabLoading })
const UtmLinkBuilder = dynamic(() => import('@/components/utm-link-builder').then((module) => module.UtmLinkBuilder), { loading: GrowthTabLoading })
const CompetitorBenchmarkLibrary = dynamic(() => import('@/components/growth-analytics').then((module) => module.CompetitorBenchmarkLibrary), { loading: GrowthTabLoading })
const InteriorGrowthKpis = dynamic(() => import('@/components/growth-analytics').then((module) => module.InteriorGrowthKpis), { loading: GrowthTabLoading })
const GrowthReportStudio = dynamic(() => import('@/components/growth-ga4-report').then((module) => module.GrowthReportStudio), { loading: GrowthTabLoading })
const NinetyDayRoadmap = dynamic(() => import('@/components/growth-playbooks').then((module) => module.NinetyDayRoadmap), { loading: GrowthTabLoading })
const StudioAutomationPlaybook = dynamic(() => import('@/components/studio-automation-playbook').then((module) => module.StudioAutomationPlaybook), { loading: GrowthTabLoading })

type GrowthSnapshot = Awaited<ReturnType<typeof getGrowthSnapshot>>
type StudioSnapshot = Awaited<ReturnType<typeof getStudioSnapshot>>
type IntegrationRecord = GrowthSnapshot['integrations'][number]

const tabs = [
  { key: 'engine', label: 'Performance growth', icon: Activity },
  { key: 'setup', label: 'Tracking setup', icon: Radio },
  { key: 'events', label: 'Event ledger', icon: Activity },
  { key: 'roadmap', label: '90-day roadmap', icon: Flag },
  { key: 'competitors', label: 'Competitors', icon: Eye },
  { key: 'kpis', label: 'Interior Growth KPIs', icon: Gauge },
  { key: 'report', label: 'Growth report', icon: Activity },
  { key: 'automation', label: 'CRM & Automation', icon: Workflow },
] as const

type GrowthTab = (typeof tabs)[number]['key']
type GrowthCreateType = 'events' | 'roadmap' | 'competitors'

function GrowthTabs({ activeTab, onChange }: { activeTab: GrowthTab; onChange: (tab: GrowthTab) => void }) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = tabs.findIndex((tab) => tab.key === activeTab)
    let nextIndex = currentIndex
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tabs.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabs.length - 1
    if (nextIndex === currentIndex) return
    event.preventDefault()
    const nextTab = tabs[nextIndex].key
    onChange(nextTab)
    requestAnimationFrame(() => document.getElementById(`growth-tab-${nextTab}`)?.focus())
  }

  return <div className="growth-tabs" role="tablist" aria-label="Growth intelligence sections" onKeyDown={handleKeyDown}>
    {tabs.map(({ key, label, icon: Icon }) => <button key={key} type="button" role="tab" id={`growth-tab-${key}`} aria-selected={activeTab === key} aria-controls={`growth-panel-${key}`} tabIndex={activeTab === key ? 0 : -1} className={activeTab === key ? 'is-active' : ''} onClick={() => onChange(key)}><Icon size={15} />{label}</button>)}
  </div>
}

function statusLabel(status: TrackingStatus) {
  return status.toLowerCase().replaceAll('_', ' ')
}

function statusClass(status: TrackingStatus) {
  return `growth-status growth-status-${status.toLowerCase().replaceAll(' ', '-')}`
}

function getStatus(records: { integrationKey?: string; checkKey?: string; status: string }[], key: string, type: 'integrationKey' | 'checkKey'): TrackingStatus {
  return (records.find((record) => record[type] === key)?.status as TrackingStatus | undefined) ?? (type === 'integrationKey' ? 'NOT CONNECTED' : 'PENDING VALIDATION')
}

async function fetchGrowthData(url: string): Promise<GrowthSnapshot> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(response.status === 401 ? 'Your session expired. Sign in again to view Growth intelligence.' : 'Growth data is temporarily unavailable.')
  return await response.json() as GrowthSnapshot
}

export function GrowthIntelligence({ studioData, onNavigate, onLoadAnalyticsData }: { studioData: StudioSnapshot; onNavigate: (section: 'leads' | 'projects' | 'quotes' | 'tasks' | 'vendors' | 'invoices' | 'feedback' | 'channelPosts') => void; onLoadAnalyticsData: () => Promise<boolean> }) {
  const { data: growthData, error, isLoading, mutate } = useSWR<GrowthSnapshot>('/api/growth?section=initial', fetchGrowthData)
  const [activeTab, setActiveTab] = useState('events' as GrowthTab)
  const sectionKey = activeTab === 'roadmap' ? 'roadmap' : activeTab === 'competitors' ? 'competitors' : null
  const { data: sectionData, error: sectionError, mutate: mutateSection } = useSWR<GrowthSnapshot>(sectionKey ? `/api/growth?section=${sectionKey}` : null, fetchGrowthData)
  const [createOpen, setCreateOpen] = useState<GrowthCreateType | null>(null)
  const [hasGrowthWorkspaceData, setHasGrowthWorkspaceData] = useState(false)
  const [growthWorkspaceLoading, setGrowthWorkspaceLoading] = useState(false)
  const [growthWorkspaceFailed, setGrowthWorkspaceFailed] = useState(false)

  function handleTabChange(tab: GrowthTab) {
    setActiveTab(tab)
    const needsFullWorkspaceData = ['engine', 'kpis', 'report', 'automation'].includes(tab)
    if (!needsFullWorkspaceData || hasGrowthWorkspaceData || growthWorkspaceLoading) return
    setGrowthWorkspaceLoading(true)
    setGrowthWorkspaceFailed(false)
    void onLoadAnalyticsData().then((loaded) => {
      setHasGrowthWorkspaceData(loaded)
      setGrowthWorkspaceFailed(!loaded)
    }).catch(() => {
      setGrowthWorkspaceFailed(true)
    }).finally(() => setGrowthWorkspaceLoading(false))
  }
  if (isLoading || !growthData && !error) return <section className="growth-view"><div className="growth-heading"><div><span className="studio-eyebrow"><span /> TRACKING &amp; ATTRIBUTION</span><h1>Growth intelligence</h1><p>Preparing your workspace insights. You can choose a section while the private records load.</p></div><span className="growth-source-note"><Database size={15} /> Private to your workspace</span></div><div className="growth-summary growth-summary-loading" aria-hidden="true">{tabs.slice(0, 4).map(({ key }) => <div key={key}><span /><strong /><p /></div>)}</div><GrowthTabs activeTab={activeTab} onChange={handleTabChange} /><div className="growth-panel" role="tabpanel" id={`growth-panel-${activeTab}`} aria-labelledby={`growth-tab-${activeTab}`}><div className="growth-loading-message" role="status" aria-live="polite"><Database size={17} /><span>Loading your Growth records…</span></div><GrowthTabLoading /></div></section>
  if (error || !growthData) return <section className="growth-view"><div className="growth-heading"><div><span className="studio-eyebrow"><span /> TRACKING &amp; ATTRIBUTION</span><h1>Growth intelligence</h1><p>Could not load your private Growth records.</p></div></div><div className="growth-analysis-callout" role="alert"><span>{error instanceof Error ? error.message : 'Growth data is temporarily unavailable.'}</span><button className="growth-signal-action" type="button" onClick={() => void mutate()}>Try again</button></div></section>
  const data = { ...growthData, ...(sectionData ?? {}), events: growthData.events.map((event) => ({ ...event, occurredAt: new Date(String(event.occurredAt)) })) }
  const liveCount = data.integrations.filter((item) => item.status === 'LIVE').length
  const manualCount = data.integrations.filter((item) => item.status === 'MANUAL').length
  const openStudioTasks = studioData.summary.openTasks
  const workspaceSignals = [

    { label: 'Enquiries', value: studioData.summary.leadCount.toLocaleString('en-BD'), context: 'Saved in your CRM' },
    { label: 'Campaign records', value: studioData.summary.campaignCount.toLocaleString('en-BD'), context: 'Owner-entered workspace data' },
    { label: 'Recorded events', value: data.events.length.toLocaleString('en-BD'), context: 'First-party event ledger' },
    { label: 'Cash received', value: new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(studioData.summary.cashReceived), context: 'Paid invoices in your workspace' },
  ]

  return (
    <section className="growth-view">
      <div className="growth-heading">
        <div>
          <span className="studio-eyebrow"><span /> TRACKING &amp; ATTRIBUTION</span>
          <h1>Growth intelligence</h1>
          <p>One place to verify how enquiries arrive, which signals are trustworthy, and what still needs attention.</p>
        </div>
        <span className="growth-source-note"><Database size={15} /> Private to your workspace</span>
      </div>

      <div className="growth-summary" aria-label="Tracking overview">
        <div><span>Verified connections</span><strong>{liveCount} <small>/ {trackingModules.length}</small></strong><p>Only verified platform connections count as live.</p></div>
        <div><span>Manual tracking</span><strong>{manualCount}</strong><p>Owner-entered status, not platform sync.</p></div>
        <div><span>Open studio tasks</span><strong>{openStudioTasks}</strong><p>Real project and client follow-ups still in progress.</p></div>
        <div><span>Recent event records</span><strong>{data.events.length}</strong><p>{data.events.length === 100 ? 'Latest 100 events shown.' : 'No external events are implied.'}</p></div>
      </div>

      <GrowthTabs activeTab={activeTab} onChange={handleTabChange} />

      <div className="growth-panel" role="tabpanel" id={`growth-panel-${activeTab}`} aria-labelledby={`growth-tab-${activeTab}`}>
        {sectionError ? <div className="growth-analysis-callout" role="alert"><span>Could not load this Growth section.</span><button className="growth-signal-action" type="button" onClick={() => void mutateSection()}>Try again</button></div> : sectionKey && !sectionData ? <div className="growth-data-loading" role="status" aria-live="polite"><strong>Loading {sectionKey === 'roadmap' ? 'roadmap' : 'competitor'} records</strong><span>Only this section&apos;s private records are being fetched.</span><GrowthTabLoading /></div> : ['engine', 'kpis', 'report', 'automation'].includes(activeTab) && growthWorkspaceLoading ? <div className="growth-data-loading" role="status" aria-live="polite"><strong>Loading private workspace records</strong><span>We only fetch the full CRM and finance data when an analysis module needs it.</span><GrowthTabLoading /></div> : ['engine', 'kpis', 'report', 'automation'].includes(activeTab) && growthWorkspaceFailed ? <div className="growth-analysis-callout" role="alert"><span>Could not load the records needed for this module.</span><button className="growth-signal-action" type="button" onClick={() => handleTabChange(activeTab)}>Try again</button></div> : <>
        {activeTab === 'engine' && <GrowthPerformanceEngine records={studioData.records} />}
        {activeTab === 'setup' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">12 TRACKING MODULES</span><h2>Connection inventory</h2><p>Statuses are owner-managed until a platform can be verified in this app.</p></div><span className="growth-honesty"><CircleHelp size={14} /> No credentials stored here</span></div>
          <section className="growth-workspace-signals" aria-labelledby="growth-workspace-title">
            <div className="growth-workspace-heading">
              <div><span className="growth-data-tag"><Activity size={13} /> Live workspace data</span><h3 id="growth-workspace-title">Actual Rofsia records</h3><p>These values come from your private Neon workspace, not external platform reports.</p></div>
              <span className="growth-honesty"><Database size={14} /> Updated from your records</span>
            </div>
            <div className="growth-signal-grid" aria-label="Live workspace metrics">
              {workspaceSignals.map((signal) => <div className="growth-signal-card" key={signal.label}><span>{signal.label}</span><strong>{signal.value}</strong><p>{signal.context}</p></div>)}
            </div>
          </section>
          <UtmLinkBuilder />
          <div className="growth-module-grid">
            {trackingModules.map((module, index) => <IntegrationCard key={module.key} module={module} status={getStatus(data.integrations, module.key, 'integrationKey')} record={data.integrations.find((item) => item.integrationKey === module.key)} index={index} onSaved={mutate} />)}
          </div>
        </>}
        {activeTab === 'events' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">FIRST-PARTY EVENT TAXONOMY</span><h2>Event ledger &amp; implementation library</h2><p>Build GTM triggers and GA4, Google Ads remarketing/conversion, Meta Pixel/CAPI and click-tracking recipes; record allowlisted event parameters. Nothing sends data until you configure and verify the platforms.</p></div><div className="growth-panel-actions"><span className="growth-honesty"><ShieldCheck size={14} /> Consent-aware · no PII</span><button className="studio-primary-button" type="button" onClick={() => setCreateOpen('events')}><Plus size={15} /> Record event</button></div></div>
          <EventLibrary />
          <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">MANUAL / TEST RECORDS</span><h2>Recorded events</h2><p>Private workspace entries only; these are not live analytics events.</p></div><span className="growth-honesty">{data.events.length} saved</span></div>
          {data.events.length ? <div className="growth-event-list" aria-label="Recent event records">{data.events.map((event) => <article className="growth-event-row" key={event.id}><span className="growth-event-mark"><MousePointerClick size={16} /></span><div><strong>{event.eventName.replaceAll('_', ' ')}</strong><span>{[event.source, event.medium, event.campaign].filter(Boolean).join(' · ') || 'Source not set'}{event.landingPage ? ` · ${event.landingPage}` : ''}</span>{Object.entries(event.context ?? {}).length > 0 && <small className="growth-event-params">{Object.entries(event.context).map(([key, value]) => `${key}: ${String(value)}`).join(' · ')}</small>}</div><time dateTime={event.occurredAt.toISOString()}>{event.occurredAt.toLocaleString()}</time></article>)}</div> : <div className="growth-empty"><Workflow size={19} /><strong>No events recorded</strong><span>Use a synthetic or manually observed event to confirm the event taxonomy.</span></div>}
        </>}
        {activeTab === 'roadmap' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">OWNER-DEFINED DELIVERY</span><h2>90-day growth roadmap</h2><p>Track initiatives in three phases. Items are manually entered and are not AI-generated recommendations.</p></div><div className="growth-panel-actions"><span className="growth-honesty"><Flag size={14} /> {data.roadmapItems.length} items</span><button className="studio-primary-button" type="button" onClick={() => setCreateOpen('roadmap')}><Plus size={15} /> Add initiative</button></div></div>
          <NinetyDayRoadmap />
          {[1, 2, 3].map((phase) => {
            const phaseItems = data.roadmapItems.filter((item) => Number(item.phase) === phase)
            return <details className="growth-roadmap-phase" key={phase} open={phase === 1}><summary>Phase {phase} <span>{phaseItems.length} {phaseItems.length === 1 ? 'item' : 'items'}</span></summary>{phaseItems.length ? <div className="growth-record-grid">{phaseItems.map((item) => <article className="growth-record-card" key={item.id}><div className="growth-record-top"><span>PHASE {item.phase}</span><span className="growth-status">{item.status.replaceAll('_', ' ')}</span></div><h3>{item.title}</h3><p>{item.description || 'No description added.'}</p><div className="growth-record-meta"><span>{item.owner || 'Owner not assigned'}</span><span>{item.dueDate || 'No due date'} · {item.priority} priority</span></div></article>)}</div> : <p>No initiatives in this phase yet.</p>}</details>
          })}
          {!data.roadmapItems.length && <EmptyGrowth icon={<Flag size={18} />} title="No roadmap items yet" description="Add the first initiative and place it in a 30-day phase." />}
        </>}
        {activeTab === 'competitors' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">EVIDENCE-FIRST NOTES</span><h2>Competitor intelligence</h2><p>Compare public positioning, choose a differentiated response, then log dated observations as you verify them.</p></div><div className="growth-panel-actions"><span className="growth-honesty"><Eye size={14} /> Research + owner notes</span><button className="studio-primary-button" type="button" onClick={() => setCreateOpen('competitors')}><Plus size={15} /> Add observation</button></div></div>
          <CompetitorBenchmarkLibrary />
          <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">YOUR FIELD NOTES</span><h2>Owner observations</h2><p>Record a dated proof point from a site visit, proposal or public source; separate observation from inference.</p></div></div>
          {data.competitorObservations.length ? <div className="growth-record-grid">{data.competitorObservations.map((item) => <article className="growth-record-card" key={item.id}><div className="growth-record-top"><span>{item.evidenceType.replaceAll('_', ' ')}</span><span className="growth-status">{item.confidence}</span></div><h3>{item.competitorName}</h3><p>{item.observation}</p><div className="growth-record-meta"><span>{item.observedOn} · {item.evidenceType}</span>{item.sourceUrl ? <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source</a> : <span>No source link</span>}</div></article>)}</div> : <EmptyGrowth icon={<Eye size={18} />} title="No owner observations saved" description="Add your own dated evidence; the benchmark library above summarizes public claims only." />}
        </>}
        {activeTab === 'kpis' && <InteriorGrowthKpis records={studioData.records} />}
        {activeTab === 'report' && <GrowthReportStudio records={studioData.records} events={data.events} />}
        {activeTab === 'automation' && <StudioAutomationPlaybook />}
        </>}
      </div>

      <div className="growth-guardrail"><CircleAlert size={16} /><p><strong>Data integrity rule:</strong> unconnected sources stay marked as not connected; workspace records are never presented as platform-verified performance.</p><ArrowUpRight size={15} /></div>
      {createOpen && <GrowthCreateModal key={createOpen} type={createOpen} onClose={() => setCreateOpen(null)} />}
    </section>
  )
}

function EventLibrary() {
  const [category, setCategory] = useState<(typeof eventCategories)[number]>('All categories')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<string | null>('page_view')
  const [copied, setCopied] = useState<string | null>(null)
  const [customSetupOpen, setCustomSetupOpen] = useState(false)
  const [setupEventName, setSetupEventName] = useState('generate_lead')
  const [setupDestination, setSetupDestination] = useState('ga4')
  const selectedSetupEvent = eventGuides.find((event) => event.name === setupEventName) ?? eventGuides[0]
  const tagRecipes = {
    ga4: { label: 'GA4 event', tag: 'Google Analytics: GA4 Event', trigger: `CE · ${setupEventName}`, rule: `Custom Event name equals ${setupEventName}`, consent: 'analytics_storage granted', note: 'Map each allowlisted event parameter as a GA4 event parameter. Keep accepted leads and clicks separate; mark only qualified_lead, customer_won or purchase as business outcomes.' },
    google_ads_conversion: { label: 'Google Ads conversion', tag: 'Google Ads Conversion Tracking', trigger: `CE · ${setupEventName}`, rule: 'Server-accepted generate_lead and/or CRM-qualified, customer_won, or purchase; choose the primary Ads conversion action explicitly', consent: 'ad_storage granted; follow regional consent requirements', note: 'Use the exact Conversion ID and Conversion Label from the intended Ads conversion action. Configure the primary action deliberately; add transaction_id for purchase deduplication. Never count a submit click or estimated lead value as confirmed revenue.' },
    google_ads_remarketing: { label: 'Google Ads remarketing', tag: 'Google Ads Remarketing', trigger: `CE · ${setupEventName}`, rule: 'Consented page_view, portfolio_view, service_view or accepted lead events', consent: 'ad_storage granted; personalization consent where required', note: 'Use the Google tag ID and create audience rules in Google Ads for portfolio/service interest and lead stages. Exclude sensitive categories; configure audience membership and retention in Ads.' },
    meta_pixel: { label: 'Meta Pixel', tag: 'Meta Pixel · Custom Event', trigger: `CE · ${setupEventName}`, rule: 'Consented browser event with a stable event_id', consent: 'marketing consent granted', note: 'Map event_id and approved parameters. Use standard event names where they match the business action; confirm browser delivery in Meta Test Events.' },
    meta_capi: { label: 'Meta CAPI · server', tag: 'Server-side Meta Conversions API client', trigger: `Server Event · ${setupEventName}`, rule: 'Server-accepted generate_lead, CRM-qualified lead, signed win, or recorded payment only', consent: 'server-side consent eligibility check', note: 'Route through an authorized server-side GTM container or backend. Keep access tokens server-only; reuse the browser event_id for deduplication and send no form text or contact fields.' },
    contact: { label: 'Call + WhatsApp', tag: 'GA4 / Ads / Meta contact-click event', trigger: `CE · ${setupEventName}`, rule: 'User activates a tel: or wa.me link; click intent only', consent: 'destination-specific analytics/marketing consent', note: 'Record placement, page path and campaign only. A click does not prove a call connected or a WhatsApp conversation happened; never collect phone numbers or message contents.' },
  }
  const selectedTagRecipe = tagRecipes[setupDestination as keyof typeof tagRecipes]
  const setupEventOptions = eventGuides.filter((event) => setupDestination === 'contact' ? ['call_click', 'whatsapp_click'].includes(event.name) : setupDestination === 'meta_capi' || setupDestination === 'google_ads_conversion' ? ['generate_lead', 'qualified_lead', 'customer_won', 'purchase'].includes(event.name) : true)
  const visibleEvents = useMemo(() => eventGuides.filter((event) => {
    const matchesCategory = category === 'All categories' || event.category === category
    const matchesQuery = `${event.name} ${event.category} ${event.description} ${event.trigger}`.toLowerCase().includes(query.toLowerCase().trim())
    return matchesCategory && matchesQuery
  }), [category, query])

  async function copySnippet(eventName: string) {
    const event = eventGuides.find((item) => item.name === eventName)
    if (!event) return
    await navigator.clipboard.writeText(buildEventSnippet(event))
    setCopied(eventName)
    window.setTimeout(() => setCopied((current) => current === eventName ? null : current), 1800)
  }

  return <section className="event-library" aria-labelledby="event-library-title">
    <div className="event-library-heading"><div><h3 id="event-library-title">Event implementation library</h3><p>Choose a category, search an event, then expand it for its trigger and implementation notes.</p></div><div className="event-library-heading-actions"><span>{visibleEvents.length} events</span><button className="studio-secondary-button" type="button" aria-expanded={customSetupOpen} aria-controls="custom-tag-setup" onClick={() => setCustomSetupOpen((open) => !open)}>{customSetupOpen ? 'Close setup' : 'Set up custom tag'}</button></div></div>
    {customSetupOpen && <section className="custom-tag-setup" id="custom-tag-setup" aria-labelledby="custom-tag-title"><div className="custom-tag-setup-heading"><div><span className="growth-data-tag">GTM + GA4 · MANUAL CONFIGURATION</span><h4 id="custom-tag-title">Build a tag from an existing event</h4><p>This guide prepares the exact event and trigger names. It does not connect accounts or publish changes.</p></div><label>Tag destination<select value={setupDestination} onChange={(event) => { const destination = event.target.value; setSetupDestination(destination); setSetupEventName(destination === 'contact' ? 'whatsapp_click' : 'generate_lead') }}><option value="ga4">GA4 event</option><option value="google_ads_conversion">Google Ads conversion</option><option value="google_ads_remarketing">Google Ads remarketing</option><option value="meta_pixel">Meta Pixel</option><option value="meta_capi">Meta CAPI · server-side</option><option value="contact">Call + WhatsApp clicks</option></select></label><label>Event to wire<select value={setupEventName} onChange={(event) => setSetupEventName(event.target.value)}>{setupEventOptions.map((event) => <option key={event.name} value={event.name}>{event.name} · {event.category}</option>)}</select></label></div><div className="tag-recipe-summary"><div><span>GTM tag type</span><strong>{selectedTagRecipe.tag}</strong></div><div><span>Trigger name</span><strong>{selectedTagRecipe.trigger}</strong></div><div><span>Trigger rule</span><strong>{selectedTagRecipe.rule}</strong></div><div><span>Consent gate</span><strong>{selectedTagRecipe.consent}</strong></div></div><div className="custom-tag-steps"><article><span>1</span><div><strong>Create the trigger</strong><p>In GTM choose Triggers → New → Custom Event. Match the exact event name <code>{setupEventName}</code> and save as <code>{selectedTagRecipe.trigger}</code>. Use a separate trigger for each event; avoid broad all-click triggers.</p></div></article><article><span>2</span><div><strong>Configure the destination tag</strong><p>Choose <code>{selectedTagRecipe.tag}</code>, select the approved container/property, then map the event ID and only these allowlisted parameters: {selectedSetupEvent.params.map((param) => <code key={param}>{param} </code>)}.</p></div></article><article><span>3</span><div><strong>Apply consent and server rules</strong><p>{selectedTagRecipe.note}</p></div></article><article><span>4</span><div><strong>Preview, validate, then publish</strong><p>Use GTM Preview/Tag Assistant and each platform&apos;s test diagnostics. Confirm one fire per action, correct consent state and matching event_id before publishing. A saved recipe is not a connected platform.</p></div></article></div><div className="custom-tag-setup-footer"><span><ShieldCheck size={15} /> No account access or live tracking is implied.</span><button type="button" className="studio-primary-button" onClick={() => { setCategory('All categories'); setQuery(''); setExpanded(setupEventName) }}>Open event details <ArrowUpRight size={14} /></button></div></section>}
    <div className="event-library-filters">
      <label className="sr-only" htmlFor="event-category-filter">Filter by event category</label>
      <select id="event-category-filter" value={category} onChange={(event) => setCategory(event.target.value as (typeof eventCategories)[number])}>
        {eventCategories.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <label className="event-library-search"><Search size={17} /><span className="sr-only">Search event or trigger</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search event or trigger" /></label>
    </div>
    <div className="event-library-list">
      {visibleEvents.map((event) => {
        const isExpanded = expanded === event.name
        return <article className={`event-library-card ${isExpanded ? 'is-expanded' : ''}`} key={event.name}>
          <button className="event-library-toggle" type="button" aria-expanded={isExpanded} onClick={() => setExpanded(isExpanded ? null : event.name)}>
            <span className="event-library-title"><strong>{event.name}</strong><small>{event.category}</small><span>{event.description}</span></span>
            <span className="event-library-status">Unverified</span><span className="event-library-symbol" aria-hidden="true">{isExpanded ? '−' : '+'}</span>
          </button>
          {isExpanded && <div className="event-library-detail">
            <div className="event-detail-block"><span className="event-detail-label">Trigger condition</span><p>{event.trigger}</p></div>
            <div className="event-detail-block"><span className="event-detail-label">Canonical event ID</span><p>Issue <code>event_id</code> once when the accepted action occurs; reuse it for browser/server copies and retries to deduplicate.</p></div>
            <div className="event-snippet">
              <div className="event-snippet-heading"><div><strong>Data layer · schema v1.0</strong><span>Replace placeholders with approved event context. Do not pass personal or sensitive data.</span></div><button type="button" onClick={() => void copySnippet(event.name)} aria-label={`Copy ${event.name} data layer snippet`}>{copied === event.name ? <Check size={15} /> : <Copy size={15} />}{copied === event.name ? 'Copied' : 'Copy snippet'}</button></div>
              <pre><code>{buildEventSnippet(event)}</code></pre>
              <div className="event-param-list"><strong>Event parameters</strong>{event.params.map((param) => <code key={param}>{param}</code>)}</div>
            </div>
            <div className="event-platform-grid">
              <article><strong>GTM + GA4</strong><p>Use a custom-event trigger matching <code>{event.name}</code>. Map <code>event_id</code>, consent, and allowlisted parameters; send only when analytics consent permits.</p></article>
              <article><strong>Meta Pixel + CAPI</strong><p>Send only approved, consent-eligible actions. Browser and server copies must share this exact <code>event_id</code>. Never send contact details or message content.</p></article>
              <article><strong>Google Ads</strong><p>Import only a validated business outcome that matches the agreed conversion action. Use eligible click IDs and transaction IDs only when policy permits.</p></article>
              <article><strong>Server + CRM</strong><p>Emit after the authoritative action succeeds. Retry idempotently with the same <code>event_id</code>; do not create CRM activity for every browsing or engagement event.</p></article>
            </div>
          </div>}
        </article>
      })}
      {!visibleEvents.length && <div className="growth-empty"><Search size={18} /><strong>No matching events</strong><span>Try a different category or search phrase.</span></div>}
    </div>
  </section>
}

function IntegrationCard({ module, status, record, index, onSaved }: { module: (typeof trackingModules)[number]; status: TrackingStatus; record?: IntegrationRecord; index: number; onSaved: () => Promise<GrowthSnapshot | undefined> }) {
  const [state, formAction, pending] = useActionState(saveTrackingIntegration, null)
  const statusId = `integration-status-${module.key}`
  useEffect(() => {
    if (state?.ok) void onSaved()
  }, [state, onSaved])
  return <article className="growth-module-card">
    <div className="growth-module-top"><span className="growth-module-icon">{index % 3 === 0 ? <Radio size={16} /> : index % 3 === 1 ? <Link2 size={16} /> : <Activity size={16} />}</span><span className={statusClass(status)}>{statusLabel(status)}</span></div>
    <h3>{module.label}</h3><p>{module.detail}</p>
    <div className="growth-use-case"><strong>Use case</strong><p>{module.useCase}</p></div>
    <div className="growth-explanation"><strong>How it helps</strong><p>{module.explanation}</p></div>
    {record?.verifiedAt && <small className="growth-verified-at">Verified {record.verifiedAt.toLocaleDateString()}</small>}
    {record?.lastError && <small className="growth-error-note" role="status">Latest sync note: {record.lastError}</small>}
    <form action={formAction} className="growth-inline-form"><input type="hidden" name="integrationKey" value={module.key} /><label htmlFor={statusId}>Status</label><select id={statusId} name="status" defaultValue={status} disabled={pending}><option value="LIVE" disabled>LIVE · verified only</option>{EDITABLE_TRACKING_STATUSES.map((option) => <option key={option} value={option}>{statusLabel(option)}</option>)}</select><button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save'}</button></form>
    {state?.error && <p className="growth-form-error" role="alert">{state.error}</p>}{state?.ok && <p className="growth-form-success" role="status">{state.message}</p>}
  </article>
}

function GrowthCreateModal({ type, onClose }: { type: GrowthCreateType; onClose: () => void }) {
  const titles: Record<GrowthCreateType, string> = {
    events: 'Add event record',
    roadmap: 'Add roadmap initiative',
    competitors: 'Add observation',
  }
  const title = titles[type]
  return <div className="studio-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="studio-modal" role="dialog" aria-modal="true" aria-labelledby={`growth-create-title-${type}`}>
      <div className="modal-heading"><div><span className="studio-eyebrow"><span /> GROWTH RECORD</span><h2 id={`growth-create-title-${type}`}>{title}</h2></div><button type="button" className="panel-icon-button" aria-label="Close form" onClick={onClose}><X size={17} /></button></div>
      <p className="modal-description">This record is saved to your private Rofsia workspace.</p>
      {type === 'events' && <EventForm onClose={onClose} />}
      {type === 'roadmap' && <RoadmapForm onClose={onClose} />}
      {type === 'competitors' && <CompetitorForm onClose={onClose} />}
    </section>
  </div>
}

function GrowthFormActions({ onClose, pending }: { onClose: () => void; pending: boolean }) {
  return <div className="modal-actions"><button type="button" className="studio-secondary-button" onClick={onClose}>Close</button><button className="studio-primary-button" type="submit" disabled={pending}>{pending ? 'Saving…' : <><Plus size={15} /> Save record</>}</button></div>
}

function EventForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(addTrackingEvent, null)
  const [selectedEventName, setSelectedEventName] = useState('generate_lead')
  const selectedEvent = eventGuides.find((event) => event.name === selectedEventName) ?? eventGuides[0]
  return <form action={formAction} className="studio-record-form" onSubmit={(event) => {
    const id = event.currentTarget.elements.namedItem('eventId')
    if (id instanceof HTMLInputElement) id.value = crypto.randomUUID()
  }}>
    <input type="hidden" name="eventId" defaultValue="" />
    <label className="studio-form-field"><span>Event name <b>*</b></span><select name="eventName" value={selectedEventName} onChange={(event) => setSelectedEventName(event.target.value)}>{TRACKING_EVENT_NAMES.map((name) => <option key={name} value={name}>{name.replaceAll('_', ' ')}</option>)}</select></label>
    {selectedEvent.params.map((parameter) => <label className="studio-form-field" key={parameter}><span>{parameter.replaceAll('_', ' ')}</span><input name={`param:${parameter}`} maxLength={120} placeholder={`Optional · ${parameter}`} autoComplete="off" /></label>)}
    <label className="studio-form-field"><span>Source</span><input name="source" maxLength={80} placeholder="e.g. instagram" /></label>
    <label className="studio-form-field"><span>Medium</span><input name="medium" maxLength={80} placeholder="e.g. paid social" /></label>
    <label className="studio-form-field"><span>Campaign</span><input name="campaign" maxLength={120} placeholder="Campaign label" /></label>
    <label className="studio-form-field"><span>Landing path</span><input name="landingPage" maxLength={500} placeholder="/interior-design" /></label>
    {state?.error && <p className="form-error" role="alert">{state.error}</p>}{state?.ok && <p className="form-success" role="status">{state.message}</p>}
    <GrowthFormActions onClose={onClose} pending={pending} />
  </form>
}

function RoadmapForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(addRoadmapItem, null)
  return <form action={formAction} className="studio-record-form">
    <label className="studio-form-field"><span>Initiative <b>*</b></span><input name="title" required maxLength={160} placeholder="Improve enquiry follow-up" /></label>
    <label className="studio-form-field"><span>Phase</span><select name="phase" defaultValue="1"><option value="1">Days 1–30 · Foundation</option><option value="2">Days 31–60 · Improve</option><option value="3">Days 61–90 · Scale</option></select></label>
    <label className="studio-form-field"><span>Status</span><select name="status" defaultValue="planned"><option value="planned">Planned</option><option value="active">Active</option><option value="blocked">Blocked</option><option value="complete">Complete</option></select></label>
    <label className="studio-form-field"><span>Priority</span><select name="priority" defaultValue="normal"><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
    <label className="studio-form-field"><span>Owner</span><input name="owner" maxLength={120} placeholder="Name or role" /></label>
    <label className="studio-form-field"><span>Target date</span><input name="dueDate" type="date" /></label>
    <label className="studio-form-field is-wide"><span>Description</span><input name="description" maxLength={1200} placeholder="Outcome or next milestone" /></label>
    {state?.error && <p className="form-error" role="alert">{state.error}</p>}{state?.ok && <p className="form-success" role="status">{state.message}</p>}
    <GrowthFormActions onClose={onClose} pending={pending} />
  </form>
}

function CompetitorForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(addCompetitorObservation, null)
  return <form action={formAction} className="studio-record-form">
    <label className="studio-form-field"><span>Studio or competitor <b>*</b></span><input name="competitorName" required maxLength={160} placeholder="Business name" /></label>
    <label className="studio-form-field"><span>Observed on <b>*</b></span><input name="observedOn" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></label>
    <label className="studio-form-field"><span>Evidence type</span><select name="evidenceType" defaultValue="owner_observed"><option value="owner_observed">Owner observed</option><option value="public_source">Public source</option><option value="estimate">Estimate</option></select></label>
    <label className="studio-form-field"><span>Confidence</span><select name="confidence" defaultValue="unverified"><option value="unverified">Unverified</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
    <label className="studio-form-field is-wide"><span>Observation <b>*</b></span><textarea name="observation" required maxLength={1600} placeholder="Describe the specific public or owner-observed detail" rows={3} /></label>
    <label className="studio-form-field is-wide"><span>Source URL (optional)</span><input name="sourceUrl" type="url" maxLength={500} placeholder="https://…" /></label>
    {state?.error && <p className="form-error" role="alert">{state.error}</p>}{state?.ok && <p className="form-success" role="status">{state.message}</p>}
    <GrowthFormActions onClose={onClose} pending={pending} />
  </form>
}

function EmptyGrowth({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return <div className="growth-empty">{icon}<strong>{title}</strong><span>{description}</span></div>
}
