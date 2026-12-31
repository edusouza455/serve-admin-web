import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminApiError, useAdminApi } from '~/composables/useAdminApi'

const clearSessionMock = vi.fn()
const navigateToMock = vi.fn()
const fetchMock = vi.fn()

vi.stubGlobal('useRuntimeConfig', () => ({
  public: { apiBase: 'http://127.0.0.1:4010' }
}))
vi.stubGlobal('useAdminSession', () => ({
  token: { value: 'jwt-teste' },
  clearSession: clearSessionMock
}))
vi.stubGlobal('navigateTo', navigateToMock)
vi.stubGlobal('$fetch', fetchMock)

describe('useAdminApi', () => {
  beforeEach(() => {
    clearSessionMock.mockReset()
    navigateToMock.mockReset()
    fetchMock.mockReset()
  })

  it('envia Bearer token e query limpa', async () => {
    fetchMock.mockResolvedValueOnce([{ code: 'EVENTOS', displayName: 'Eventos' }])

    const { request } = useAdminApi()
    const res = await request('/admin/macro-categories', {
      query: { q: 'evt', empty: '', omit: undefined }
    })

    expect(res).toHaveLength(1)
    expect(fetchMock).toHaveBeenCalledWith('/admin/macro-categories', expect.objectContaining({
      baseURL: 'http://127.0.0.1:4010',
      method: 'GET',
      query: { q: 'evt' },
      headers: { Authorization: 'Bearer jwt-teste' }
    }))
  })

  it('normaliza ApiError com status, code, message, fieldErrors e traceId', async () => {
    fetchMock.mockRejectedValueOnce({
      statusCode: 400,
      data: {
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Erro de validação.',
        fieldErrors: { minPrice: 'Inválido' },
        traceId: 'trace-123'
      }
    })

    const { request } = useAdminApi()
    await expect(request('/admin/categories', { method: 'POST', body: {} }))
      .rejects.toMatchObject({
        name: 'AdminApiError',
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Erro de validação.',
        fieldErrors: { minPrice: 'Inválido' },
        traceId: 'trace-123'
      })
  })

  it('limpa sessão e redireciona para /login em 401 fora do login', async () => {
    fetchMock.mockRejectedValueOnce({
      statusCode: 401,
      data: { status: 401, code: 'TOKEN_EXPIRED', message: 'Sessão expirada.' }
    })

    const { request } = useAdminApi()
    await expect(request('/admin/users')).rejects.toBeInstanceOf(AdminApiError)
    expect(clearSessionMock).toHaveBeenCalledTimes(1)
    expect(navigateToMock).toHaveBeenCalledWith('/login')
  })

  it('não redireciona para /login quando 401 ocorre no próprio /auth/login', async () => {
    fetchMock.mockRejectedValueOnce({
      statusCode: 401,
      data: { status: 401, code: 'INVALID_CREDENTIALS', message: 'Credenciais inválidas.' }
    })

    const { request } = useAdminApi()
    await expect(request('/auth/login', { method: 'POST', body: {} })).rejects.toBeInstanceOf(AdminApiError)
    expect(clearSessionMock).not.toHaveBeenCalled()
    expect(navigateToMock).not.toHaveBeenCalled()
  })
})
