'use client'

import { useMemo, useState } from 'react'
import { ArrowRight, BarChart3, CheckCircle2, CircleAlert, Compass, Gauge, MapPin, MousePointerClick, RadioTower, SearchCheck, ShieldCheck, Sparkles, Workflow, type LucideIcon } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import type { getStudioSnapshot } from '@/lib/studio-data'

type Records = Awaited<ReturnType<typeof getStudioSnapshot>>['records']
type Mode = 'workspace' | 'demo'
type ChannelFilter = 'All tools' | 'Ads' | 'Tracking' | 'CRM & growth'
type ChannelGuide = { name: string; group: Exclude<ChannelFilter, 'All tools'>; purpose: string; steps: string[]; outcome: string; measure: string; readyWhen: string; icon: LucideIcon }

const chartConfig = { count: { label: 'People / records', color: 'var(--chart-1)' } } satisfies ChartConfig

const demoFunnel = [
  { stage: 'Landing visits', count: 1160 },
  { stage: 'Accepted enquiries', count: 29 },
  { stage: 'Qualified leads', count: 16 },
  { stage: 'Consultation / visit', count: 10 },
  { stage: 'Proposal / quote', count: 6 },
  { stage: 'Won projects', count: 2 },
]

const channelGuides: ChannelGuide[] = [
  { name: 'Google Search Ads', group: 'Ads', purpose: 'যারা এখনই “interior designer in Dhaka” বা renovation service খুঁজছেন, তাঁদের কাছে পৌঁছায়।', steps: ['একটি নির্দিষ্ট service ও service-area বাছুন।', 'কেনার ইচ্ছা আছে এমন search keyword দিন; অপ্রাসঙ্গিক শব্দ negative keyword-এ বাদ দিন।', 'প্রতিটি ad-কে মিলে যায় এমন service page-এ পাঠান।', 'প্রথমে ছোট budget cap দিন; CRM-এ qualified enquiry ও project outcome মিলিয়ে দেখুন।'], outcome: 'কোন search থেকে উপযুক্ত enquiry ও consultation এসেছে—তা বোঝা যায়।', measure: 'Cost per qualified enquiry · consultation rate · won project', readyWhen: 'Landing page, call/form tracking, lead owner এবং stop-budget ঠিক করা আছে।', icon: SearchCheck },
  { name: 'Google Performance Max', group: 'Ads', purpose: 'একটি campaign দিয়ে Google Search, YouTube, Display, Discover, Gmail ও Maps-এ ad দেখাতে পারে।', steps: ['প্রথমে কোন verified conversion-এর জন্য optimize করবেন ঠিক করুন।', 'আসল project photo/video, service details এবং পরিষ্কার location signal দিন।', 'Search Ads-এর সঙ্গে আলাদা budget ও reporting রাখুন।', 'Lead quality ও CRM outcome পর্যাপ্ত না হওয়া পর্যন্ত budget বাড়াবেন না।'], outcome: 'Google-এর একাধিক placement জুড়ে reach ও conversion-এর ফল দেখা যায়; কোন search term-এ ad চলল তা Search campaign-এর মতো বিস্তারিত নাও হতে পারে।', measure: 'Qualified enquiry · conversion value · cost per outcome', readyWhen: 'Conversion tracking পরীক্ষিত, creative অনুমোদিত, service-area ও budget সীমা নির্ধারিত।', icon: Sparkles },
  { name: 'Meta Ads · Facebook & Instagram', group: 'Ads', purpose: 'Interior makeover, before/after, material story বা consultation offer দিয়ে নতুন audience-এর আগ্রহ তৈরি করে।', steps: ['একটি audience ও একটি offer দিয়ে test শুরু করুন।', 'বাস্তব project creative ব্যবহার করুন; ছবি প্রকাশের অনুমতি নিশ্চিত করুন।', 'একই offer-এর landing page বা lead form দিন।', 'CRM-এ lead stage ও response time দেখে কোন creative ভালো enquiry আনে তুলনা করুন।'], outcome: 'কোন visual/offer মানুষকে enquiry করতে উৎসাহিত করে এবং সেই enquiry কতটা qualified—তা বোঝা যায়।', measure: 'Cost per accepted lead · qualified rate · site-visit rate', readyWhen: 'Pixel/Conversions API ও consent যাচাই, creative rights, lead-response owner এবং spend cap প্রস্তুত।', icon: Sparkles },
  { name: 'Meta retargeting', group: 'Ads', purpose: 'আগে site দেখেছেন বা content-এর সঙ্গে যুক্ত হয়েছেন—এমন eligible audience-কে আবার প্রাসঙ্গিক service দেখায়।', steps: ['Consent ও platform policy মানে এমন audience source বাছুন।', 'Existing clients, recent converters এবং অপ্রাসঙ্গিক audience exclude করুন।', 'একটি helpful case study বা consultation offer দিয়ে সীমিত frequency test করুন।', 'নতুন ও returning lead আলাদা করে দেখুন।'], outcome: 'আগে আগ্রহ দেখানো মানুষের follow-up হয়—তবে শুধু ad view দেখে sale ধরে নেওয়া হয় না।', measure: 'Returning enquiries · qualified rate · frequency · cost per qualified lead', readyWhen: 'যথেষ্ট audience size, valid consent, exclusion rules ও conversion event আছে।', icon: RadioTower },
  { name: 'GA4 + Google Tag Manager', group: 'Tracking', purpose: 'GA4 website visit ও action report করে; GTM অনুমোদিত tracking tag কোথায় চলবে তা পরিচালনা করে।', steps: ['Form success, call click ও WhatsApp click-এর event name নির্দিষ্ট করুন।', 'GTM-এ trigger ও consent condition বসান; Preview-তে test করুন।', 'GA4 Realtime-এ test event এবং ভুল/duplicate event যাচাই করুন।', 'Publish-এর পর CRM enquiry-এর সঙ্গে উৎস মিলে কি না sample check করুন।'], outcome: 'মানুষ কোন page থেকে এসে enquiry করেছে তার নির্ভরযোগ্য ভিত্তি তৈরি হয়।', measure: 'Valid enquiry events · source coverage · duplicate rate', readyWhen: 'Consent banner, event definitions, test form এবং container access review সম্পন্ন।', icon: BarChart3 },
  { name: 'UTM + CRM attribution', group: 'Tracking', purpose: 'Campaign link-এর source, medium ও campaign নাম CRM enquiry-তে ধরে রাখে।', steps: ['একই naming rule-এ source, medium, campaign পূরণ করুন।', 'Ad থেকে landing page এবং enquiry form পর্যন্ত UTM অক্ষত থাকে কি না পরীক্ষা করুন।', 'CRM-এ first-touch আলাদা করে রাখুন; last-touch চাইলে সেটিও স্পষ্টভাবে চিহ্নিত করুন।', 'Quote, won project ও payment পর্যন্ত lead record-এর সঙ্গে উৎস মিলিয়ে নিন।'], outcome: 'কোন campaign থেকে enquiry, quote ও বাস্তব business outcome এসেছে—তার trace তৈরি হয়।', measure: 'Source-filled leads · qualified-by-source · won value by source', readyWhen: 'Form integration, CRM field mapping এবং attribution window-এর নিয়ম স্থির।', icon: MousePointerClick },
  { name: 'Google Business Profile + Local SEO', group: 'CRM & growth', purpose: 'Google Search ও Maps-এ আশপাশের client-দের কাছে studio-র service, portfolio ও contact details দেখায়।', steps: ['Profile-এর ownership, category, service area, phone ও hours যাচাই করুন।', 'বাস্তব project photo ও পরিষ্কার service page যোগ করুন।', 'Review-এর উত্তর দিন; review-এর জন্য চাপ বা পুরস্কার দেবেন না।', 'Profile action থেকে আসা call/enquiry CRM-এ source হিসেবে লিখুন।'], outcome: 'Local discovery থেকে call বা enquiry আসছে কি না বোঝা যায় এবং studio profile ঠিক থাকে।', measure: 'Profile calls · website actions · local qualified enquiries', readyWhen: 'Business details সঠিক, location/service area যাচাই, call tracking policy ঠিক।', icon: MapPin },
  { name: 'CRM follow-up + offline outcomes', group: 'CRM & growth', purpose: 'Enquiry থেকে qualification, visit, quote, won project ও collected payment পর্যন্ত একই sales journey ধরে।', steps: ['নতুন enquiry-তে owner ও next follow-up date দিন।', 'Budget, room type, location ও timeline—client যা বলেছেন তাই নথিভুক্ত করুন।', 'Quote পাঠানো, accepted/declined এবং project outcome আপডেট করুন।', 'Consent ও platform rules মানলে কেবল verified outcome ad platform-এ import করুন।'], outcome: 'শুধু click বা form নয়—কোন channel বাস্তব project ও collected cash আনছে তা তুলনা করা যায়।', measure: 'Response time · quote-to-win rate · collected value · margin', readyWhen: 'CRM stages, owner, consent, verified finance event এবং import deduplication নিয়ম আছে।', icon: Workflow },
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
  const [filter, setFilter] = useState<ChannelFilter>('All tools')
  const [demoSpend, setDemoSpend] = useState(12000)
  const [qualifiedLeadTarget, setQualifiedLeadTarget] = useState(1000)
  const workspaceFunnel = useMemo(() => countStages(records), [records])
  const chartRows = mode === 'demo' ? demoFunnel : workspaceFunnel
  const leadsCount = records.leads.length
  const acceptedEnquiries = demoFunnel.find((row) => row.stage === 'Accepted enquiries')?.count ?? 0
  const qualifiedEnquiries = demoFunnel.find((row) => row.stage === 'Qualified leads')?.count ?? 0
  const wonProjects = demoFunnel.find((row) => row.stage === 'Won projects')?.count ?? 0
  const sampleCostPerQualifiedLead = qualifiedEnquiries > 0 ? demoSpend / qualifiedEnquiries : null
  const decisionReady = demoSpend > 0 && qualifiedLeadTarget > 0 && sampleCostPerQualifiedLead !== null
  const withinDemoTarget = sampleCostPerQualifiedLead !== null && demoSpend > 0 && qualifiedLeadTarget > 0 && sampleCostPerQualifiedLead <= qualifiedLeadTarget
  const wonCount = records.leads.filter((lead) => lead.status === 'won').length
  const sourceCaptured = records.leads.filter((lead) => lead.source?.trim() && !['unknown', 'not set'].includes(lead.source.trim().toLowerCase())).length
  const visibleGuides = channelGuides.filter((guide) => filter === 'All tools' || guide.group === filter)

  return <div className="growth-analysis-stack growth-engine">
    <div className="growth-panel-heading">
      <div><span className="panel-kicker">PERFORMANCE MARKETING · FROM FOUNDATION TO SCALE</span><h2>One growth system for Rofsia</h2><p>কোন tool কী করে, কীভাবে শুরু করবেন, আর কাজ হলে কোন ফল দেখবেন—এক জায়গায় সহজ গাইড।</p></div>
      <span className="growth-honesty"><Gauge size={14} /> Growth operating model</span>
    </div>

    <div className="growth-engine-principle"><span><CircleAlert size={17} /></span><p><strong>Click নয়, business outcome-এ budget বাড়ান।</strong> আগে enquiry সত্যি CRM-এ এসেছে কি না, lead qualified কি না এবং project/payment হয়েছে কি না দেখুন। Ad spend, ROAS বা platform result এখানে live নয়—এগুলো দেখাতে account connection ও verified data দরকার।</p></div>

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
      {mode === 'demo' && <section className="growth-worked-case" aria-labelledby="growth-worked-case-title">
        <div className="growth-worked-case-heading"><div><span className="panel-kicker">WORKED CASE · EDITABLE ASSUMPTIONS</span><h4 id="growth-worked-case-title">Dhaka home-refresh campaign test</h4><p>একই demo funnel-এ budget বদলান; qualified enquiry-র খরচ ও next step সঙ্গে সঙ্গে হিসাব হবে।</p></div><span className="growth-honesty"><Sparkles size={14} /> Synthetic example</span></div>
        <div className="growth-worked-case-fields">
          <label className="growth-worked-case-field" htmlFor="growth-demo-spend">Sample test budget (BDT)<input id="growth-demo-spend" type="number" inputMode="numeric" min={1} max={10000000} step={500} value={demoSpend} onChange={(event) => setDemoSpend(Math.min(10000000, Math.max(0, Number(event.target.value) || 0)))} /></label>
          <label className="growth-worked-case-field" htmlFor="growth-demo-target">Maximum cost per qualified enquiry (BDT)<input id="growth-demo-target" type="number" inputMode="numeric" min={1} max={1000000} step={100} value={qualifiedLeadTarget} onChange={(event) => setQualifiedLeadTarget(Math.min(1000000, Math.max(0, Number(event.target.value) || 0)))} /></label>
        </div>
        <div className="growth-worked-case-results" aria-label="Calculated sample campaign results">
          <article><span>Cost per accepted enquiry</span><strong>৳{acceptedEnquiries ? Math.round(demoSpend / acceptedEnquiries).toLocaleString('en-US') : '—'}</strong><small>Budget ÷ {acceptedEnquiries} sample enquiries</small></article>
          <article><span>Cost per qualified enquiry</span><strong>{sampleCostPerQualifiedLead === null ? '—' : `৳${Math.round(sampleCostPerQualifiedLead).toLocaleString('en-US')}`}</strong><small>Budget ÷ {qualifiedEnquiries} sample qualified enquiries</small></article>
          <article><span>Cost per sample win</span><strong>{wonProjects ? `৳${Math.round(demoSpend / wonProjects).toLocaleString('en-US')}` : '—'}</strong><small>Budget ÷ {wonProjects} sample wins · not project profit</small></article>
        </div>
        <div className="growth-worked-case-decision" aria-live="polite"><strong>{!decisionReady ? 'Enter a positive budget and cost cap' : withinDemoTarget ? 'Sample cost is within the test cap' : 'Sample cost is above the test cap'}</strong><p>{!decisionReady ? 'দুইটি amount শূন্যের বেশি হলে হিসাব ও next step দেখাবে।' : withinDemoTarget ? 'এই sample-এ capped test চালিয়ে যাওয়ার signal; budget scale করার প্রমাণ নয়। আগে signed project value, gross margin ও team capacity যাচাই করুন।' : 'Budget বাড়াবেন না; targeting, offer, landing page এবং lead follow-up যাচাই করে তারপর সীমিত test পুনরায় চালান।'}</p></div>
        <p className="growth-worked-case-note">ডেমো funnel-এর 1,160 visit, 29 accepted enquiry, 16 qualified enquiry ও 2টি win কাল্পনিক। Budget ও target-ও শুধু input assumption; বাস্তব ad spend, আয়, margin, forecast বা Rofsia result নয়। Revenue attribution নেই, তাই ROAS হিসাব করা হয়নি।</p>
      </section>}
      <div className="growth-engine-chart-card"><div className="growth-engine-chart-head"><div><h4>{mode === 'demo' ? 'Illustrative acquisition funnel' : 'CRM stage progression'}</h4><p>{mode === 'demo' ? 'Synthetic top-of-funnel example · no revenue or ROAS implied' : 'Cumulative current-stage counts from latest loaded CRM leads; not a time-based conversion cohort.'}</p></div><span className="growth-honesty">{mode === 'demo' ? 'DEMO DATA' : 'PRIVATE CRM'}</span></div>
        <ChartContainer config={chartConfig} className="growth-engine-chart"><BarChart data={chartRows} layout="vertical" margin={{ left: 4, right: 14 }}><CartesianGrid horizontal={false} stroke="var(--border)" /><XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} /><YAxis dataKey="stage" type="category" width={mode === 'demo' ? 126 : 164} tickLine={false} axisLine={false} /><Tooltip content={<ChartTooltipContent />} /><Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} /></BarChart></ChartContainer>
        {mode === 'workspace' && leadsCount === 0 && <p className="growth-engine-empty">No CRM enquiries are loaded yet. Add real enquiries to populate this chart; demo values are kept separate.</p>}
      </div>
    </section>

    <section className="growth-engine-channel-section" aria-labelledby="growth-engine-channel-title">
      <div className="growth-engine-section-head"><div><span className="panel-kicker">TOOLKIT · ADS, TRACKING & CRM</span><h3 id="growth-engine-channel-title">আপনার কাজের tool guide</h3><p>একটি tool বাছুন, কী করতে হবে দেখুন, তারপর ফল মাপুন। এখানে কোনো ad account সংযুক্ত বা campaign চালু করা হয়নি।</p></div></div>
      <div className="growth-engine-filter" role="group" aria-label="Filter growth tools">{(['All tools', 'Ads', 'Tracking', 'CRM & growth'] as const).map((item) => <button type="button" key={item} aria-pressed={filter === item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div>
      <div className="growth-guide-grid">
        {visibleGuides.map(({ name, group, purpose, steps, outcome, measure, readyWhen, icon: Icon }) => <article className="growth-guide-card" key={name}>
          <div className="growth-guide-top"><span className="growth-guide-icon"><Icon size={17} aria-hidden="true" /></span><span className="growth-guide-category">{group}</span></div>
          <h4>{name}</h4>
          <p className="growth-guide-purpose">{purpose}</p>
          <div className="growth-guide-block"><strong>কী করবেন</strong><ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol></div>
          <div className="growth-guide-outcome"><strong>কী ফল পাবেন</strong><p>{outcome}</p></div>
          <div className="growth-guide-footer"><span><b>ফল মাপবেন</b>{measure}</span><span><b>শুরু করার আগে</b>{readyWhen}</span></div>
        </article>)}
      </div>
    </section>

    <section className="growth-engine-roadmap-section" aria-labelledby="growth-engine-roadmap-title">
      <div className="growth-engine-section-head"><div><span className="panel-kicker">SCRATCH → IMPLEMENT → IMPROVE</span><h3 id="growth-engine-roadmap-title">First 90 days, in the right order</h3><p>Do not buy more traffic before the brand promise, tracking and lead-handling path are ready.</p></div></div>
      <div className="growth-engine-roadmap">{roadmap.map((item) => <article key={item.phase}><span>{item.phase}</span><h4>{item.title}</h4><p>{item.tasks}</p><CheckCircle2 size={17} aria-hidden="true" /></article>)}</div>
    </section>

    <div className="growth-analysis-callout"><RadioTower size={16} /><p><strong>Platform boundary:</strong> এই গাইডগুলো setup plan, live data feed নয়। Google, Meta, GA4 বা অন্য account যুক্ত ও যাচাই না হওয়া পর্যন্ত বাস্তব spend, leads, ROAS বা automation outcome দাবি করা হবে না।</p></div>
  </div>
}
