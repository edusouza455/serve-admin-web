import type { components } from '~/types/api'

type Me = components['schemas']['Me']

const TOKEN_STORAGE_KEY = 'serve_admin_token'
const EXPIRES_AT_STORAGE_KEY = 'serve_admin_expires_at'
export const MAX_ADMIN_SESSION_MS = 8 * 60 * 60 * 1000

export function capSessionExpiresAt(apiExpiresAt?: string | null, now = Date.now()): string {
  const maxAllowed = now + MAX_ADMIN_SESSION_MS
  if (!apiExpiresAt) {
    return new Date(maxAllowed).toISOString()
  }
  const parsed = Date.parse(apiExpiresAt)
  if (Number.isNaN(parsed)) {
    return new Date(maxAllowed).toISOString()
  }
  return new Date(Math.min(parsed, maxAllowed)).toISOString()
}

export function useAdminSession() {
  const token = useState<string | null>('admin-token', () => {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem(TOKEN_STORAGE_KEY)
    }
    return null
  })

  const expiresAt = useState<string | null>('admin-expires-at', () => {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem(EXPIRES_AT_STORAGE_KEY)
    }
    return null
  })

  const user = useState<Me | null>('admin-user', () => null)

  function setSession(newToken: string, apiExpiresAt: string, newUser: Me) {
    const capped = capSessionExpiresAt(apiExpiresAt)
    token.value = newToken
    expiresAt.value = capped
    user.value = newUser
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, newToken)
      sessionStorage.setItem(EXPIRES_AT_STORAGE_KEY, capped)
    }
  }

  function setUser(newUser: Me) {
    user.value = newUser
  }

  function clearSession() {
    token.value = null
    expiresAt.value = null
    user.value = null
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY)
      sessionStorage.removeItem(EXPIRES_AT_STORAGE_KEY)
    }
  }

  const isAuthenticated = computed(() => {
    if (!token.value) {
      return false
    }
    if (expiresAt.value) {
      const exp = Date.parse(expiresAt.value)
      if (!Number.isNaN(exp) && Date.now() >= exp) {
        return false
      }
    }
    return true
  })

  return {
    token: readonly(token),
    expiresAt: readonly(expiresAt),
    user: readonly(user),
    isAuthenticated,
    setSession,
    setUser,
    clearSession
  }
}
