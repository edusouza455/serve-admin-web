<script setup lang="ts">
import type { components } from '~/types/api'
import { AdminApiError, useAdminApi } from '~/composables/useAdminApi'
import { useAdminSession } from '~/composables/useAdminSession'
import { formatDateTime } from '~/utils/formatters'

type AdminCategory = components['schemas']['AdminCategory']
type AdminUserPage = components['schemas']['AdminUserPage']
type AuditPage = components['schemas']['AuditPage']
type AuditEntry = components['schemas']['AuditEntry']

const { request } = useAdminApi()
const { user } = useAdminSession()

const loading = ref(true)
const errorMessage = ref<string | null>(null)
const categories = ref<AdminCategory[]>([])
const totalUsers = ref(0)
const recentAudits = ref<AuditEntry[]>([])

const activeCategoriesCount = computed(() => categories.value.filter(c => c.active).length)
const frozenCategoriesCount = computed(() => categories.value.filter(c => !c.active).length)
const openRequestsCount = computed(() =>
  categories.value.reduce((acc, c) => acc + c.openRequestsCount, 0)
)

const kpis = computed(() => [
  { label: 'Profissões ativas', value: activeCategoriesCount.value },
  { label: 'Profissões congeladas', value: frozenCategoriesCount.value },
  { label: 'Pedidos abertos', value: openRequestsCount.value },
  { label: 'Usuários cadastrados', value: totalUsers.value }
])

async function loadDashboard() {
  loading.value = true
  errorMessage.value = null
  try {
    const [cats, usersPage, auditPage] = await Promise.all([
      request<AdminCategory[]>('/admin/categories'),
      request<AdminUserPage>('/admin/users', { query: { page: 0, size: 1 } }),
      request<AuditPage>('/admin/audit-log', { query: { page: 0, size: 5 } })
    ])
    categories.value = cats
    totalUsers.value = usersPage.totalElements
    recentAudits.value = auditPage.content
  } catch (err: unknown) {
    errorMessage.value = err instanceof AdminApiError
      ? err.message
      : 'Não foi possível carregar os indicadores.'
  } finally {
    loading.value = false
  }
}

onMounted(loadDashboard)
</script>

<template>
  <div class="space-y-8">
    <header class="space-y-1 border-b border-default pb-5">
      <p class="font-mono text-xs text-muted uppercase tracking-wider">
        Painel Administrativo
      </p>
      <h1 class="text-2xl font-bold tracking-tight text-highlighted">
        Visão geral
      </h1>
      <p class="text-sm text-muted">
        Bem-vindo, {{ user?.name || 'Admin' }}. Resumo operacional em tempo real.
      </p>
    </header>

    <div
      v-if="errorMessage"
      class="rounded-md border border-error/40 bg-error/10 p-3 flex items-center justify-between gap-3"
    >
      <p class="text-xs text-error">
        {{ errorMessage }}
      </p>
      <UButton
        size="xs"
        color="error"
        variant="soft"
        @click="loadDashboard"
      >
        Tentar novamente
      </UButton>
    </div>

    <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="kpi in kpis"
        :key="kpi.label"
        class="rounded-lg border border-default bg-muted/40 p-4 space-y-1"
      >
        <p class="text-xs text-muted">
          {{ kpi.label }}
        </p>
        <div
          v-if="loading"
          class="h-7 w-16 rounded bg-elevated animate-pulse"
        />
        <p
          v-else
          class="text-2xl font-bold tracking-tight text-highlighted tabular-nums"
        >
          {{ kpi.value }}
        </p>
      </div>
    </section>

    <section class="rounded-lg border border-default bg-muted/40 p-5 space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-highlighted">
          Últimas ações no histórico
        </h2>
        <span class="font-mono text-[11px] text-dimmed">Boa Vista</span>
      </div>

      <div
        v-if="loading"
        class="space-y-2"
      >
        <div class="h-8 rounded bg-elevated animate-pulse" />
        <div class="h-8 rounded bg-elevated animate-pulse" />
      </div>

      <p
        v-else-if="recentAudits.length === 0"
        class="text-xs text-muted py-4 text-center"
      >
        Nenhuma ação registrada recentemente.
      </p>

      <ul
        v-else
        class="divide-y divide-default"
      >
        <li
          v-for="entry in recentAudits"
          :key="entry.id"
          class="py-2.5 flex items-center justify-between gap-4 text-xs"
        >
          <div class="min-w-0">
            <span class="font-medium text-highlighted">{{ entry.actorName }}</span>
            <span class="text-muted"> · {{ entry.action }} · </span>
            <span class="text-highlighted">{{ entry.targetLabel }}</span>
          </div>
          <span class="font-mono text-[11px] text-dimmed shrink-0">
            {{ formatDateTime(entry.createdAt) }}
          </span>
        </li>
      </ul>
    </section>

    <MacroCategoriesPreview />
  </div>
</template>
