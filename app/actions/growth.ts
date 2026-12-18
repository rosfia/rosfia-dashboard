'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth/server'
import { db } from '@/lib/db'
import { growthCompetitorObservations, growthOwnerDecisions, growthRoadmapItems, growthTrackingChecks, growthTrackingEvents, growthTrackingIntegrations } from '@/lib/db/schema'
import { EDITABLE_TRACKING_STATUSES, TRACKING_EVENT_NAMES, trackingChecks, trackingModules, type EditableTrackingStatus } from '@/lib/growth-catalog'
import { eventGuides } from '@/lib/event-library'

export type GrowthActionState = { ok?: boolean; message?: string; error?: string } | null

async function requireUserId() {
  const { data: session } = await auth.getSession()
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

function readText(formData: FormData, key: string, options: { required?: boolean; max?: number } = {}) {
  const raw = formData.get(key)
  if (typeof raw !== 'string') {
    if (options.required) throw new Error('A required field is missing.')
    return undefined
  }
  const value = raw.trim()
  if (options.required && !value) throw new Error('A required field is missing.')
  if (options.max && value.length > options.max) throw new Error('A field is too long.')
  return value || undefined
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value
}

function containsContactData(value: string) {
  return /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?:\+?\d[\d ().-]{7,}\d)/.test(value)
}

function readStatus(formData: FormData): EditableTrackingStatus {
  const status = readText(formData, 'status', { required: true, max: 32 })
  if (!status || !EDITABLE_TRACKING_STATUSES.includes(status as EditableTrackingStatus)) {
    throw new Error('Choose a supported status. LIVE requires a verified connection.')
  }
  return status as EditableTrackingStatus
}

export async function saveTrackingIntegration(_previous: GrowthActionState, formData: FormData): Promise<GrowthActionState> {
  try {
    const userId = await requireUserId()
    const key = readText(formData, 'integrationKey', { required: true, max: 48 })!
    const module = trackingModules.find((item) => item.key === key)
    if (!module) throw new Error('Choose a supported tracking module.')
    const status = readStatus(formData)

    await db.insert(growthTrackingIntegrations).values({ userId, integrationKey: module.key, label: module.label, status, verifiedAt: null, lastError: null, updatedAt: new Date() }).onConflictDoUpdate({
      target: [growthTrackingIntegrations.userId, growthTrackingIntegrations.integrationKey],
      set: { label: module.label, status, verifiedAt: null, lastError: null, updatedAt: new Date() },
    })
    revalidatePath('/')
    return { ok: true, message: `${module.label} status saved.` }
  } catch (error) {
    console.error('[v0] Tracking integration update failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not save this tracking status.' }
  }
}

export async function saveTrackingCheck(_previous: GrowthActionState, formData: FormData): Promise<GrowthActionState> {
  try {
    const userId = await requireUserId()
    const key = readText(formData, 'checkKey', { required: true, max: 48 })!
    const check = trackingChecks.find((item) => item.key === key)
    if (!check) throw new Error('Choose a supported tracking check.')
    const status = readStatus(formData)
    const note = readText(formData, 'note', { max: 800 })
    if (status === 'MANUAL' && !note) throw new Error('Add a short note describing the manual validation.')

    await db.insert(growthTrackingChecks).values({ userId, checkKey: check.key, label: check.label, status, note, checkedAt: status === 'MANUAL' ? new Date() : null, updatedAt: new Date() }).onConflictDoUpdate({
      target: [growthTrackingChecks.userId, growthTrackingChecks.checkKey],
      set: { label: check.label, status, note, checkedAt: status === 'MANUAL' ? new Date() : null, updatedAt: new Date() },
    })
    revalidatePath('/')
    return { ok: true, message: `${check.label} status saved.` }
  } catch (error) {
    console.error('[v0] Tracking QA update failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not save this QA check.' }
  }
}

