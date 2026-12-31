import type { components } from '~/types/api'

type ApiErrorPayload = components['schemas']['ApiError']

export class AdminApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: Record<string, string>
  readonly traceId?: string

  constructor(payload: Partial<ApiErrorPayload>, fallbackStatus = 500) {
    super(payload.message || 'Não foi possível concluir a operação.')
    this.name = 'AdminApiError'
    this.status = payload.status ?? fallbackStatus
    this.code = payload.code ?? 'UNKNOWN_ERROR'
    this.fieldErrors = payload.fieldErrors ?? {}
    this.traceId = payload.traceId
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  query?: Record<string, string | number | boolean | undefined | null>
  body?: unknown
}

function cleanQuery(query?: RequestOptions['query']) {
  if (!query) {
    return undefined
  }
  return Object.fromEntries(
    Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== '')
  )
}

export function useAdminApi() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase
  const { token, clearSession } = useAdminSession()

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {}
    if (token.value) {
      headers.Authorization = `Bearer ${token.value}`
    }

    try {
      return await $fetch<T>(path, {
        baseURL,
        method: options.method ?? 'GET',
        query: cleanQuery(options.query),
        body: options.body as Record<string, unknown> | undefined,
        headers,
        retry: 0
      })
    } catch (err: unknown) {
      const fetchError = err as { statusCode?: number, data?: Partial<ApiErrorPayload> }
      const status = fetchError?.statusCode ?? 500

      if (status === 401 && path !== '/auth/login') {
        clearSession()
        if (import.meta.client || typeof window !== 'undefined') {
          await navigateTo('/login')
        }
      }

      const data = fetchError?.data
      if (data && typeof data === 'object') {
        throw new AdminApiError(data, status)
      }

      throw new AdminApiError({
        status,
        code: status === 0 ? 'NETWORK_ERROR' : 'HTTP_ERROR',
        message: 'Falha de comunicação com o servidor.'
      }, status)
    }
  }

  return { request }
}
