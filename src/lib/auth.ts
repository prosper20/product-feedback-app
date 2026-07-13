import { auth } from '@clerk/nextjs/server'

/**
 * Server-side auth snapshot for the current request.
 * `isAdmin` is derived from the Clerk session claim `metadata.role`, which
 * requires the session token to expose public metadata (see docs/DEPLOYMENT.md).
 */
export function getAuthState() {
  const { userId, sessionClaims } = auth()
  return {
    userId,
    isAdmin: sessionClaims?.metadata?.role === 'admin',
  }
}
