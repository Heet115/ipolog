import { NextRequest } from "next/server"

export interface AuthenticatedUser {
  uid: string
  email?: string
  token: string
}

interface CachedAuth {
  user: Omit<AuthenticatedUser, "token">
  expiresAt: number
}

// In-memory token verification cache (capped at 5 minutes and token JWT exp)
const authCache = new Map<string, CachedAuth>()

function getTokenExpiryMs(idToken: string): number | null {
  try {
    const parts = idToken.split(".")
    if (parts.length !== 3) return null
    const payloadJson = Buffer.from(parts[1], "base64url").toString("utf8")
    const payload = JSON.parse(payloadJson) as { exp?: unknown }
    if (typeof payload.exp === "number" && Number.isFinite(payload.exp)) {
      return payload.exp * 1000
    }
    return null
  } catch {
    return null
  }
}

function getCachedAuth(token: string): AuthenticatedUser | null {
  const cached = authCache.get(token)
  if (!cached) return null
  if (Date.now() >= cached.expiresAt) {
    authCache.delete(token)
    return null
  }
  return { ...cached.user, token }
}

function setCachedAuth(
  token: string,
  user: Omit<AuthenticatedUser, "token">
): void {
  const now = Date.now()
  const jwtExpMs = getTokenExpiryMs(token)
  const ttlCapMs = now + 5 * 60 * 1000
  const expiresAt =
    jwtExpMs !== null ? Math.min(ttlCapMs, jwtExpMs - 5000) : ttlCapMs
  if (expiresAt <= now) return

  if (authCache.size > 1000) {
    const oldestKey = authCache.keys().next().value
    if (oldestKey) authCache.delete(oldestKey)
  }
  authCache.set(token, {
    user,
    expiresAt,
  })
}

/**
 * Verifies a Firebase Auth ID Token sent in the Authorization Bearer header.
 * Uses Google's official Firebase Identity Toolkit REST API endpoint with expiry-aware in-memory caching.
 */
export async function verifyServerAuth(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  const authHeader =
    request.headers.get("authorization") || request.headers.get("Authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const idToken = authHeader.slice(7).trim()
  if (!idToken) {
    return null
  }

  // Check cache first to avoid redundant external network calls
  const cachedUser = getCachedAuth(idToken)
  if (cachedUser) {
    return cachedUser
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  if (!apiKey) {
    console.error("NEXT_PUBLIC_FIREBASE_API_KEY is not configured")
    return null
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(5000),
      }
    )

    if (!res.ok) {
      return null
    }

    const data = await res.json()
    const user = data.users?.[0]
    if (!user?.localId) {
      return null
    }

    const baseUser: Omit<AuthenticatedUser, "token"> = {
      uid: user.localId,
      email: user.email,
    }

    setCachedAuth(idToken, baseUser)
    return { ...baseUser, token: idToken }
  } catch (error) {
    console.error("Server auth verification failed:", error)
    return null
  }
}
