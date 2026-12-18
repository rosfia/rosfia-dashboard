'use server'

import { and, desc, eq, like, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth/server'
import { db } from '@/lib/db'
import { activities, campaigns, channelPosts, clientFeedback, clients, expenses, growthCompetitorObservations, growthOwnerDecisions, growthRoadmapItems, growthTrackingEvents, invoices, leads, payments, projects, quotes, tasks, vendors } from '@/lib/db/schema'
import type { getStudioSnapshot } from '@/lib/studio-data'

type StudioRecords = Awaited<ReturnType<typeof getStudioSnapshot>>['records']

export type StudioActionState = { ok?: boolean; message?: string; error?: string } | null
export type StudioResource = 'leads' | 'clients' | 'projects' | 'quotes' | 'invoices' | 'expenses' | 'campaigns' | 'tasks' | 'vendors' | 'channelPosts' | 'feedback'

const DEMO_SEED_MARKER = '[ROFSIA_DEMO_SEED_V1]'

export async function seedStudioDemoRecords(_previous: StudioActionState, _formData: FormData): Promise<StudioActionState> {
  try {
    const userId = await requireUserId()
    const now = new Date()
    const date = (offset: number) => new Date(now.getTime() + offset * 86_400_000).toISOString().slice(0, 10)

    await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}), hashtext('rofsia-demo-seed-v1'))`)
      const [existingDemo] = await tx.select({ id: leads.id }).from(leads).where(and(eq(leads.userId, userId), like(leads.notes, `%${DEMO_SEED_MARKER}%`))).limit(1)
      if (existingDemo) throw new Error('Demo records are already in this workspace.')

      const demoClients = await tx.insert(clients).values([
        { userId, name: 'DEMO · Aisha Rahman', email: 'aisha.demo@example.com', phone: '+880 1700-000101', company: 'Sample residence client', notes: `${DEMO_SEED_MARKER} Sample client profile.` },
        { userId, name: 'DEMO · Tanvir Ahmed', email: 'tanvir.demo@example.com', phone: '+880 1700-000202', company: 'Sample apartment client', notes: `${DEMO_SEED_MARKER} Sample client profile.` },
      ]).returning({ id: clients.id })
      const demoProjects = await tx.insert(projects).values([
        { userId, clientId: demoClients[0].id, name: 'DEMO · Dhanmondi family home', propertyType: 'Apartment', neighborhood: 'Dhanmondi', status: 'active', stage: 'design_development', budget: '1250000', designFee: '125000', progress: 42, startDate: date(-14), dueDate: date(45), notes: `${DEMO_SEED_MARKER} Sample project; no real client commitment.` },
        { userId, clientId: demoClients[1].id, name: 'DEMO · Gulshan living space', propertyType: 'Residence', neighborhood: 'Gulshan', status: 'active', stage: 'briefing', budget: '890000', designFee: '89000', progress: 18, startDate: date(-5), dueDate: date(60), notes: `${DEMO_SEED_MARKER} Sample project; no real client commitment.` },
      ]).returning({ id: projects.id })
      const demoCampaigns = await tx.insert(campaigns).values([
        { userId, name: 'DEMO · Dhaka home refresh', channel: 'Instagram', objective: 'Example portfolio enquiries', status: 'active', budget: '12000', spend: '4500', startsAt: date(-10), endsAt: date(20) },
        { userId, name: 'DEMO · Room planning guide', channel: 'Facebook', objective: 'Example consultation interest', status: 'draft', budget: '8000', spend: '0', startsAt: date(2), endsAt: date(32) },
      ]).returning({ id: campaigns.id })
      const demoVendors = await tx.insert(vendors).values([
        { userId, name: 'DEMO · Dhaka Lighting House', category: 'Lighting', contactName: 'Sample contact', phone: '+880 1700-000303', notes: `${DEMO_SEED_MARKER} Sample supplier; not a verified vendor.` },
        { userId, name: 'DEMO · Artisan Woodworks', category: 'Carpentry', contactName: 'Sample contact', phone: '+880 1700-000404', notes: `${DEMO_SEED_MARKER} Sample supplier; not a verified vendor.` },
      ]).returning({ id: vendors.id })
      const demoInvoices = await tx.insert(invoices).values([
        { userId, projectId: demoProjects[0].id, clientId: demoClients[0].id, invoiceNumber: 'DEMO-INV-001', status: 'partial', amount: '125000', paidAmount: '25000', issuedAt: date(-7), dueAt: date(14), notes: `${DEMO_SEED_MARKER} Illustrative invoice only; not payable.` },
        { userId, projectId: demoProjects[1].id, clientId: demoClients[1].id, invoiceNumber: 'DEMO-INV-002', status: 'partial', amount: '89000', paidAmount: '18000', issuedAt: date(-3), dueAt: date(18), notes: `${DEMO_SEED_MARKER} Illustrative invoice only; not payable.` },
      ]).returning({ id: invoices.id })

      await tx.insert(leads).values([
        { userId, name: 'DEMO · Nusrat Jahan', email: 'nusrat.demo@example.com', phone: '+880 1700-000505', source: 'Instagram', medium: 'organic social', campaign: 'DEMO · Dhaka home refresh', projectType: 'Full-home interior', status: 'qualified', estimatedValue: '1450000', notes: `${DEMO_SEED_MARKER} Example enquiry; not a real prospect.` },
        { userId, name: 'DEMO · Farhan Chowdhury', email: 'farhan.demo@example.com', phone: '+880 1700-000606', source: 'Referral', medium: 'word of mouth', campaign: 'DEMO · Room planning guide', projectType: 'Living room design', status: 'contacted', estimatedValue: '620000', notes: `${DEMO_SEED_MARKER} Example enquiry; not a real prospect.` },
      ])
      await tx.insert(quotes).values([
        { userId, projectId: demoProjects[0].id, clientId: demoClients[0].id, quoteNumber: 'DEMO-Q-001', status: 'sent', subtotal: '125000', tax: '0', total: '125000', validUntil: date(21), notes: `${DEMO_SEED_MARKER} Illustrative proposal only.` },
        { userId, projectId: demoProjects[1].id, clientId: demoClients[1].id, quoteNumber: 'DEMO-Q-002', status: 'draft', subtotal: '89000', tax: '0', total: '89000', validUntil: date(28), notes: `${DEMO_SEED_MARKER} Illustrative proposal only.` },
      ])
      await tx.insert(payments).values([
        { userId, invoiceId: demoInvoices[0].id, projectId: demoProjects[0].id, amount: '25000', method: 'bank_transfer', reference: `${DEMO_SEED_MARKER} sample payment`, paidAt: now },
        { userId, invoiceId: demoInvoices[1].id, projectId: demoProjects[1].id, amount: '18000', method: 'mobile_banking', reference: `${DEMO_SEED_MARKER} sample payment`, paidAt: now },
      ])
      await tx.insert(expenses).values([
        { userId, projectId: demoProjects[0].id, vendorId: demoVendors[0].id, category: 'Materials', description: 'DEMO · Pendant light sample', amount: '8500', spentAt: date(-4), billable: true },
        { userId, projectId: demoProjects[1].id, vendorId: demoVendors[1].id, category: 'Materials', description: 'DEMO · Timber finish sample', amount: '12500', spentAt: date(-2), billable: false },
      ])
      await tx.insert(tasks).values([
        { userId, projectId: demoProjects[0].id, title: 'DEMO · Confirm lighting layout', description: `${DEMO_SEED_MARKER} Example studio task.`, priority: 'high', dueAt: new Date(now.getTime() + 2 * 86_400_000) },
        { userId, projectId: demoProjects[1].id, title: 'DEMO · Review material palette', description: `${DEMO_SEED_MARKER} Example studio task.`, priority: 'normal', dueAt: new Date(now.getTime() + 5 * 86_400_000) },
      ])
      await tx.insert(channelPosts).values([
        { userId, campaignId: demoCampaigns[0].id, platform: 'DEMO · Instagram', content: `${DEMO_SEED_MARKER} A sample Dhaka home refresh moodboard caption.`, status: 'draft', scheduledAt: new Date(now.getTime() + 3 * 86_400_000) },
        { userId, campaignId: demoCampaigns[1].id, platform: 'DEMO · Facebook', content: `${DEMO_SEED_MARKER} A sample room-planning guide announcement.`, status: 'draft', scheduledAt: new Date(now.getTime() + 6 * 86_400_000) },
      ])
      await tx.insert(clientFeedback).values([
        { userId, clientId: demoClients[0].id, projectId: demoProjects[0].id, rating: 5, comments: `${DEMO_SEED_MARKER} Sample feedback; not a real testimonial.` },
        { userId, clientId: demoClients[1].id, projectId: demoProjects[1].id, rating: 4, comments: `${DEMO_SEED_MARKER} Sample feedback; not a real testimonial.` },
      ])
      await tx.insert(activities).values([
        { userId, clientId: demoClients[0].id, projectId: demoProjects[0].id, kind: 'project', title: 'DEMO · Project brief reviewed', details: `${DEMO_SEED_MARKER} Sample studio activity.` },
        { userId, clientId: demoClients[1].id, projectId: demoProjects[1].id, kind: 'project', title: 'DEMO · Materials shortlisted', details: `${DEMO_SEED_MARKER} Sample studio activity.` },
      ])
      await tx.insert(growthTrackingEvents).values([
        { userId, eventName: 'lead_submit', eventId: 'DEMO-rofsia-lead-001', source: 'DEMO · Instagram', medium: 'sample', campaign: 'DEMO · Dhaka home refresh', landingPage: '/', context: { demo: true } },
        { userId, eventName: 'consultation_booked', eventId: 'DEMO-rofsia-consult-002', source: 'DEMO · Referral', medium: 'sample', campaign: 'DEMO · Room planning guide', landingPage: '/', context: { demo: true } },
      ])
      await tx.insert(growthRoadmapItems).values([
        { userId, title: 'DEMO · Review enquiry follow-up journey', description: `${DEMO_SEED_MARKER} Example roadmap initiative.`, phase: 1, status: 'planned', owner: 'Demo owner', dueDate: date(14), priority: 'normal' },
        { userId, title: 'DEMO · Refresh portfolio landing page', description: `${DEMO_SEED_MARKER} Example roadmap initiative.`, phase: 2, status: 'planned', owner: 'Demo owner', dueDate: date(40), priority: 'high' },
      ])
      await tx.insert(growthOwnerDecisions).values([
        { userId, title: 'DEMO · Choose a sample campaign focus', rationale: `${DEMO_SEED_MARKER} Example decision; requires owner review.`, evidenceLabel: 'DEMO', urgency: 'normal', status: 'open', dueDate: date(7) },
        { userId, title: 'DEMO · Review consultation booking options', rationale: `${DEMO_SEED_MARKER} Example decision; requires owner review.`, evidenceLabel: 'DEMO', urgency: 'low', status: 'open', dueDate: date(12) },
      ])
      await tx.insert(growthCompetitorObservations).values([
        { userId, competitorName: 'DEMO · Sample local studio A', observation: `${DEMO_SEED_MARKER} Fictional placeholder observation; replace with owner-verified research.`, evidenceType: 'estimate', confidence: 'unverified', observedOn: date(0) },
        { userId, competitorName: 'DEMO · Sample local studio B', observation: `${DEMO_SEED_MARKER} Fictional placeholder observation; replace with owner-verified research.`, evidenceType: 'estimate', confidence: 'unverified', observedOn: date(0) },
      ])
    })

    revalidatePath('/')
    return { ok: true, message: 'Added 2 clearly marked demo records to each studio and growth area.' }
  } catch (error) {
    console.error('[v0] Demo record seeding failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not add demo records.' }
  }
}

async function requireUserId() {
  const { data: session } = await auth.getSession()
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

function readText(formData: FormData, key: string, options: { required?: boolean; max?: number } = {}) {
  const raw = formData.get(key)
  if (raw === null || typeof raw !== 'string') {
    if (options.required) throw new Error('Required field is missing')
    return undefined
  }
  const value = raw.trim()
  if (options.required && !value) throw new Error('Required field is missing')
  if (options.max && value.length > options.max) throw new Error('Field is too long')
  return value || undefined
}

function readMoney(formData: FormData, key: string, required = false) {
  const raw = readText(formData, key, { required, max: 24 })
  if (!raw) return '0.00'
  const amount = Number(raw)
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000_000) throw new Error('Enter a valid non-negative amount')
  return amount.toFixed(2)
}

function readDate(formData: FormData, key: string) {
  const value = readText(formData, key, { max: 10 })
  if (!value) return undefined
  const parsed = new Date(`${value}T00:00:00.000Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) throw new Error('Enter a valid date')
  return value
}

