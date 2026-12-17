'use client'

import { useActionState, useState, type ReactNode } from 'react'
import { Activity, ArrowUpRight, CircleAlert, CircleHelp, Database, Eye, Flag, Gauge, Lightbulb, Link2, MousePointerClick, Plus, Radio, ShieldCheck, Users, Workflow, X } from 'lucide-react'
import { addCompetitorObservation, addOwnerDecision, addRoadmapItem, addTrackingEvent, saveTrackingCheck, saveTrackingIntegration, type GrowthActionState } from '@/app/actions/growth'
import { EDITABLE_TRACKING_STATUSES, TRACKING_EVENT_NAMES, trackingChecks, trackingModules, type TrackingStatus } from '@/lib/growth-catalog'
import type { getGrowthSnapshot } from '@/lib/growth-data'
import type { getStudioSnapshot } from '@/lib/studio-data'
import { ChannelKpis, CompetitorBenchmarkLibrary, GrowthSignals, SectorIntelligence, InteriorGrowthReport } from '@/components/growth-analytics'
import { NinetyDayRoadmap, OwnerDecisionPlaybook } from '@/components/growth-playbooks'

type GrowthSnapshot = Awaited<ReturnType<typeof getGrowthSnapshot>>
type StudioSnapshot = Awaited<ReturnType<typeof getStudioSnapshot>>
type IntegrationRecord = GrowthSnapshot['integrations'][number]
type CheckRecord = GrowthSnapshot['checks'][number]

const tabs = [
  { key: 'setup', label: 'Tracking setup', icon: Radio },
  { key: 'qa', label: 'QA checklist', icon: ShieldCheck },
  { key: 'events', label: 'Event ledger', icon: Activity },
  { key: 'roadmap', label: '90-day roadmap', icon: Flag },
  { key: 'decisions', label: 'Owner decisions', icon: Lightbulb },
  { key: 'competitors', label: 'Competitors', icon: Eye },
  { key: 'channels', label: 'Channels & KPIs', icon: Gauge },
  { key: 'report', label: 'Growth report', icon: Activity },
  { key: 'sector', label: 'CRM & sector', icon: Users },
  { key: 'signals', label: 'Growth signals', icon: Lightbulb },
] as const

type GrowthTab = (typeof tabs)[number]['key']
type GrowthCreateType = 'events' | 'roadmap' | 'decisions' | 'competitors'

function statusLabel(status: TrackingStatus) {
  return status.toLowerCase().replaceAll('_', ' ')
}

function statusClass(status: TrackingStatus) {
  return `growth-status growth-status-${status.toLowerCase().replaceAll(' ', '-')}`
}

function getStatus(records: { integrationKey?: string; checkKey?: string; status: string }[], key: string, type: 'integrationKey' | 'checkKey'): TrackingStatus {
  return (records.find((record) => record[type] === key)?.status as TrackingStatus | undefined) ?? (type === 'integrationKey' ? 'NOT CONNECTED' : 'PENDING VALIDATION')
}

