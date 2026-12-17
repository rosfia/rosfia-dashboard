export type CompetitorBenchmark = {
  name: string
  segment: string
  publicStrength: string
  evidence: string
  rofsiaOpportunity: string
  source: string
}

// Publicly visible company positioning, not an independent ranking or audited performance dataset.
export const competitorBenchmarks: CompetitorBenchmark[] = [
  {
    name: 'BD Interior',
    segment: 'Residential · commercial · turnkey',
    publicStrength: 'Offers an online cost-estimation journey, tiered packages, project tracking and a stated two-year after-sales service.',
    evidence: 'The company website describes 700+ projects and 15+ years of experience; these are self-reported claims, not independently audited here.',
    rofsiaOpportunity: 'Make every proposal easier to compare: publish scope inclusions, milestone dates, change-order rules and a post-handover care plan.',
    source: 'https://bdinterior.com',
  },
  {
    name: 'Concord Interior',
    segment: 'Corporate · institutional · premium residential',
    publicStrength: 'Positions a broad turnkey offer, custom furniture/joinery and large institutional project capability under one team.',
    evidence: 'Its website states it was founded in 1996 and has completed 1,000+ projects; figures are company-published.',
    rofsiaOpportunity: 'Win the mid-market with a clearly bounded starter scope, named project lead and weekly photo updates instead of competing on scale.',
    source: 'https://concordinterior.com',
  },
  {
    name: 'Hive Interiors',
    segment: 'Residential · commercial · retail · hospitality',
    publicStrength: 'Promotes end-to-end turnkey delivery, in-house furniture/cabinetry manufacturing and import/procurement capability.',
    evidence: 'Its website states 28+ years and 1,000+ projects; these are company-published figures.',
    rofsiaOpportunity: 'Differentiate through transparent local-vs-imported material alternatives, approval checkpoints and documented warranty terms.',
    source: 'https://hiveinteriors.com.bd',
  },
  {
    name: 'Interior Studio Ace',
    segment: 'Residential · office · hospitality',
    publicStrength: 'Highlights 3D visualization, custom furniture, budget-conscious choices and a portfolio across several project types.',
    evidence: 'These capabilities and its experience/feedback figures appear on its own website; independently unverified.',
    rofsiaOpportunity: 'Show a measured before/after case study with actual scope, schedule and client-approved photos to make value easier to judge.',
    source: 'https://www.interioracebd.com',
  },
  {
    name: 'Interior Concepts & Design Ltd.',
    segment: 'Home · office · showroom · landscape',
    publicStrength: 'Shows a wide service mix, including furniture, lighting, flooring and showroom/office work, plus a long-running portfolio.',
    evidence: 'Its website reports 500+ projects and 300+ clients; company-reported and not independently audited here.',
    rofsiaOpportunity: 'Package specialist offers by customer job-to-be-done—small-flat storage, kitchen refresh, office fit-out—with clear deliverables.',
    source: 'https://www.interiorconceptsbd.com',
  },
  {
    name: 'Zero Inch Interiors',
    segment: 'Residential · office · hospitality · retail',
    publicStrength: 'Leans into context-sensitive design, local craft, sustainability and made-to-order furniture alongside full-service execution.',
    evidence: 'The company describes its founding in 2009 and its design approach on its official site; scale claims are not used as proof here.',
    rofsiaOpportunity: 'Document practical climate-aware choices—ventilation, low-maintenance finishes and local sourcing—with cost and care notes.',
    source: 'https://zeroinchinteriorsltd.com',
  },
  {
    name: 'Interior Studio',
    segment: 'Residential · office · restaurant · retail',
    publicStrength: 'Presents an end-to-end process, sector variety, project timelines and a portfolio with named use cases.',
    evidence: 'Its website lists 15+ awards and 500+ clients; these remain company-published claims pending independent checks.',
    rofsiaOpportunity: 'Offer an easy project-fit call and a small, visible first milestone so a homeowner can assess the working relationship early.',
    source: 'https://interiorstudiobd.com',
  },
  {
    name: 'CCL Interior Design',
    segment: 'Residential · healthcare · corporate · hospitality',
    publicStrength: 'Shows a broad specialist mix, including healthcare, kitchen, retail and hospitality, with consultation-to-handover steps.',
    evidence: 'Its official site says it has operated since 2001 and serves 800+ clients; company-reported, not independently audited here.',
    rofsiaOpportunity: 'Use tighter qualification and a documented material/specification schedule to reduce scope ambiguity before quoting.',
    source: 'https://cclinterior.com',
  },
  {
    name: 'Dream Touch Architects Ltd.',
    segment: 'Residential · commercial · hospitality · healthcare',
    publicStrength: 'Communicates architect-led design, site supervision, multiple project sectors and post-handover support.',
    evidence: 'Its website describes operations since 2006 and 3,000+ projects; these are company-published claims.',
    rofsiaOpportunity: 'Make response ownership visible: record enquiry owner, next action and due date, then send a human update before the prospect has to ask.',
    source: 'https://dreamtouch.com.bd',
  },
  {
    name: 'SLATE',
    segment: 'Architecture · interiors · feasibility · documentation',
    publicStrength: 'A newer architecture-led studio presents tropical-modern design, feasibility work and construction documentation as part of its offer.',
    evidence: 'Its public site and portfolio describe the practice; do not infer project volume or delivery performance from this profile.',
    rofsiaOpportunity: 'Pair design quality with owner-friendly commercial clarity: itemized estimate, procurement lead times, contingency and sign-off gates.',
    source: 'https://slate-atelier.com',
  },
]
