<script setup lang="ts">
import type { components } from '~/types/api'
import { AdminApiError, useAdminApi } from '~/composables/useAdminApi'

type MacroCategory = components['schemas']['MacroCategory']

const { request } = useAdminApi()

const items = ref<MacroCategory[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

async function load() {
  loading.value = true
  errorMessage.value = null
  try {
    items.value = await request<MacroCategory[]>('/admin/macro-categories')
  } catch (err: unknown) {
    if (err instanceof AdminApiError) {
      errorMessage.value = err.message
    } else {
      errorMessage.value = 'Erro inesperado ao carregar macrocategorias.'
    }
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="rounded-lg border border-default bg-muted/40 p-5 space-y-4">
    <div class="flex items-center justify-between gap-4">
      <div>
        <h2 class="text-sm font-semibold text-highlighted">
          Macrocategorias (verificação de integração)
        </h2>
        <p class="text-xs text-muted">
          Consome <code class="font-mono">GET /admin/macro-categories</code> via <code class="font-mono">useAdminApi</code>.
        </p>
      </div>
      <UButton
        size="xs"
        color="neutral"
        variant="outline"
        icon="i-lucide-refresh-cw"
        :loading="loading"
        @click="load"
      >
        Atualizar
      </UButton>
    </div>

    <div
      v-if="loading"
      data-testid="macro-loading"
      class="space-y-2"
    >
      <div class="h-8 rounded bg-elevated animate-pulse" />
      <div class="h-8 rounded bg-elevated animate-pulse" />
    </div>

    <div
      v-else-if="errorMessage"
      data-testid="macro-error"
      class="rounded-md border border-error/40 bg-error/10 p-3 flex items-center justify-between gap-3"
    >
      <p class="text-xs text-error">
        {{ errorMessage }}
      </p>
      <UButton
        size="xs"
        color="error"
        variant="soft"
        @click="load"
      >
        Tentar novamente
      </UButton>
    </div>

    <div
      v-else-if="items.length === 0"
      data-testid="macro-empty"
      class="rounded-md border border-dashed border-default p-6 text-center text-xs text-muted"
    >
      Nenhuma macrocategoria encontrada.
    </div>

    <ul
      v-else
      data-testid="macro-list"
      class="grid gap-2 sm:grid-cols-3"
    >
      <li
        v-for="item in items"
        :key="item.code"
        class="rounded-md border border-default bg-default px-3 py-2 flex items-center justify-between gap-2"
      >
        <span class="text-xs font-medium text-highlighted">{{ item.displayName }}</span>
        <span class="font-mono text-[11px] text-dimmed">{{ item.code }}</span>
      </li>
    </ul>
  </section>
</template>
