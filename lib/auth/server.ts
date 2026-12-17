import { createNeonAuth } from '@neon/auth/next/server'

function requiredEnv(name: 'NEON_AUTH_BASE_URL' | 'NEON_AUTH_COOKIE_SECRET') {
  const value = process.env[name]
  if (!value) throw new Error(`${name} must be configured to use Neon Managed Auth.`)
  return value
}

export const auth = createNeonAuth({
  baseUrl: requiredEnv('NEON_AUTH_BASE_URL'),
  cookies: { secret: requiredEnv('NEON_AUTH_COOKIE_SECRET') },
})
