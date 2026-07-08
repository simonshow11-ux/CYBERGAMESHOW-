// Attach the stored Regia JWT to operator-only REST calls (/api/qlab, /api/midi).
// The server gates those routes with requireOperatorAuth (audit 2026-07); the
// token is the same one useRegia stores after /api/regia/auth succeeds.
const TOKEN_KEY = 'cybershow-regia-token'

export function regiaAuthHeaders(): Record<string, string> {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

/**
 * fetch() wrapper that adds the Regia Authorization header. Caller-supplied
 * headers take precedence, so an explicit Content-Type is preserved.
 */
export function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  return fetch(input, {
    ...init,
    headers: { ...regiaAuthHeaders(), ...(init.headers ?? {}) },
  })
}
