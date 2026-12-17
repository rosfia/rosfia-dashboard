export const TRACKING_STATUSES = [
  'LIVE',
  'MANUAL',
  'DEMO',
  'NOT CONNECTED',
  'SYNC ERROR',
  'PENDING VALIDATION',
] as const

export type TrackingStatus = (typeof TRACKING_STATUSES)[number]
export type EditableTrackingStatus = Exclude<TrackingStatus, 'LIVE'>

export const EDITABLE_TRACKING_STATUSES: EditableTrackingStatus[] = [
  'MANUAL',
  'DEMO',
  'NOT CONNECTED',
  'SYNC ERROR',
  'PENDING VALIDATION',
]

export const trackingModules = [
  {
    key: 'ga4',
    label: 'Google Analytics 4',
    detail: 'Sessions, landing pages, and conversion reporting',
    useCase: 'See which service and portfolio pages bring visitors who go on to submit an interior-design enquiry.',
    explanation: 'GA4 groups website activity into sessions and events. Comparing service-page visits with enquiry submissions helps identify which pages attract useful attention, but this sample is not connected to a GA4 property.',
    demoData: [
      { label: 'Sample sessions', value: '1,240', context: 'Illustrative visits in a sample period' },
      { label: 'Service-page views', value: '386', context: 'Example views of interior-design services' },
      { label: 'Enquiry submissions', value: '18', context: 'Synthetic lead_submit events' },
    ],
  },
  {
    key: 'google_tag_manager',
    label: 'Google Tag Manager',
    detail: 'Tag deployment and consent-aware event routing',
    useCase: 'Manage approved analytics and advertising tags in one place, and check they fire only on the right pages and consent states.',
    explanation: 'GTM is a tag deployment layer rather than an analytics report. A real setup should verify each trigger, consent condition, and destination in Preview before publishing; these sample checks are fictional.',
    demoData: [
      { label: 'Sample tags', value: '6', context: 'Fictional tags in a test container' },
      { label: 'Consent-gated tags', value: '4 / 6', context: 'Example tags waiting for permitted consent' },
      { label: 'QA issues', value: '1', context: 'Synthetic trigger mismatch to review' },
    ],
  },
  {
    key: 'meta_pixel',
    label: 'Meta Pixel',
    detail: 'Browser-side Meta event collection',
    useCase: 'Measure consented visits and enquiry actions from Facebook and Instagram campaigns to support campaign reporting.',
    explanation: 'The browser pixel can report eligible page and enquiry events for campaign measurement. Consent rules and event names must be checked in the real Meta Events Manager; this example is not a platform feed.',
    demoData: [
      { label: 'Sample page views', value: '520', context: 'Synthetic consented browser events' },
      { label: 'Contact events', value: '24', context: 'Example contact_click events' },
      { label: 'Lead events', value: '9', context: 'Fictional lead_submit events' },
    ],
  },
  {
    key: 'meta_conversions_api',
    label: 'Meta Conversions API',
    detail: 'Server-side Meta conversion delivery and deduplication',
    useCase: 'Send eligible server-confirmed enquiry or project outcomes to Meta, deduplicated against browser events.',
    explanation: 'Server-side conversion delivery can complement browser signals when consent and eligibility allow it. Shared event IDs help prevent browser/server duplicates; never send sensitive form contents.',
    demoData: [
      { label: 'Sample server events', value: '14', context: 'Synthetic eligible conversion events' },
      { label: 'Matched browser copies', value: '11', context: 'Example events sharing an event ID' },
      { label: 'Duplicate pairs', value: '11', context: 'Fictional pairs eligible for deduplication' },
    ],
  },
  {
    key: 'google_ads',
    label: 'Google Ads',
    detail: 'Campaign identifiers and verified conversion imports',
    useCase: 'Compare search-ad spend with qualified enquiries and won interior projects after conversion tracking is verified.',
    explanation: 'Ads reporting is useful only when conversion definitions, campaign identifiers, and imported outcomes are validated. The figures shown are invented examples, not spend or results from an Ads account.',
    demoData: [
      { label: 'Sample ad spend', value: '৳18,500', context: 'Illustrative campaign cost' },
      { label: 'Qualified enquiries', value: '7', context: 'Synthetic CRM-qualified leads' },
      { label: 'Won projects', value: '2', context: 'Example outcomes, not verified imports' },
    ],
  },
  {
    key: 'linkedin_insight',
    label: 'LinkedIn Insight Tag',
    detail: 'Professional audience and conversion signals',
    useCase: 'Understand whether LinkedIn campaigns generate office, commercial, or corporate interior-design enquiries.',
    explanation: 'This tag can help evaluate professional-audience campaigns. Segment enquiry outcomes by project type in the CRM and avoid treating small sample sizes as reliable performance evidence.',
    demoData: [
      { label: 'Sample visits', value: '164', context: 'Fictional campaign landing visits' },
      { label: 'Office enquiries', value: '5', context: 'Synthetic commercial-design leads' },
      { label: 'Consultations booked', value: '2', context: 'Illustrative follow-up outcomes' },
    ],
  },
  {
    key: 'tiktok_pixel',
    label: 'TikTok Pixel',
    detail: 'Browser-side TikTok event collection',
    useCase: 'Measure consented landing-page and enquiry activity from TikTok creative tests before deciding which concepts to scale.',
    explanation: 'Use consistent event definitions to compare creative tests, then validate lead quality in the CRM. These sample counts are synthetic and should not be used to make budget decisions.',
    demoData: [
      { label: 'Sample landing visits', value: '730', context: 'Illustrative consented visits' },
      { label: 'Contact clicks', value: '31', context: 'Synthetic contact_click events' },
      { label: 'Enquiries', value: '8', context: 'Fictional lead submissions' },
    ],
  },
  {
    key: 'utm_attribution',
    label: 'UTM attribution',
    detail: 'First- and last-touch campaign context',
    useCase: 'Keep campaign, source, and medium attached when a prospect moves from an ad or social post into an enquiry.',
    explanation: 'UTM parameters describe campaign context, not proof of causality. Preserve the original values on the enquiry record and clearly define whether a report uses first-touch or last-touch attribution.',
    demoData: [
      { label: 'Sample tagged visits', value: '412', context: 'Fictional visits with campaign parameters' },
      { label: 'First-touch records', value: '26', context: 'Example enquiries retaining initial source' },
      { label: 'Missing campaign', value: '3', context: 'Synthetic records to investigate' },
    ],
  },
  {
    key: 'crm_attribution',
    label: 'CRM attribution',
    detail: 'Lead source continuity through the sales pipeline',
    useCase: 'Carry the original acquisition source from enquiry through consultation, quotation, project win, and collected payment.',
    explanation: 'Keeping source fields through each CRM stage lets the studio compare acquisition with real outcomes. Use the same lead or project record and report unknown sources honestly instead of filling gaps with guesses.',
    demoData: [
      { label: 'Sample enquiries', value: '32', context: 'Synthetic attributed CRM records' },
      { label: 'Quotes sent', value: '12', context: 'Illustrative pipeline progression' },
      { label: 'Paid projects', value: '4', context: 'Fictional outcomes linked to a source' },
    ],
  },
  {
    key: 'call_whatsapp',
    label: 'Call & WhatsApp tracking',
    detail: 'Click-to-call and WhatsApp enquiry sources',
    useCase: 'Count contact-button clicks by source without collecting call content or private WhatsApp messages.',
    explanation: 'Measure only the contact action and its permitted campaign context. Do not capture call recordings, phone conversations, message text, or private WhatsApp content in analytics.',
    demoData: [
      { label: 'Phone clicks', value: '17', context: 'Synthetic click-to-call actions' },
      { label: 'WhatsApp clicks', value: '23', context: 'Example outbound button clicks only' },
      { label: 'Private messages stored', value: '0', context: 'Never collect message content' },
    ],
  },
  {
    key: 'offline_conversions',
    label: 'Offline conversions',
    detail: 'Qualified, won, and paid outcomes linked to campaigns',
    useCase: 'Connect eligible qualified leads, won projects, and paid invoices back to marketing, using consent-safe identifiers.',
    explanation: 'Offline outcomes can close the loop between marketing and studio revenue when identifiers are eligible, consented, and matched securely. Validate the exact amount and event before any real import.',
    demoData: [
      { label: 'Qualified leads', value: '9', context: 'Illustrative CRM milestones' },
      { label: 'Projects won', value: '3', context: 'Synthetic offline outcomes' },
      { label: 'Payments matched', value: '2', context: 'Example consent-safe matches' },
    ],
  },
  {
    key: 'seo_maps',
    label: 'SEO & Google Maps',
    detail: 'Organic discovery and local profile measurement',
    useCase: 'Track local discovery for interior-design searches and see whether Google Maps visibility leads to calls or enquiries.',
    explanation: 'Organic search and local-profile reporting help show how prospects discover the studio. Connect real search/profile sources before treating impressions, calls, or direction requests as verified.',
    demoData: [
      { label: 'Sample organic visits', value: '680', context: 'Fictional search landing visits' },
      { label: 'Maps call actions', value: '12', context: 'Illustrative local-profile actions' },
      { label: 'Organic enquiries', value: '15', context: 'Synthetic CRM enquiries' },
    ],
  },
] as const

