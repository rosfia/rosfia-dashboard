import { boolean, date, integer, jsonb, numeric, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'

export const leads = pgTable('leads', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  source: text('source').notNull().default('website'),
  medium: text('medium'),
  campaign: text('campaign'),
  projectType: text('project_type'),
  status: text('status').notNull().default('new'),
  estimatedValue: numeric('estimated_value', { precision: 14, scale: 2 }).notNull().default('0'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const clients = pgTable('clients', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  company: text('company'),
  address: text('address'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  clientId: uuid('client_id'),
  name: text('name').notNull(),
  propertyType: text('property_type'),
  neighborhood: text('neighborhood'),
  stage: text('stage').notNull().default('briefing'),
  status: text('status').notNull().default('active'),
  budget: numeric('budget', { precision: 14, scale: 2 }).notNull().default('0'),
  designFee: numeric('design_fee', { precision: 14, scale: 2 }).notNull().default('0'),
  progress: integer('progress').notNull().default(0),
  startDate: date('start_date'),
  dueDate: date('due_date'),
  notes: text('notes'),
  costsConfirmedAt: timestamp('costs_confirmed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const quotes = pgTable('quotes', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  projectId: uuid('project_id'),
  clientId: uuid('client_id'),
  quoteNumber: text('quote_number').notNull(),
  status: text('status').notNull().default('draft'),
  subtotal: numeric('subtotal', { precision: 14, scale: 2 }).notNull().default('0'),
  tax: numeric('tax', { precision: 14, scale: 2 }).notNull().default('0'),
  total: numeric('total', { precision: 14, scale: 2 }).notNull().default('0'),
  validUntil: date('valid_until'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const invoices = pgTable('invoices', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  projectId: uuid('project_id'),
  clientId: uuid('client_id'),
  invoiceNumber: text('invoice_number').notNull(),
  status: text('status').notNull().default('draft'),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull().default('0'),
  paidAmount: numeric('paid_amount', { precision: 14, scale: 2 }).notNull().default('0'),
  issuedAt: date('issued_at'),
  dueAt: date('due_at'),
  paidAt: date('paid_at'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const expenses = pgTable('expenses', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  projectId: uuid('project_id'),
  vendorId: uuid('vendor_id'),
  category: text('category').notNull(),
  description: text('description').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  spentAt: date('spent_at').notNull().defaultNow(),
  billable: boolean('billable').notNull().default(false),
  status: text('status').notNull().default('recorded'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const campaigns = pgTable('campaigns', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  channel: text('channel').notNull(),
  objective: text('objective'),
  status: text('status').notNull().default('draft'),
  budget: numeric('budget', { precision: 14, scale: 2 }).notNull().default('0'),
  spend: numeric('spend', { precision: 14, scale: 2 }).notNull().default('0'),
  startsAt: date('starts_at'),
  endsAt: date('ends_at'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const activities = pgTable('activities', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  leadId: uuid('lead_id'),
  clientId: uuid('client_id'),
  projectId: uuid('project_id'),
  kind: text('kind').notNull(),
  title: text('title').notNull(),
  details: text('details'),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  projectId: uuid('project_id'),
  title: text('title').notNull(),
  description: text('description'),
  status: text('status').notNull().default('todo'),
  priority: text('priority').notNull().default('normal'),
  dueAt: timestamp('due_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const vendors = pgTable('vendors', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  category: text('category'),
  contactName: text('contact_name'),
  email: text('email'),
  phone: text('phone'),
  address: text('address'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const channelPosts = pgTable('channel_posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  campaignId: uuid('campaign_id'),
  platform: text('platform').notNull(),
  content: text('content').notNull(),
  status: text('status').notNull().default('draft'),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const clientFeedback = pgTable('client_feedback', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  clientId: uuid('client_id'),
  projectId: uuid('project_id'),
  rating: integer('rating').notNull(),
  comments: text('comments'),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  invoiceId: uuid('invoice_id').notNull(),
  projectId: uuid('project_id'),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  method: text('method').notNull().default('bank_transfer'),
  reference: text('reference'),
  paidAt: timestamp('paid_at', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const growthTrackingIntegrations = pgTable('growth_tracking_integrations', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  integrationKey: text('integration_key').notNull(),
  label: text('label').notNull(),
  status: text('status').notNull().default('NOT CONNECTED'),
  config: jsonb('config').$type<Record<string, unknown>>().notNull().default({}),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
  lastError: text('last_error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('growth_tracking_integrations_user_key_uq').on(table.userId, table.integrationKey)])

export const growthTrackingChecks = pgTable('growth_tracking_checks', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  checkKey: text('check_key').notNull(),
  label: text('label').notNull(),
  status: text('status').notNull().default('PENDING VALIDATION'),
  note: text('note'),
  checkedAt: timestamp('checked_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('growth_tracking_checks_user_key_uq').on(table.userId, table.checkKey)])

export const growthTrackingEvents = pgTable('growth_tracking_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  eventName: text('event_name').notNull(),
  eventId: text('event_id').notNull(),
  source: text('source'),
  medium: text('medium'),
  campaign: text('campaign'),
  landingPage: text('landing_page'),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
  context: jsonb('context').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('growth_tracking_events_user_event_uq').on(table.userId, table.eventId)])

export const growthRoadmapItems = pgTable('growth_roadmap_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  phase: integer('phase').notNull().default(1),
  status: text('status').notNull().default('planned'),
  owner: text('owner'),
  dueDate: date('due_date'),
  priority: text('priority').notNull().default('normal'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const growthOwnerDecisions = pgTable('growth_owner_decisions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  title: text('title').notNull(),
  rationale: text('rationale'),
  evidenceLabel: text('evidence_label').notNull().default('MANUAL'),
  urgency: text('urgency').notNull().default('normal'),
  status: text('status').notNull().default('open'),
  dueDate: date('due_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const growthCompetitorObservations = pgTable('growth_competitor_observations', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  competitorName: text('competitor_name').notNull(),
  observation: text('observation').notNull(),
  evidenceType: text('evidence_type').notNull().default('owner_observed'),
  sourceUrl: text('source_url'),
  observedOn: date('observed_on').notNull().defaultNow(),
  confidence: text('confidence').notNull().default('unverified'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