function readDateTime(formData: FormData, key: string) {
  const value = readText(formData, key, { max: 25 })
  if (!value) return undefined
  const parsed = new Date(value)
  if (Number.isNaN(parsed.valueOf())) throw new Error('Enter a valid date and time')
  return parsed
}


function readUuid(formData: FormData, key: string) {
  const value = readText(formData, key, { max: 36 })
  if (!value) return undefined
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) throw new Error('Invalid related record')
  return value
}

function readEmail(formData: FormData) {
  const email = readText(formData, 'email', { max: 254 })
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address')
  return email
}

async function assertOwnedReferences(userId: string, values: { projectId?: string; clientId?: string; vendorId?: string; campaignId?: string }) {
  if (values.projectId) {
    const [record] = await db.select({ id: projects.id }).from(projects).where(and(eq(projects.id, values.projectId), eq(projects.userId, userId))).limit(1)
    if (!record) throw new Error('Related project not found')
  }
  if (values.clientId) {
    const [record] = await db.select({ id: clients.id }).from(clients).where(and(eq(clients.id, values.clientId), eq(clients.userId, userId))).limit(1)
    if (!record) throw new Error('Related client not found')
  }
  if (values.vendorId) {
    const [record] = await db.select({ id: vendors.id }).from(vendors).where(and(eq(vendors.id, values.vendorId), eq(vendors.userId, userId))).limit(1)
    if (!record) throw new Error('Related supplier not found')
  }
  if (values.campaignId) {
    const [record] = await db.select({ id: campaigns.id }).from(campaigns).where(and(eq(campaigns.id, values.campaignId), eq(campaigns.userId, userId))).limit(1)
    if (!record) throw new Error('Related campaign not found')
  }
}