export async function addTrackingEvent(_previous: GrowthActionState, formData: FormData): Promise<GrowthActionState> {
  try {
    const userId = await requireUserId()
    const eventName = readText(formData, 'eventName', { required: true, max: 48 })!
    if (!TRACKING_EVENT_NAMES.includes(eventName as (typeof TRACKING_EVENT_NAMES)[number])) throw new Error('Choose a supported event name.')
    const eventGuide = eventGuides.find((guide) => guide.name === eventName)
    if (!eventGuide) throw new Error('Choose a supported event name.')
    const eventId = readText(formData, 'eventId', { required: true, max: 160 })!
    if (!/^[A-Za-z0-9._:-]{8,160}$/.test(eventId)) throw new Error('Use an event ID with 8–160 letters, numbers, dots, underscores, colons, or hyphens.')

    const context = Object.fromEntries(eventGuide.params.flatMap((parameter) => {
      const value = readText(formData, `param:${parameter}`, { max: 120 })
      if (!value) return []
      if (containsContactData(value)) throw new Error('Event parameters cannot contain email addresses or phone numbers.')
      return [[parameter, value]]
    }))
    const source = readText(formData, 'source', { max: 80 })
    const medium = readText(formData, 'medium', { max: 80 })
    const campaign = readText(formData, 'campaign', { max: 120 })
    if ([source, medium, campaign].some((value) => value && containsContactData(value))) throw new Error('Source, medium, and campaign cannot contain email addresses or phone numbers.')
    const landingPage = readText(formData, 'landingPage', { max: 500 })
    if (landingPage && (!landingPage.startsWith('/') || landingPage.startsWith('//') || /[?#\s]/.test(landingPage) || containsContactData(landingPage))) {
      throw new Error('Landing page must be a local path without query parameters or fragments.')
    }

    const [savedEvent] = await db.insert(growthTrackingEvents).values({
      userId,
      eventName,
      eventId,
      source,
      medium,
      campaign,
      landingPage,
      context,
      occurredAt: new Date(),
    }).onConflictDoNothing().returning({ id: growthTrackingEvents.id })
    if (!savedEvent) throw new Error('This event ID was already recorded; the duplicate was ignored.')
    revalidatePath('/')
    return { ok: true, message: 'Event saved to the manual tracking ledger.' }
  } catch (error) {
    console.error('[v0] Tracking event capture failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not record this event.' }
  }
}

export async function addRoadmapItem(_previous: GrowthActionState, formData: FormData): Promise<GrowthActionState> {
  try {
    const userId = await requireUserId()
    const title = readText(formData, 'title', { required: true, max: 160 })!
    const phaseText = readText(formData, 'phase', { required: true, max: 2 })!
    const phase = Number(phaseText)
    if (!Number.isInteger(phase) || phase < 1 || phase > 3) throw new Error('Choose a roadmap phase from 1 to 3.')
    const status = readText(formData, 'status', { required: true, max: 24 })!
    if (!['planned', 'active', 'blocked', 'complete'].includes(status)) throw new Error('Choose a supported roadmap status.')
    const priority = readText(formData, 'priority', { required: true, max: 16 })!
    if (!['low', 'normal', 'high'].includes(priority)) throw new Error('Choose a supported priority.')
    const dueDate = readText(formData, 'dueDate', { max: 10 })
    if (dueDate && !isValidDate(dueDate)) throw new Error('Choose a valid due date.')
    await db.insert(growthRoadmapItems).values({ userId, title, description: readText(formData, 'description', { max: 1200 }), phase, status, owner: readText(formData, 'owner', { max: 120 }), dueDate, priority })
    revalidatePath('/')
    return { ok: true, message: 'Roadmap item added.' }
  } catch (error) {
    console.error('[v0] Roadmap item creation failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not add this roadmap item.' }
  }
}

export async function addOwnerDecision(_previous: GrowthActionState, formData: FormData): Promise<GrowthActionState> {
  try {
    const userId = await requireUserId()
    const title = readText(formData, 'title', { required: true, max: 180 })!
    const urgency = readText(formData, 'urgency', { required: true, max: 16 })!
    if (!['low', 'normal', 'high'].includes(urgency)) throw new Error('Choose a supported urgency.')
    const status = readText(formData, 'status', { required: true, max: 24 })!
    if (!['open', 'in_progress', 'resolved', 'dismissed'].includes(status)) throw new Error('Choose a supported decision status.')
    const dueDate = readText(formData, 'dueDate', { max: 10 })
    if (dueDate && !isValidDate(dueDate)) throw new Error('Choose a valid due date.')
    await db.insert(growthOwnerDecisions).values({ userId, title, rationale: readText(formData, 'rationale', { max: 1200 }), evidenceLabel: 'MANUAL', urgency, status, dueDate })
    revalidatePath('/')
    return { ok: true, message: 'Owner decision added as a manual record.' }
  } catch (error) {
    console.error('[v0] Owner decision creation failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not add this decision.' }
  }
}

export async function addCompetitorObservation(_previous: GrowthActionState, formData: FormData): Promise<GrowthActionState> {
  try {
    const userId = await requireUserId()
    const competitorName = readText(formData, 'competitorName', { required: true, max: 160 })!
    const observation = readText(formData, 'observation', { required: true, max: 1600 })!
    const evidenceType = readText(formData, 'evidenceType', { required: true, max: 32 })!
    if (!['owner_observed', 'public_source', 'estimate'].includes(evidenceType)) throw new Error('Choose a supported evidence type.')
    const confidence = readText(formData, 'confidence', { required: true, max: 24 })!
    if (!['unverified', 'low', 'medium', 'high'].includes(confidence)) throw new Error('Choose a supported confidence level.')
    const observedOn = readText(formData, 'observedOn', { required: true, max: 10 })!
    if (!isValidDate(observedOn)) throw new Error('Choose a valid observation date.')
    const sourceUrl = readText(formData, 'sourceUrl', { max: 500 })
    if (sourceUrl) {
      let parsedUrl: URL
      try { parsedUrl = new URL(sourceUrl) } catch { throw new Error('Enter a valid source URL.') }
      if (!['https:', 'http:'].includes(parsedUrl.protocol)) throw new Error('Source links must use HTTP or HTTPS.')
    }
    await db.insert(growthCompetitorObservations).values({ userId, competitorName, observation, evidenceType, confidence, observedOn, sourceUrl })
    revalidatePath('/')
    return { ok: true, message: 'Competitor observation saved with its evidence label.' }
  } catch (error) {
    console.error('[v0] Competitor observation creation failed:', error instanceof Error ? error.message : 'Unknown error')
    return { error: error instanceof Error && error.message !== 'Unauthorized' ? error.message : 'Could not save this observation.' }
  }
}
