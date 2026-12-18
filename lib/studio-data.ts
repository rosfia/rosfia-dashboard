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
      with lead_stats as (
        select
          count(*)::int as "leadCount",
          count(*) filter (where ${leads.status} not in ('won', 'lost'))::int as "openLeads"
        from ${leads}
        where ${leads.userId} = ${userId}
      ), project_stats as (
        select
          count(*)::int as "projectCount",
          count(*) filter (where ${projects.status} = 'active')::int as "activeProjects"
        from ${projects}
        where ${projects.userId} = ${userId}
      ), invoice_stats as (
        select
          coalesce(sum(${invoices.paidAmount}), 0)::numeric as "cashReceived",
          coalesce(sum(greatest(${invoices.amount} - ${invoices.paidAmount}, 0)) filter (where ${invoices.status} not in ('paid', 'cancelled')), 0)::numeric as outstanding,
          count(*) filter (where ${invoices.status} not in ('paid', 'cancelled'))::int as "openInvoiceCount"
        from ${invoices}
        where ${invoices.userId} = ${userId}
      )
      select
        lead_stats."leadCount",
        lead_stats."openLeads",
        project_stats."activeProjects",
        project_stats."projectCount",
        invoice_stats."cashReceived",
        invoice_stats.outstanding,
        invoice_stats."openInvoiceCount",
        (select count(*)::int from ${tasks} where ${tasks.userId} = ${userId} and ${tasks.status} <> 'done') as "openTasks",
        (select coalesce(sum(${expenses.amount}), 0)::numeric from ${expenses} where ${expenses.userId} = ${userId}) as "expenseTotal",
        (select count(*)::int from ${campaigns} where ${campaigns.userId} = ${userId}) as "campaignCount",
        (select count(*)::int from ${vendors} where ${vendors.userId} = ${userId}) as "vendorCount",
        (select count(*)::int from ${clientFeedback} where ${clientFeedback.userId} = ${userId}) as "feedbackCount"
      from lead_stats
      cross join project_stats
      cross join invoice_stats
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