async function writeActivity(userId: string, kind: string, title: string, references: { leadId?: string; clientId?: string; projectId?: string } = {}) {
  await db.insert(activities).values({ userId, kind, title, ...references })
}

export async function createStudioRecord(_previous: StudioActionState, formData: FormData): Promise<StudioActionState> {
  const userId = await requireUserId()
  try {
    const resource = readText(formData, 'resource', { required: true, max: 32 }) as StudioResource
    switch (resource) {
      case 'leads': {
        const name = readText(formData, 'name', { required: true, max: 120 })!
        const [record] = await db.insert(leads).values({ userId, name, email: readEmail(formData), phone: readText(formData, 'phone', { max: 40 }), source: readText(formData, 'source', { max: 80 }) || 'website', medium: readText(formData, 'medium', { max: 80 }), campaign: readText(formData, 'campaign', { max: 120 }), projectType: readText(formData, 'projectType', { max: 100 }), estimatedValue: readMoney(formData, 'estimatedValue'), notes: readText(formData, 'notes', { max: 4000 }) }).returning({ id: leads.id })
        await writeActivity(userId, 'lead', `New enquiry: ${name}`, { leadId: record.id })
        break
      }
      case 'clients': {
        const name = readText(formData, 'name', { required: true, max: 120 })!
        const [record] = await db.insert(clients).values({ userId, name, email: readEmail(formData), phone: readText(formData, 'phone', { max: 40 }), company: readText(formData, 'company', { max: 160 }), address: readText(formData, 'address', { max: 500 }), notes: readText(formData, 'notes', { max: 4000 }) }).returning({ id: clients.id })
        await writeActivity(userId, 'client', `Client added: ${name}`, { clientId: record.id })
        break
      }
      case 'projects': {
        const name = readText(formData, 'name', { required: true, max: 160 })!
        const clientId = readUuid(formData, 'clientId')
        await assertOwnedReferences(userId, { clientId })
        const [record] = await db.insert(projects).values({ userId, name, clientId, propertyType: readText(formData, 'propertyType', { max: 100 }), neighborhood: readText(formData, 'neighborhood', { max: 100 }), budget: readMoney(formData, 'budget'), designFee: readMoney(formData, 'designFee'), startDate: readDate(formData, 'startDate'), dueDate: readDate(formData, 'dueDate'), notes: readText(formData, 'notes', { max: 4000 }) }).returning({ id: projects.id })
        await writeActivity(userId, 'project', `Project started: ${name}`, { projectId: record.id, clientId })
        break
      }
      case 'quotes': {
        const projectId = readUuid(formData, 'projectId')
        const clientId = readUuid(formData, 'clientId')
        await assertOwnedReferences(userId, { projectId, clientId })
        const subtotal = Number(readMoney(formData, 'subtotal', true))
        const tax = Number(readMoney(formData, 'tax'))
        const quoteNumber = `Q-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`
        await db.insert(quotes).values({ userId, projectId, clientId, quoteNumber, subtotal: subtotal.toFixed(2), tax: tax.toFixed(2), total: (subtotal + tax).toFixed(2), validUntil: readDate(formData, 'validUntil'), notes: readText(formData, 'notes', { max: 4000 }) })
        break
      }
      case 'invoices': {
        const projectId = readUuid(formData, 'projectId')
        const clientId = readUuid(formData, 'clientId')
        await assertOwnedReferences(userId, { projectId, clientId })
        const invoiceNumber = `INV-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`
        await db.insert(invoices).values({ userId, projectId, clientId, invoiceNumber, amount: readMoney(formData, 'amount', true), issuedAt: readDate(formData, 'issuedAt'), dueAt: readDate(formData, 'dueAt'), notes: readText(formData, 'notes', { max: 4000 }) })
        break
      }
      case 'expenses': {
        const projectId = readUuid(formData, 'projectId')
        const vendorId = readUuid(formData, 'vendorId')
        await assertOwnedReferences(userId, { projectId, vendorId })
        const description = readText(formData, 'description', { required: true, max: 180 })!
        await db.transaction(async (tx) => {
          await tx.insert(expenses).values({ userId, projectId, vendorId, category: readText(formData, 'category', { required: true, max: 80 })!, description, amount: readMoney(formData, 'amount', true), spentAt: readDate(formData, 'spentAt'), billable: formData.get('billable') === 'on' })
          if (projectId) await tx.update(projects).set({ costsConfirmedAt: null, updatedAt: new Date() }).where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
        })
        break
      }
      case 'campaigns': {
        const name = readText(formData, 'name', { required: true, max: 160 })!
        await db.insert(campaigns).values({ userId, name, channel: readText(formData, 'channel', { required: true, max: 80 })!, objective: readText(formData, 'objective', { max: 300 }), budget: readMoney(formData, 'budget'), spend: readMoney(formData, 'spend'), startsAt: readDate(formData, 'startsAt'), endsAt: readDate(formData, 'endsAt') })
        break
      }
      case 'tasks': {
        const projectId = readUuid(formData, 'projectId')
        await assertOwnedReferences(userId, { projectId })
        const priority = readText(formData, 'priority', { max: 20 }) || 'normal'
        if (!['low', 'normal', 'high', 'urgent'].includes(priority)) throw new Error('Choose a valid task priority')
        await db.insert(tasks).values({ userId, projectId, title: readText(formData, 'title', { required: true, max: 180 })!, description: readText(formData, 'description', { max: 2000 }), priority, dueAt: readDateTime(formData, 'dueAt') })
        break
      }
      case 'vendors': {
        const name = readText(formData, 'name', { required: true, max: 160 })!
        await db.insert(vendors).values({ userId, name, category: readText(formData, 'category', { max: 100 }), contactName: readText(formData, 'contactName', { max: 120 }), email: readEmail(formData), phone: readText(formData, 'phone', { max: 40 }), address: readText(formData, 'address', { max: 500 }), notes: readText(formData, 'notes', { max: 2000 }) })
        break
      }
      case 'channelPosts': {
        const campaignId = readUuid(formData, 'campaignId')
        await assertOwnedReferences(userId, { campaignId })
        await db.insert(channelPosts).values({ userId, campaignId, platform: readText(formData, 'platform', { required: true, max: 80 })!, content: readText(formData, 'content', { required: true, max: 5000 })!, scheduledAt: readDateTime(formData, 'scheduledAt') })
        break
      }
      case 'feedback': {
        const projectId = readUuid(formData, 'projectId')
        const clientId = readUuid(formData, 'clientId')
        await assertOwnedReferences(userId, { projectId, clientId })
        const ratingRaw = readText(formData, 'rating', { required: true, max: 2 })!
        const rating = Number(ratingRaw)
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('Choose a rating from 1 to 5')
        await db.insert(clientFeedback).values({ userId, projectId, clientId, rating, comments: readText(formData, 'comments', { max: 4000 }) })
        break
      }
      default:
        throw new Error('Choose a supported studio area')
    }
    revalidatePath('/')
    return { ok: true, message: 'Saved to your studio.' }
  } catch (error) {
    console.error('[v0] Studio record validation or save failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not save this record. Check your details and try again.' }
  }
}

