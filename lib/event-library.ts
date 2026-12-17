import { TRACKING_EVENT_NAMES } from '@/lib/growth-catalog'

export type EventCategory = 'Website' | 'Lead' | 'Engagement' | 'Product' | 'B2B Qualification' | 'Revenue'
type EventName = (typeof TRACKING_EVENT_NAMES)[number]

type EventGuide = {
  name: EventName
  category: EventCategory
  description: string
  trigger: string
  params: string[]
}

export const eventCategories = ['All categories', 'Website', 'Lead', 'Engagement', 'Product', 'B2B Qualification', 'Revenue'] as const

export const eventGuides: EventGuide[] = [
  { name: 'page_view', category: 'Website', description: 'A page route is rendered; honor the selected analytics consent and suppress duplicate SPA route fires.', trigger: 'Fire once after a real page route is rendered, including SPA navigation. Do not fire for a pre-render, hidden tab, or repeated hydration.', params: ['page_path', 'page_title', 'page_group'] },
  { name: 'generate_lead', category: 'Lead', description: 'The server accepts a valid enquiry and creates or matches the CRM lead.', trigger: 'Emit only after the backend validates and accepts an enquiry. A button click or invalid form is not a lead.', params: ['lead_type', 'project_type', 'source'] },
  { name: 'form_start', category: 'Lead', description: 'The visitor first interacts with a specific form; fire once per form session.', trigger: 'Fire on the first meaningful field interaction, once per form session. Never include typed field values.', params: ['form_id', 'form_type'] },
  { name: 'form_submit', category: 'Lead', description: 'The form submit action occurs; treat as a diagnostic step, not a qualified lead or primary conversion.', trigger: 'Fire when a submit attempt is made. Keep this separate from accepted enquiry and qualified-lead conversions.', params: ['form_id', 'form_type'] },
  { name: 'form_success', category: 'Lead', description: 'The backend confirms form acceptance; validation errors and rejected submissions do not qualify.', trigger: 'Fire only after the server confirms the submission was stored or accepted.', params: ['form_id', 'form_type', 'lead_type'] },
  { name: 'request_demo', category: 'Lead', description: 'A valid design consultation or showroom appointment request is accepted and routed to the studio.', trigger: 'Fire after the request is accepted by the server. A calendar open or time-slot click is not a request.', params: ['appointment_type', 'project_type', 'preferred_channel'] },
  { name: 'schedule_demo', category: 'Lead', description: 'A consultation or site-visit time is confirmed; do not fire on calendar open or slot selection.', trigger: 'Fire when the appointment booking is confirmed and saved.', params: ['appointment_type', 'project_type', 'booking_method'] },
  { name: 'request_quote', category: 'Lead', description: 'A valid quotation request is accepted; a quote view or CTA click is not a request.', trigger: 'Fire after the server accepts a request for a project quotation.', params: ['project_type', 'service_line', 'source'] },
  { name: 'contact_sales', category: 'Lead', description: 'A contact request is accepted by the CRM or staffed studio inbox.', trigger: 'Fire after an accepted request reaches the studio team, not when a contact link is merely clicked.', params: ['contact_method', 'project_type'] },
  { name: 'whatsapp_click', category: 'Engagement', description: 'A visitor activates the WhatsApp link; this records click intent, not a delivered or qualified chat.', trigger: 'Fire on activation of the studio WhatsApp link. Never capture message text or infer a conversation.', params: ['placement', 'page_path', 'campaign'] },
  { name: 'call_click', category: 'Engagement', description: 'A visitor activates a telephone link; this does not prove a call connected.', trigger: 'Fire on click-to-call activation only. Do not claim a connected call without telephony confirmation.', params: ['placement', 'page_path', 'campaign'] },
  { name: 'email_click', category: 'Engagement', description: 'A visitor activates a mailto link; this does not prove an email was sent.', trigger: 'Fire on activation of an email link only; do not record the email address or message.', params: ['placement', 'page_path'] },
  { name: 'chat_start', category: 'Engagement', description: 'The visitor explicitly starts a chat; do not capture message text or infer a sales-qualified lead.', trigger: 'Fire when the visitor opens a new chat session intentionally. Never send conversation content.', params: ['channel', 'page_path'] },
  { name: 'download_brochure', category: 'Engagement', description: 'A brochure file response is successfully served, not just a link click.', trigger: 'Fire after the brochure download response succeeds, not when the download link is clicked.', params: ['asset_type', 'project_type', 'page_path'] },
  { name: 'portfolio_view', category: 'Product', description: 'A visitor opens a specific completed interior project in the portfolio.', trigger: 'Fire when a portfolio detail page renders; deduplicate repeated route events.', params: ['portfolio_project_type', 'room_type', 'style_category'] },
  { name: 'service_view', category: 'Product', description: 'A visitor opens a specific interior design service or package detail.', trigger: 'Fire when a service detail view is rendered, not for a generic menu impression.', params: ['service_line', 'project_type', 'page_path'] },
  { name: 'material_guide_view', category: 'Product', description: 'A visitor views a published material or finish guide relevant to a design project.', trigger: 'Fire on a material guide detail view; do not include private project specifications.', params: ['material_category', 'room_type', 'guide_id'] },
  { name: 'design_package_view', category: 'Product', description: 'A visitor views a defined design package, scope, or service tier.', trigger: 'Fire when the package detail is visible to the visitor.', params: ['package_type', 'service_line', 'currency'] },
  { name: 'select_company_size', category: 'B2B Qualification', description: 'A visitor selects an approved organization-size band in a form; never send exact staff rosters.', trigger: 'Fire when a normalized size band is selected, and only when analytics consent allows.', params: ['company_size_band', 'form_id'] },
  { name: 'select_industry', category: 'B2B Qualification', description: 'A visitor selects a normalized industry option.', trigger: 'Fire on selection of an approved industry category, not free-text organization details.', params: ['industry_category', 'form_id'] },
  { name: 'select_business_need', category: 'B2B Qualification', description: 'A visitor selects a predefined business-need category; do not capture free-text sensitive detail.', trigger: 'Fire on a predefined need selection; exclude any free-text response.', params: ['business_need_category', 'project_type'] },
  { name: 'qualified_lead', category: 'B2B Qualification', description: 'A named sales user confirms fit and advances the CRM lifecycle stage.', trigger: 'Emit from the CRM after an authorized owner marks the lead qualified. Do not infer qualification from page activity.', params: ['qualification_type', 'project_type', 'source'] },
  { name: 'sales_opportunity', category: 'B2B Qualification', description: 'A CRM opportunity is created with an approved stage and non-PII opportunity identifier.', trigger: 'Emit after a real opportunity record is created or advanced to the agreed stage.', params: ['opportunity_stage', 'project_type', 'value_band'] },
  { name: 'demo_completed', category: 'Revenue', description: 'The assigned studio owner records a completed consultation, not just a booking.', trigger: 'Emit after the consultation or design presentation is marked completed in the CRM.', params: ['appointment_type', 'project_type', 'owner_role'] },
  { name: 'proposal_sent', category: 'Revenue', description: 'The approved proposal is sent and logged in the CRM.', trigger: 'Emit only after the proposal send is confirmed and recorded.', params: ['project_type', 'service_line', 'value_band'] },
  { name: 'customer_won', category: 'Revenue', description: 'The contract or order is signed or otherwise finance-confirmed as won.', trigger: 'Emit after the authorized owner records a signed contract or finance-confirmed win.', params: ['project_type', 'service_line', 'value_band'] },
  { name: 'purchase', category: 'Revenue', description: 'A finance-confirmed order or payment is recorded; use an idempotent transaction ID.', trigger: 'Emit from the authoritative payment or finance record after confirmation, never from a browser redirect.', params: ['transaction_id', 'currency', 'value'] },
  { name: 'subscription_renewal', category: 'Revenue', description: 'A renewal is confirmed in billing or finance, not when a renewal reminder is sent.', trigger: 'Emit after the renewal is confirmed and recorded by billing or finance.', params: ['transaction_id', 'currency', 'value'] },
  { name: 'upsell', category: 'Revenue', description: 'A signed or paid additional service is confirmed and attached to the existing account.', trigger: 'Emit after an additional service or scope change is signed or finance-confirmed.', params: ['service_line', 'currency', 'value_band'] },
]

export function buildEventSnippet(event: EventGuide) {
  return `window.dataLayer = window.dataLayer || [];\nwindow.dataLayer.push({\n  event: "${event.name}",\n  event_id: "{{canonical_event_id}}",\n  schema_version: "1.0",\n  event_source: "website",\n  event_time: "{{accepted_action_time_iso_utc}}",\n  consent_analytics: "{{analytics_consent_state}}",\n  consent_marketing: "{{marketing_consent_state}}",\n  event_params: {\n${event.params.map((param) => `    ${JSON.stringify(param)}: "{{${param}}}"`).join(',\n')}\n  }\n});`
}
