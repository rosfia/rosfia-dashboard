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
  { key: 'ga4', label: 'Google Analytics 4', detail: 'Sessions, landing pages, and conversion reporting', useCase: 'See which service and portfolio pages bring visitors who go on to submit an interior-design enquiry.' },
  { key: 'google_tag_manager', label: 'Google Tag Manager', detail: 'Tag deployment and consent-aware event routing', useCase: 'Manage approved analytics and advertising tags in one place, and check they fire only on the right pages and consent states.' },
  { key: 'meta_pixel', label: 'Meta Pixel', detail: 'Browser-side Meta event collection', useCase: 'Measure consented visits and enquiry actions from Facebook and Instagram campaigns to support campaign reporting.' },
  { key: 'meta_conversions_api', label: 'Meta Conversions API', detail: 'Server-side Meta conversion delivery and deduplication', useCase: 'Send eligible server-confirmed enquiry or project outcomes to Meta, deduplicated against browser events.' },
  { key: 'google_ads', label: 'Google Ads', detail: 'Campaign identifiers and verified conversion imports', useCase: 'Compare search-ad spend with qualified enquiries and won interior projects after conversion tracking is verified.' },
  { key: 'linkedin_insight', label: 'LinkedIn Insight Tag', detail: 'Professional audience and conversion signals', useCase: 'Understand whether LinkedIn campaigns generate office, commercial, or corporate interior-design enquiries.' },
  { key: 'tiktok_pixel', label: 'TikTok Pixel', detail: 'Browser-side TikTok event collection', useCase: 'Measure consented landing-page and enquiry activity from TikTok creative tests before deciding which concepts to scale.' },
  { key: 'utm_attribution', label: 'UTM attribution', detail: 'First- and last-touch campaign context', useCase: 'Keep campaign, source, and medium attached when a prospect moves from an ad or social post into an enquiry.' },
  { key: 'crm_attribution', label: 'CRM attribution', detail: 'Lead source continuity through the sales pipeline', useCase: 'Carry the original acquisition source from enquiry through consultation, quotation, project win, and collected payment.' },
  { key: 'call_whatsapp', label: 'Call & WhatsApp tracking', detail: 'Click-to-call and WhatsApp enquiry sources', useCase: 'Count contact-button clicks by source without collecting call content or private WhatsApp messages.' },
  { key: 'offline_conversions', label: 'Offline conversions', detail: 'Qualified, won, and paid outcomes linked to campaigns', useCase: 'Connect eligible qualified leads, won projects, and paid invoices back to marketing, using consent-safe identifiers.' },
  { key: 'seo_maps', label: 'SEO & Google Maps', detail: 'Organic discovery and local profile measurement', useCase: 'Track local discovery for interior-design searches and see whether Google Maps visibility leads to calls or enquiries.' },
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
