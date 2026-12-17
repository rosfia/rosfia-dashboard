import { and, desc, eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth/server'
import { db } from '@/lib/db'
import { activities, campaigns, channelPosts, clientFeedback, clients, expenses, invoices, leads, payments, projects, quotes, tasks, vendors } from '@/lib/db/schema'

export async function getStudioSnapshot() {
  const { data: session } = await auth.getSession()
  if (!session?.user) redirect('/auth/sign-in')

  const userId = session.user.id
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

  const openTaskCount = taskRows.filter((task) => task.status !== 'done').length

  return {
    user: { id: userId, name: session.user.name || 'Studio owner', email: session.user.email },
    records: {
      leads: leadRows,
      clients: clientRows,
      projects: projectRows,
      quotes: quoteRows,
      invoices: invoiceRows,
      expenses: expenseRows,
      campaigns: campaignRows,
      activities: activityRows,
      tasks: taskRows,
      vendors: vendorRows,
      channelPosts: postRows,
      feedback: feedbackRows,
      payments: paymentRows,
    },
    summary: {
      activeProjects: projectRows.filter((project) => project.status === 'active').length,
      openLeads: leadRows.filter((lead) => !['won', 'lost'].includes(lead.status)).length,
      cashReceived: invoiceRows.reduce((total, invoice) => total + Number(invoice.paidAmount), 0),
      outstanding: invoiceRows.reduce((total, invoice) => total + Math.max(0, Number(invoice.amount) - Number(invoice.paidAmount)), 0),
      openTasks: openTaskCount,
      projectCount: projectRows.length,
    },
  }
}
