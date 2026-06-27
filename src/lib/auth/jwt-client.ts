/**
 * Client-side JWT verification (no server/database access)
 * Use this in client components to verify token expiry
 */

import type { JWTPayload } from 'jose'
import { jwtVerify } from 'jose'
import type { AuthPayload } from '@/types/auth'

function getKey(secret?: string) {
  if (!secret) throw new Error('Missing JWT secret')
  return new TextEncoder().encode(secret)
}

/**
 * Client-side only JWT verification - checks syntax and expiry
 * Does NOT check revocation list (requires server DB access)
 * Use for client-side token expiry checks only
 */
export async function verifyTokenClient(
  token: string,
  opts?: { refresh?: boolean }
): Promise<(JWTPayload & AuthPayload & { type?: string; jti?: string }) | null> {
  try {
    const secret = opts?.refresh
      ? (process.env.NEXT_PUBLIC_JWT_REFRESH_SECRET || process.env.NEXT_PUBLIC_JWT_SECRET)
      : process.env.NEXT_PUBLIC_JWT_SECRET
    
    if (!secret) {
      console.warn('JWT_SECRET not available on client')
      return null
    }
    
    const key = getKey(secret)
    const { payload } = await jwtVerify(token, key)
    return payload as JWTPayload & AuthPayload & { type?: string; jti?: string }
  } catch {
    return null
  }
}

/**
 * Extract JWT payload without verification
 * WARNING: This does NOT verify the signature - use only if you trust the source
 */
export function extractTokenPayload(
  token: string
): (JWTPayload & AuthPayload & { type?: string; jti?: string }) | null {
  try {
    const [, payload] = token.split('.')
    if (!payload) return null
    
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64').toString('utf8')
    )
    return decoded
  } catch {
    return null
  }
}

/**
 * Check if token is expired (based on exp claim only)
 */
export function isTokenExpired(token: string): boolean {
  const payload = extractTokenPayload(token)
  if (!payload?.exp) return true
  
  const exp = typeof payload.exp === 'string' ? parseInt(payload.exp) : payload.exp
  const now = Math.floor(Date.now() / 1000)
  return now >= exp
}
