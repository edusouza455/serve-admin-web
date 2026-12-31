<script setup lang="ts">
import type { components } from '~/types/api'
import { AdminApiError, useAdminApi } from '~/composables/useAdminApi'
import { useAdminSession } from '~/composables/useAdminSession'

type AuthResponse = components['schemas']['AuthResponse']

definePageMeta({
  layout: 'auth'
})

const route = useRoute()
const { request } = useAdminApi()
const { setSession } = useAdminSession()

const email = ref('')
const password = ref('')
const loading = ref(false)
const formError = ref<string | null>(
  route.query.reason === 'forbidden'
    ? 'Acesso restrito a contas de administrador.'
    : null
)
const fieldErrors = ref<Record<string, string>>({})

async function handleSubmit() {
  formError.value = null
  fieldErrors.value = {}

  if (!email.value.trim() || !password.value) {
    formError.value = 'Informe e-mail e senha.'
    return
  }

  loading.value = true
  try {
    const res = await request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: {
        email: email.value.trim(),
        password: password.value
      }
    })

    if (!res.user.admin) {
      formError.value = 'Esta conta não tem permissão de administrador.'
      return
    }

    setSession(res.accessToken, res.expiresAt, res.user)
    await navigateTo('/')
  } catch (err: unknown) {
    if (err instanceof AdminApiError) {
      formError.value = err.message
      fieldErrors.value = err.fieldErrors
    } else {
      formError.value = 'Não foi possível entrar. Tente novamente.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="rounded-lg border border-default bg-muted/40 p-6 space-y-6">
    <header class="space-y-1">
      <h1 class="text-xl font-bold tracking-tight text-highlighted">
        Entrar no painel
      </h1>
      <p class="text-xs text-muted">
        Use sua conta exclusiva de administrador. A sessão expira em 8 horas.
      </p>
    </header>

    <div
      v-if="formError"
      data-testid="login-error"
      class="rounded-md border border-error/40 bg-error/10 px-3 py-2.5 text-xs text-error"
    >
      {{ formError }}
    </div>

    <form
      class="space-y-4"
      @submit.prevent="handleSubmit"
    >
      <UFormField
        label="E-mail"
        :error="fieldErrors.email"
      >
        <UInput
          v-model="email"
          type="email"
          autocomplete="email"
          placeholder="admin@servestar.com.br"
          class="w-full"
          :disabled="loading"
        />
      </UFormField>

      <UFormField
        label="Senha"
        :error="fieldErrors.password"
      >
        <UInput
          v-model="password"
          type="password"
          autocomplete="current-password"
          placeholder="••••••••"
          class="w-full"
          :disabled="loading"
        />
      </UFormField>

      <UButton
        type="submit"
        block
        :loading="loading"
        data-testid="login-submit"
      >
        Entrar
      </UButton>
    </form>
  </div>
</template>