export function GrowthIntelligence({ data, studioData }: { data: GrowthSnapshot; studioData: StudioSnapshot }) {
  const [activeTab, setActiveTab] = useState('setup' as GrowthTab)
  const [createOpen, setCreateOpen] = useState<GrowthCreateType | null>(null)
  const liveCount = data.integrations.filter((item) => item.status === 'LIVE').length
  const manualCount = data.integrations.filter((item) => item.status === 'MANUAL').length
  const pendingChecks = trackingChecks.length - data.checks.filter((item) => ['MANUAL', 'LIVE'].includes(item.status)).length
  const workspaceSignals = [
    { label: 'Enquiries', value: studioData.records.leads.length.toLocaleString('en-BD'), context: 'Saved in your CRM' },
    { label: 'Campaign records', value: studioData.records.campaigns.length.toLocaleString('en-BD'), context: 'Owner-entered workspace data' },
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
        <div><span>QA checks to review</span><strong>{pendingChecks}</strong><p>Checks without a manual validation note.</p></div>
        <div><span>Recent event records</span><strong>{data.events.length}</strong><p>{data.events.length === 100 ? 'Latest 100 events shown.' : 'No external events are implied.'}</p></div>
      </div>

      <div className="growth-tabs" role="tablist" aria-label="Growth intelligence sections">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" role="tab" id={`growth-tab-${key}`} aria-selected={activeTab === key} aria-controls={`growth-panel-${key}`} className={activeTab === key ? 'is-active' : ''} onClick={() => setActiveTab(key)}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      <div className="growth-panel" role="tabpanel" id={`growth-panel-${activeTab}`} aria-labelledby={`growth-tab-${activeTab}`}>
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
          <div className="growth-module-grid">
            {trackingModules.map((module, index) => <IntegrationCard key={module.key} module={module} status={getStatus(data.integrations, module.key, 'integrationKey')} record={data.integrations.find((item) => item.integrationKey === module.key)} index={index} />)}
          </div>
        </>}
        {activeTab === 'qa' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">IMPLEMENTATION HEALTH</span><h2>Tracking QA checklist</h2><p>Record a check only after inspecting the relevant live setup. Manual validation requires a short evidence note.</p></div><span className="growth-honesty"><Gauge size={14} /> {pendingChecks} awaiting review</span></div>
          <div className="growth-check-list">
            {trackingChecks.map((check, index) => <CheckCard key={check.key} check={check} status={getStatus(data.checks, check.key, 'checkKey')} record={data.checks.find((item) => item.checkKey === check.key)} index={index} />)}
          </div>
        </>}
        {activeTab === 'events' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">FIRST-PARTY EVENT TAXONOMY</span><h2>Manual event ledger</h2><p>Record test or manually observed events. This does not send data to analytics or ad platforms.</p></div><div className="growth-panel-actions"><span className="growth-honesty"><ShieldCheck size={14} /> No personal data fields</span><button className="studio-primary-button" type="button" onClick={() => setCreateOpen('events')}><Plus size={15} /> Add event</button></div></div>
          {data.events.length ? <div className="growth-event-list" aria-label="Recent event records">{data.events.map((event) => <article className="growth-event-row" key={event.id}><span className="growth-event-mark"><MousePointerClick size={16} /></span><div><strong>{event.eventName.replaceAll('_', ' ')}</strong><span>{[event.source, event.medium, event.campaign].filter(Boolean).join(' · ') || 'Source not set'}{event.landingPage ? ` · ${event.landingPage}` : ''}</span></div><time dateTime={event.occurredAt.toISOString()}>{event.occurredAt.toLocaleString()}</time></article>)}</div> : <div className="growth-empty"><Workflow size={19} /><strong>No events recorded</strong><span>Use a synthetic or manually observed event to confirm the event taxonomy.</span></div>}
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
        {activeTab === 'decisions' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">OWNER REVIEW QUEUE</span><h2>Decisions to make</h2><p>Use these trigger → decision → work → KPI examples, then save your own decision and rationale.</p></div><div className="growth-panel-actions"><span className="growth-honesty"><Lightbulb size={14} /> {data.decisions.filter((item) => item.status === 'open' || item.status === 'in_progress').length} open</span><button className="studio-primary-button" type="button" onClick={() => setCreateOpen('decisions')}><Plus size={15} /> Add decision</button></div></div>
          <OwnerDecisionPlaybook records={studioData.records} />
          <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">YOUR SAVED DECISIONS</span><h2>Owner review queue</h2></div></div>
          {data.decisions.length ? <div className="growth-record-grid">{data.decisions.map((item) => <article className="growth-record-card" key={item.id}><div className="growth-record-top"><span className="growth-status">{item.status.replaceAll('_', ' ')}</span><span>{item.urgency} priority</span></div><h3>{item.title}</h3><p>{item.rationale || 'No rationale recorded.'}</p><div className="growth-record-meta"><span>Evidence: {item.evidenceLabel}</span><span>{item.dueDate ? `Due ${item.dueDate}` : 'No due date'}</span></div></article>)}</div> : <EmptyGrowth icon={<Lightbulb size={18} />} title="No decisions recorded" description="Save decisions that you choose to act on; examples above are guides, not automatic recommendations." />}
        </>}
        {activeTab === 'competitors' && <>
          <div className="growth-panel-heading"><div><span className="panel-kicker">EVIDENCE-FIRST NOTES</span><h2>Competitor intelligence</h2><p>Compare public positioning, choose a differentiated response, then log dated observations as you verify them.</p></div><div className="growth-panel-actions"><span className="growth-honesty"><Eye size={14} /> Research + owner notes</span><button className="studio-primary-button" type="button" onClick={() => setCreateOpen('competitors')}><Plus size={15} /> Add observation</button></div></div>
          <CompetitorBenchmarkLibrary />
          <div className="growth-panel-heading growth-subheading"><div><span className="panel-kicker">YOUR FIELD NOTES</span><h2>Owner observations</h2><p>Record a dated proof point from a site visit, proposal or public source; separate observation from inference.</p></div></div>
          {data.competitorObservations.length ? <div className="growth-record-grid">{data.competitorObservations.map((item) => <article className="growth-record-card" key={item.id}><div className="growth-record-top"><span>{item.evidenceType.replaceAll('_', ' ')}</span><span className="growth-status">{item.confidence}</span></div><h3>{item.competitorName}</h3><p>{item.observation}</p><div className="growth-record-meta"><span>{item.observedOn} · {item.evidenceType}</span>{item.sourceUrl ? <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source</a> : <span>No source link</span>}</div></article>)}</div> : <EmptyGrowth icon={<Eye size={18} />} title="No owner observations saved" description="Add your own dated evidence; the benchmark library above summarizes public claims only." />}
        </>}
        {activeTab === 'channels' && <ChannelKpis records={studioData.records} />}
        {activeTab === 'report' && <InteriorGrowthReport records={studioData.records} />}
        {activeTab === 'sector' && <SectorIntelligence records={studioData.records} />}
        {activeTab === 'signals' && <GrowthSignals records={studioData.records} />}
      </div>

      <div className="growth-guardrail"><CircleAlert size={16} /><p><strong>Data integrity rule:</strong> unconnected sources stay marked as not connected; workspace records are never presented as platform-verified performance.</p><ArrowUpRight size={15} /></div>
      {createOpen && <GrowthCreateModal key={createOpen} type={createOpen} onClose={() => setCreateOpen(null)} />}
    </section>
  )
}

