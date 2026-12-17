'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth/server'
import { db } from '@/lib/db'
import { activities, campaigns, channelPosts, clientFeedback, clients, expenses, invoices, leads, payments, projects, quotes, tasks, vendors } from '@/lib/db/schema'

export type StudioActionState = { ok?: boolean; message?: string; error?: string } | null
export type StudioResource = 'leads' | 'clients' | 'projects' | 'quotes' | 'invoices' | 'expenses' | 'campaigns' | 'tasks' | 'vendors' | 'channelPosts' | 'feedback'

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
        await db.insert(expenses).values({ userId, projectId, vendorId, category: readText(formData, 'category', { required: true, max: 80 })!, description, amount: readMoney(formData, 'amount', true), spentAt: readDate(formData, 'spentAt'), billable: formData.get('billable') === 'on' })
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
