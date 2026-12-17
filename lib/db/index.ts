import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL is required to connect to the studio database.')

export const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 30_000 })
export const db = drizzle(pool, { schema })