function IntegrationCard({ module, status, record, index }: { module: (typeof trackingModules)[number]; status: TrackingStatus; record?: IntegrationRecord; index: number }) {
  const [state, formAction, pending] = useActionState(saveTrackingIntegration, null)
  const statusId = `integration-status-${module.key}`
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

function CheckCard({ check, status, record, index }: { check: (typeof trackingChecks)[number]; status: TrackingStatus; record?: CheckRecord; index: number }) {
  const [state, formAction, pending] = useActionState(saveTrackingCheck, null)
  const statusId = `check-status-${check.key}`
  const noteId = `check-note-${check.key}`
  return <article className="growth-check-row"><span className="growth-check-index">{String(index + 1).padStart(2, '0')}</span><div className="growth-check-copy"><div><h3>{check.label}</h3><span className={statusClass(status)}>{statusLabel(status)}</span></div><p>{check.detail}</p>{record?.checkedAt && <small>Last manual check {record.checkedAt.toLocaleString()}</small>}</div><form action={formAction} className="growth-check-form"><input type="hidden" name="checkKey" value={check.key} /><label className="sr-only" htmlFor={statusId}>Status for {check.label}</label><select id={statusId} name="status" defaultValue={status} disabled={pending}><option value="LIVE" disabled>LIVE · verified only</option>{EDITABLE_TRACKING_STATUSES.map((option) => <option key={option} value={option}>{statusLabel(option)}</option>)}</select><label className="sr-only" htmlFor={noteId}>Evidence note for {check.label}</label><input id={noteId} name="note" defaultValue={record?.note ?? ''} maxLength={800} placeholder="Evidence note (required for manual)" disabled={pending} /><button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save check'}</button>{state?.error && <small className="growth-form-error" role="alert">{state.error}</small>}{state?.ok && <small className="growth-form-success" role="status">{state.message}</small>}</form></article>
}

function GrowthCreateModal({ type, onClose }: { type: GrowthCreateType; onClose: () => void }) {
  const titles: Record<GrowthCreateType, string> = {
    events: 'Add event record',
    roadmap: 'Add roadmap initiative',
    decisions: 'Add owner decision',
    competitors: 'Add observation',
  }
  const title = titles[type]
  return <div className="studio-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="studio-modal" role="dialog" aria-modal="true" aria-labelledby={`growth-create-title-${type}`}>
      <div className="modal-heading"><div><span className="studio-eyebrow"><span /> GROWTH RECORD</span><h2 id={`growth-create-title-${type}`}>{title}</h2></div><button type="button" className="panel-icon-button" aria-label="Close form" onClick={onClose}><X size={17} /></button></div>
      <p className="modal-description">This record is saved to your private Rofsia workspace.</p>
      {type === 'events' && <EventForm onClose={onClose} />}
      {type === 'roadmap' && <RoadmapForm onClose={onClose} />}
      {type === 'decisions' && <DecisionForm onClose={onClose} />}
      {type === 'competitors' && <CompetitorForm onClose={onClose} />}
    </section>
  </div>
}

function GrowthFormActions({ onClose, pending }: { onClose: () => void; pending: boolean }) {
  return <div className="modal-actions"><button type="button" className="studio-secondary-button" onClick={onClose}>Close</button><button className="studio-primary-button" type="submit" disabled={pending}>{pending ? 'Saving…' : <><Plus size={15} /> Save record</>}</button></div>
}

function EventForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(addTrackingEvent, null)
  return <form action={formAction} className="studio-record-form" onSubmit={(event) => {
    const id = event.currentTarget.elements.namedItem('eventId')
    if (id instanceof HTMLInputElement) id.value = crypto.randomUUID()
  }}>
    <input type="hidden" name="eventId" defaultValue="" />
    <label className="studio-form-field"><span>Event name <b>*</b></span><select name="eventName" defaultValue="lead_submit">{TRACKING_EVENT_NAMES.map((name) => <option key={name} value={name}>{name.replaceAll('_', ' ')}</option>)}</select></label>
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

function DecisionForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(addOwnerDecision, null)
  return <form action={formAction} className="studio-record-form">
    <label className="studio-form-field is-wide"><span>Decision to make <b>*</b></span><input name="title" required maxLength={180} placeholder="Which channel should receive the next test budget?" /></label>
    <label className="studio-form-field"><span>Urgency</span><select name="urgency" defaultValue="normal"><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
    <label className="studio-form-field"><span>Status</span><select name="status" defaultValue="open"><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option></select></label>
    <label className="studio-form-field"><span>Target date</span><input name="dueDate" type="date" /></label>
    <label className="studio-form-field is-wide"><span>Rationale or evidence</span><textarea name="rationale" maxLength={1200} placeholder="MANUAL evidence note; avoid unsupported performance claims" rows={3} /></label>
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