export async function recordInvoicePayment(_previous: StudioActionState, formData: FormData): Promise<StudioActionState> {
  const userId = await requireUserId()
  try {
    const invoiceId = readUuid(formData, 'invoiceId')
    const amount = Number(readMoney(formData, 'amount', true))
    const method = readText(formData, 'method', { max: 32 }) || 'bank_transfer'
    const reference = readText(formData, 'reference', { max: 160 })
    const allowedMethods = ['cash', 'bank_transfer', 'mobile_banking', 'card', 'cheque', 'other']
    if (!invoiceId || !Number.isFinite(amount) || amount <= 0) throw new Error('Enter a payment amount greater than zero')
    if (!allowedMethods.includes(method)) throw new Error('Choose a valid payment method')

    await db.transaction(async (tx) => {
      const [invoice] = await tx.select().from(invoices).where(and(eq(invoices.id, invoiceId), eq(invoices.userId, userId))).for('update')
      if (!invoice) throw new Error('Invoice not found')
      const balance = Math.max(0, Number(invoice.amount) - Number(invoice.paidAmount))
      if (amount > balance + 0.001) throw new Error('Payment is greater than the remaining invoice balance')
      const paidAmount = Number(invoice.paidAmount) + amount
      const isSettled = paidAmount >= Number(invoice.amount) - 0.001
      await tx.insert(payments).values({ userId, invoiceId, projectId: invoice.projectId, amount: amount.toFixed(2), method, reference, paidAt: new Date() })
      await tx.update(invoices).set({ paidAmount: Math.min(paidAmount, Number(invoice.amount)).toFixed(2), status: isSettled ? 'paid' : 'partial', paidAt: isSettled ? new Date().toISOString().slice(0, 10) : null, updatedAt: new Date() }).where(and(eq(invoices.id, invoiceId), eq(invoices.userId, userId)))
    })

    revalidatePath('/')
    return { ok: true, message: 'Payment added to the invoice ledger.' }
  } catch (error) {
    console.error('[v0] Invoice payment recording failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not record this payment.' }
  }
}

