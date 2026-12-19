import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { growthCompetitorObservations, growthOwnerDecisions, growthRoadmapItems, growthTrackingChecks, growthTrackingEvents, growthTrackingIntegrations } from '@/lib/db/schema'

export type GrowthDataSection = 'all' | 'initial' | 'roadmap' | 'competitors'

export async function getGrowthSnapshot(userId: string, section: GrowthDataSection = 'all') {
  const shouldLoad = (...sections: GrowthDataSection[]) => section === 'all' || sections.includes(section)
  const [integrations, checks, events, roadmapItems, decisions, competitorObservations] = await Promise.all([
    shouldLoad('initial') ? db.select().from(growthTrackingIntegrations).where(eq(growthTrackingIntegrations.userId, userId)).orderBy(growthTrackingIntegrations.label) : Promise.resolve([]),
    section === 'all' ? db.select().from(growthTrackingChecks).where(eq(growthTrackingChecks.userId, userId)).orderBy(growthTrackingChecks.label) : Promise.resolve([]),
    shouldLoad('initial') ? db.select().from(growthTrackingEvents).where(eq(growthTrackingEvents.userId, userId)).orderBy(desc(growthTrackingEvents.occurredAt)).limit(100) : Promise.resolve([]),
    shouldLoad('roadmap') ? db.select().from(growthRoadmapItems).where(eq(growthRoadmapItems.userId, userId)).orderBy(growthRoadmapItems.phase, growthRoadmapItems.dueDate) : Promise.resolve([]),
    section === 'all' ? db.select().from(growthOwnerDecisions).where(eq(growthOwnerDecisions.userId, userId)).orderBy(desc(growthOwnerDecisions.createdAt)) : Promise.resolve([]),
    shouldLoad('competitors') ? db.select().from(growthCompetitorObservations).where(eq(growthCompetitorObservations.userId, userId)).orderBy(desc(growthCompetitorObservations.observedOn)) : Promise.resolve([]),
  ])

  return { integrations, checks, events, roadmapItems, decisions, competitorObservations }
}
