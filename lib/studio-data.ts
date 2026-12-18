import { and, desc, eq, ne, sql } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth/server'
import { db } from '@/lib/db'
import { activities, campaigns, channelPosts, clientFeedback, clients, expenses, invoices, leads, payments, projects, quotes, tasks, vendors } from '@/lib/db/schema'

export async function getStudioSnapshot() {
  const { data: session } = await auth.getSession()
  if (!session?.user) redirect('/auth/sign-in')

  const userId = session.user.id
  const [summaryResult, projectRows, taskRows] = await Promise.all([
    db.execute(sql`
      select
        (select count(*)::int from ${leads} where ${leads.userId} = ${userId}) as "leadCount",
        (select count(*)::int from ${leads} where ${leads.userId} = ${userId} and ${leads.status} not in ('won', 'lost')) as "openLeads",
        (select count(*)::int from ${projects} where ${projects.userId} = ${userId} and ${projects.status} = 'active') as "activeProjects",
        (select count(*)::int from ${projects} where ${projects.userId} = ${userId}) as "projectCount",
        (select coalesce(sum(${invoices.paidAmount}), 0)::numeric from ${invoices} where ${invoices.userId} = ${userId}) as "cashReceived",
        (select coalesce(sum(greatest(${invoices.amount} - ${invoices.paidAmount}, 0)), 0)::numeric from ${invoices} where ${invoices.userId} = ${userId} and ${invoices.status} not in ('paid', 'cancelled')) as outstanding,
        (select count(*)::int from ${invoices} where ${invoices.userId} = ${userId} and ${invoices.status} not in ('paid', 'cancelled')) as "openInvoiceCount",
        (select count(*)::int from ${tasks} where ${tasks.userId} = ${userId} and ${tasks.status} <> 'done') as "openTasks",
        (select coalesce(sum(${expenses.amount}), 0)::numeric from ${expenses} where ${expenses.userId} = ${userId}) as "expenseTotal",
        (select count(*)::int from ${campaigns} where ${campaigns.userId} = ${userId}) as "campaignCount",
        (select count(*)::int from ${vendors} where ${vendors.userId} = ${userId}) as "vendorCount",
        (select count(*)::int from ${clientFeedback} where ${clientFeedback.userId} = ${userId}) as "feedbackCount"
    `),
    db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt)).limit(4),
    db.select().from(tasks).where(and(eq(tasks.userId, userId), ne(tasks.status, 'done'))).orderBy(desc(tasks.createdAt)).limit(4),
  ])

  const summary = summaryResult.rows[0] as Record<string, number | string>

  return {
    user: { id: userId, name: session.user.name || 'Studio owner', email: session.user.email },
    records: {
      leads: [] as (typeof leads.$inferSelect)[],
      clients: [] as (typeof clients.$inferSelect)[],
      projects: projectRows,
      quotes: [] as (typeof quotes.$inferSelect)[],
      invoices: [] as (typeof invoices.$inferSelect)[],
      expenses: [] as (typeof expenses.$inferSelect)[],
      campaigns: [] as (typeof campaigns.$inferSelect)[],
      activities: [] as (typeof activities.$inferSelect)[],
      tasks: taskRows,
      vendors: [] as (typeof vendors.$inferSelect)[],
      channelPosts: [] as (typeof channelPosts.$inferSelect)[],
      feedback: [] as (typeof clientFeedback.$inferSelect)[],
      payments: [] as (typeof payments.$inferSelect)[],
    },
    summary: {
      leadCount: Number(summary.leadCount || 0),
      activeProjects: Number(summary.activeProjects || 0),
      openLeads: Number(summary.openLeads || 0),
      cashReceived: Number(summary.cashReceived || 0),
      outstanding: Number(summary.outstanding || 0),
      openInvoiceCount: Number(summary.openInvoiceCount || 0),
      openTasks: Number(summary.openTasks || 0),
      projectCount: Number(summary.projectCount || 0),
      expenseTotal: Number(summary.expenseTotal || 0),
      campaignCount: Number(summary.campaignCount || 0),
      vendorCount: Number(summary.vendorCount || 0),
      feedbackCount: Number(summary.feedbackCount || 0),
    },
  }
}