export async function updateProjectCostReview(_previous: StudioActionState, formData: FormData): Promise<StudioActionState> {
  const userId = await requireUserId()
  try {
    const projectId = readUuid(formData, 'projectId')
    const confirmedValue = readText(formData, 'confirmed', { required: true, max: 5 })
    if (!projectId || !['true', 'false'].includes(confirmedValue || '')) throw new Error('Invalid project cost confirmation')
    const costsConfirmedAt = confirmedValue === 'true' ? new Date() : null
    const [updatedProject] = await db.update(projects)
      .set({ costsConfirmedAt, updatedAt: new Date() })
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .returning({ id: projects.id })
    if (!updatedProject) throw new Error('Project not found')
    revalidatePath('/')
    return { ok: true, message: costsConfirmedAt ? 'Project costs confirmed.' : 'Cost review reopened.' }
  } catch (error) {
    console.error('[v0] Project cost review update failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not update this project.' }
  }
}

export async function getStudioSectionRecords(section: string): Promise<Partial<StudioRecords>> {
  const userId = await requireUserId()

  switch (section) {
    case 'leads':
      return { leads: await db.select().from(leads).where(eq(leads.userId, userId)).orderBy(desc(leads.createdAt)).limit(100) }
    case 'clients':
      return { clients: await db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt)).limit(100) }
    case 'projects': {
      const [projectRows, clientRows] = await Promise.all([
        db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(100),
        db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt)).limit(100),
      ])
      return { projects: projectRows, clients: clientRows }
    }
    case 'quotes': {
      const [quoteRows, projectRows, clientRows] = await Promise.all([
        db.select().from(quotes).where(eq(quotes.userId, userId)).orderBy(desc(quotes.createdAt)).limit(100),
        db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(100),
        db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt)).limit(100),
      ])
      return { quotes: quoteRows, projects: projectRows, clients: clientRows }
    }
    case 'invoices': {
      const [invoiceRows, paymentRows, projectRows, clientRows] = await Promise.all([
        db.select().from(invoices).where(eq(invoices.userId, userId)).orderBy(desc(invoices.createdAt)).limit(100),
        db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.paidAt)).limit(500),
        db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(100),
        db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt)).limit(100),
      ])
      return { invoices: invoiceRows, payments: paymentRows, projects: projectRows, clients: clientRows }
    }
    case 'expenses': {
      const [expenseRows, projectRows, vendorRows] = await Promise.all([
        db.select().from(expenses).where(eq(expenses.userId, userId)).orderBy(desc(expenses.spentAt)).limit(100),
        db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(100),
        db.select().from(vendors).where(eq(vendors.userId, userId)).orderBy(desc(vendors.createdAt)).limit(100),
      ])
      return { expenses: expenseRows, projects: projectRows, vendors: vendorRows }
    }
    case 'campaigns':
      return { campaigns: await db.select().from(campaigns).where(eq(campaigns.userId, userId)).orderBy(desc(campaigns.createdAt)).limit(100) }
    case 'tasks': {
      const [taskRows, projectRows] = await Promise.all([
        db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.createdAt)).limit(100),
        db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(100),
      ])
      return { tasks: taskRows, projects: projectRows }
    }
    case 'vendors':
      return { vendors: await db.select().from(vendors).where(eq(vendors.userId, userId)).orderBy(desc(vendors.createdAt)).limit(100) }
    case 'channelPosts': {
      const [postRows, campaignRows] = await Promise.all([
        db.select().from(channelPosts).where(eq(channelPosts.userId, userId)).orderBy(desc(channelPosts.createdAt)).limit(100),
        db.select().from(campaigns).where(eq(campaigns.userId, userId)).orderBy(desc(campaigns.createdAt)).limit(100),
      ])
      return { channelPosts: postRows, campaigns: campaignRows }
    }
    case 'feedback': {
      const [feedbackRows, clientRows, projectRows] = await Promise.all([
        db.select().from(clientFeedback).where(eq(clientFeedback.userId, userId)).orderBy(desc(clientFeedback.receivedAt)).limit(100),
        db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt)).limit(100),
        db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(100),
      ])
      return { feedback: feedbackRows, clients: clientRows, projects: projectRows }
    }
    case 'growth': {
      const [leadRows, clientRows, projectRows, quoteRows, invoiceRows, expenseRows, campaignRows, activityRows, taskRows, vendorRows, postRows, feedbackRows, paymentRows] = await Promise.all([
        db.select().from(leads).where(eq(leads.userId, userId)).orderBy(desc(leads.createdAt)).limit(100),
        db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt)).limit(100),
        db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(100),
        db.select().from(quotes).where(eq(quotes.userId, userId)).orderBy(desc(quotes.createdAt)).limit(100),
        db.select().from(invoices).where(eq(invoices.userId, userId)).orderBy(desc(invoices.createdAt)).limit(100),
        db.select().from(expenses).where(eq(expenses.userId, userId)).orderBy(desc(expenses.spentAt)).limit(100),
        db.select().from(campaigns).where(eq(campaigns.userId, userId)).orderBy(desc(campaigns.createdAt)).limit(100),
        db.select().from(activities).where(eq(activities.userId, userId)).orderBy(desc(activities.occurredAt)).limit(12),
        db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.createdAt)).limit(100),
        db.select().from(vendors).where(eq(vendors.userId, userId)).orderBy(desc(vendors.createdAt)).limit(100),
        db.select().from(channelPosts).where(eq(channelPosts.userId, userId)).orderBy(desc(channelPosts.createdAt)).limit(100),
        db.select().from(clientFeedback).where(eq(clientFeedback.userId, userId)).orderBy(desc(clientFeedback.receivedAt)).limit(100),
        db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.paidAt)).limit(500),
      ])
      return { leads: leadRows, clients: clientRows, projects: projectRows, quotes: quoteRows, invoices: invoiceRows, expenses: expenseRows, campaigns: campaignRows, activities: activityRows, tasks: taskRows, vendors: vendorRows, channelPosts: postRows, feedback: feedbackRows, payments: paymentRows }
    }
    default:
      throw new Error('Invalid studio section')
  }
}