export const trackingChecks = [
  { key: 'event_taxonomy', label: 'Event taxonomy', detail: 'Names and required fields are consistent across forms.' },
  { key: 'utm_continuity', label: 'UTM continuity', detail: 'Campaign parameters survive the landing-to-enquiry path.' },
  { key: 'ga4_realtime', label: 'GA4 real-time events', detail: 'Test events appear in the intended GA4 property.' },
  { key: 'gtm_preview', label: 'GTM preview', detail: 'Tags fire on the expected routes and consent states.' },
  { key: 'pixel_fires', label: 'Pixel event fires', detail: 'Browser events use the correct pixel and event names.' },
  { key: 'server_deduplication', label: 'Server event deduplication', detail: 'Browser and server copies share a stable event ID.' },
  { key: 'lead_source_mapping', label: 'Lead source mapping', detail: 'Source and campaign values reach the CRM consistently.' },
  { key: 'phone_whatsapp_clicks', label: 'Phone & WhatsApp clicks', detail: 'Contact clicks are measured without recording message content.' },
  { key: 'crm_assignment', label: 'CRM assignment', detail: 'New enquiries have a clear owner and follow-up path.' },
  { key: 'revenue_attribution', label: 'Revenue attribution', detail: 'Won and paid records retain their original campaign context.' },
  { key: 'consent_privacy', label: 'Consent & privacy', detail: 'Tracking respects consent and avoids sensitive form data.' },
  { key: 'sync_freshness', label: 'Sync freshness', detail: 'Connected sources report current data and visible sync errors.' },
] as const

export const TRACKING_EVENT_NAMES = [
  'page_view',
  'view_service',
  'contact_click',
  'whatsapp_click',
  'lead_submit',
  'consultation_booked',
  'quote_sent',
  'project_won',
  'payment_received',
] as const
