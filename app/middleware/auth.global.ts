import type { components } from '~/types/api'
import { useAdminApi } from '~/composables/useAdminApi'
import { useAdminSession } from '~/composables/useAdminSession'

type Me = components['schemas']['Me']

export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, user, setUser, clearSession } = useAdminSession()

  if (to.path === '/login') {
    if (isAuthenticated.value && user.value?.admin) {
      return navigateTo('/')
    }
    return
  }

  if (!isAuthenticated.value) {
    clearSession()
    return navigateTo('/login')
  }

  if (!user.value) {
    try {
      const { request } = useAdminApi()
      const me = await request<Me>('/me')
      if (!me.admin) {
        clearSession()
        return navigateTo('/login?reason=forbidden')
      }
      setUser(me)
    } catch {
      clearSession()
      return navigateTo('/login')
    }
  }
})