export async function updateStudioStatus(_previous: StudioActionState, formData: FormData): Promise<StudioActionState> {
  const userId = await requireUserId()
  try {
    const resource = readText(formData, 'resource', { required: true, max: 32 })
    const id = readUuid(formData, 'id')
    const status = readText(formData, 'status', { required: true, max: 24 })
    if (!resource || !id || !status) throw new Error('Invalid status update')
    const allowed: Record<string, string[]> = {
      leads: ['new', 'contacted', 'qualified', 'consultation_booked', 'site_visit', 'measurement', 'quotation_sent', 'proposal', 'negotiation', 'won', 'lost'],
      projects: ['active', 'on_hold', 'complete', 'cancelled'],
      invoices: ['draft', 'sent', 'partial', 'overdue', 'cancelled'],
      tasks: ['todo', 'in_progress', 'done'],
      campaigns: ['draft', 'active', 'paused', 'complete'],
      channelPosts: ['draft', 'scheduled', 'published', 'archived'],
      quotes: ['draft', 'sent', 'accepted', 'declined', 'expired'],
    }
    if (!allowed[resource]?.includes(status)) throw new Error('Choose a valid status')
    if (resource === 'leads') await db.update(leads).set({ status, updatedAt: new Date() }).where(and(eq(leads.id, id), eq(leads.userId, userId)))
    else if (resource === 'projects') await db.update(projects).set({ status, updatedAt: new Date() }).where(and(eq(projects.id, id), eq(projects.userId, userId)))
    else if (resource === 'invoices') await db.update(invoices).set({ status, updatedAt: new Date() }).where(and(eq(invoices.id, id), eq(invoices.userId, userId)))
    else if (resource === 'tasks') await db.update(tasks).set({ status, completedAt: status === 'done' ? new Date() : null, updatedAt: new Date() }).where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
    else if (resource === 'campaigns') await db.update(campaigns).set({ status, updatedAt: new Date() }).where(and(eq(campaigns.id, id), eq(campaigns.userId, userId)))
    else if (resource === 'channelPosts') await db.update(channelPosts).set({ status, publishedAt: status === 'published' ? new Date() : null, updatedAt: new Date() }).where(and(eq(channelPosts.id, id), eq(channelPosts.userId, userId)))
    else if (resource === 'quotes') await db.update(quotes).set({ status, updatedAt: new Date() }).where(and(eq(quotes.id, id), eq(quotes.userId, userId)))
    revalidatePath('/')
    return { ok: true, message: 'Status updated.' }
  } catch (error) {
    console.error('[v0] Studio status update failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not update this record.' }
  }
}
