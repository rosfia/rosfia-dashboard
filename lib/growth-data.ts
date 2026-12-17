import { and, desc, eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth/server'
import { db } from '@/lib/db'
import { growthCompetitorObservations, growthOwnerDecisions, growthRoadmapItems, growthTrackingChecks, growthTrackingEvents, growthTrackingIntegrations } from '@/lib/db/schema'

export async function getGrowthSnapshot() {
  const { data: session } = await auth.getSession()
  if (!session?.user) redirect('/auth/sign-in')

  const userId = session.user.id
  const [integrations, checks, events, roadmapItems, decisions, competitorObservations] = await Promise.all([
    db.select().from(growthTrackingIntegrations).where(eq(growthTrackingIntegrations.userId, userId)).orderBy(growthTrackingIntegrations.label),
    db.select().from(growthTrackingChecks).where(eq(growthTrackingChecks.userId, userId)).orderBy(growthTrackingChecks.label),
    db.select().from(growthTrackingEvents).where(eq(growthTrackingEvents.userId, userId)).orderBy(desc(growthTrackingEvents.occurredAt)).limit(100),
    db.select().from(growthRoadmapItems).where(eq(growthRoadmapItems.userId, userId)).orderBy(growthRoadmapItems.phase, growthRoadmapItems.dueDate),
    db.select().from(growthOwnerDecisions).where(eq(growthOwnerDecisions.userId, userId)).orderBy(desc(growthOwnerDecisions.createdAt)),
    db.select().from(growthCompetitorObservations).where(eq(growthCompetitorObservations.userId, userId)).orderBy(desc(growthCompetitorObservations.observedOn)),
  ])

  return { integrations, checks, events, roadmapItems, decisions, competitorObservations }
}
