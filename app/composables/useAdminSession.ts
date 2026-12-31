import type { components } from '~/types/api'

type Me = components['schemas']['Me']

const TOKEN_STORAGE_KEY = 'serve_admin_token'
const EXPIRES_AT_STORAGE_KEY = 'serve_admin_expires_at'

export function useAdminSession() {
  const token = useState<string | null>('admin-token', () => {
    if (import.meta.client) {
      return sessionStorage.getItem(TOKEN_STORAGE_KEY)
    }
    return null
  })

  const expiresAt = useState<string | null>('admin-expires-at', () => {
    if (import.meta.client) {
      return sessionStorage.getItem(EXPIRES_AT_STORAGE_KEY)
    }
    return null
  })

  const user = useState<Me | null>('admin-user', () => null)

  function setSession(newToken: string, newExpiresAt: string, newUser: Me) {
    token.value = newToken
    expiresAt.value = newExpiresAt
    user.value = newUser
    if (import.meta.client) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, newToken)
      sessionStorage.setItem(EXPIRES_AT_STORAGE_KEY, newExpiresAt)
    }
  }

  function clearSession() {
    token.value = null
    expiresAt.value = null
    user.value = null
    if (import.meta.client) {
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
    clearSession
  }
}
