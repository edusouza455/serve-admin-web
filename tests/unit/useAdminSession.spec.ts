import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, reactive, readonly } from 'vue'
import { capSessionExpiresAt, MAX_ADMIN_SESSION_MS, useAdminSession } from '~/composables/useAdminSession'

const stateStore = reactive<Record<string, unknown>>({})

vi.stubGlobal('useState', <T>(key: string, init: () => T) => {
  if (!(key in stateStore)) {
    stateStore[key] = init()
  }
  return {
    get value() {
      return stateStore[key] as T
    },
    set value(v: T) {
      stateStore[key] = v
    }
  }
})
vi.stubGlobal('computed', computed)
vi.stubGlobal('readonly', readonly)

describe('useAdminSession (8h max e sessionStorage)', () => {
  beforeEach(() => {
    for (const k of Object.keys(stateStore)) {
      Reflect.deleteProperty(stateStore, k)
    }
    sessionStorage.clear()
    localStorage.clear()
  })

  it('limita a expiração da sessão ao máximo de 8 horas', () => {
    const now = Date.parse('2026-12-31T12:00:00.000Z')
    const sevenDaysLater = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString()
    const twoHoursLater = new Date(now + 2 * 60 * 60 * 1000).toISOString()

    expect(capSessionExpiresAt(sevenDaysLater, now)).toBe(new Date(now + MAX_ADMIN_SESSION_MS).toISOString())
    expect(capSessionExpiresAt(twoHoursLater, now)).toBe(twoHoursLater)
  })

  it('salva token apenas em sessionStorage e nunca em localStorage', () => {
    const { setSession, clearSession, isAuthenticated, token } = useAdminSession()
    const future = new Date(Date.now() + 60_000).toISOString()

    setSession('tok-123', future, { id: '1', name: 'Edu', email: 'edu@servestar.com.br', admin: true })

    expect(isAuthenticated.value).toBe(true)
    expect(token.value).toBe('tok-123')
    expect(sessionStorage.getItem('serve_admin_token')).toBe('tok-123')
    expect(localStorage.length).toBe(0)

    clearSession()
    expect(isAuthenticated.value).toBe(false)
    expect(sessionStorage.getItem('serve_admin_token')).toBeNull()
  })

  it('marca sessão como não autenticada quando expiresAt já passou', () => {
    const { setSession, isAuthenticated } = useAdminSession()
    const past = new Date(Date.now() - 1000).toISOString()

    setSession('tok-exp', past, { id: '1', name: 'Edu', email: 'edu@servestar.com.br', admin: true })
    expect(isAuthenticated.value).toBe(false)
  })
})
