<script setup lang="ts">
const config = useRuntimeConfig()

const modules = [
  { code: 'ADM-001', title: 'Login', description: 'Sessão admin de 8 horas com conta separada do app.' },
  { code: 'ADM-002', title: 'Lista de profissões', description: 'Catálogo com busca, filtros, faixas de preço e status.' },
  { code: 'ADM-003', title: 'Gerir profissões', description: 'Criar, editar, congelar e apagar profissões.' }
]
</script>

<template>
  <div class="space-y-8">
    <header class="space-y-1 border-b border-default pb-5">
      <p class="font-mono text-xs text-muted uppercase tracking-wider">
        ADM-000 · Base do Painel
      </p>
      <h1 class="text-2xl font-bold tracking-tight text-highlighted">
        Visão geral
      </h1>
      <p class="text-sm text-muted">
        Base Nuxt 4 estática configurada com tokens +SERVE e API em
        <code class="font-mono text-xs text-highlighted">{{ config.public.apiBase }}</code>.
      </p>
    </header>

    <section class="grid gap-4 sm:grid-cols-3">
      <div
        v-for="mod in modules"
        :key="mod.code"
        class="rounded-lg border border-default bg-muted/50 p-4 space-y-1.5"
      >
        <span class="font-mono text-xs text-dimmed">{{ mod.code }}</span>
        <h2 class="text-sm font-semibold text-highlighted">
          {{ mod.title }}
        </h2>
        <p class="text-xs leading-relaxed text-muted">
          {{ mod.description }}
        </p>
      </div>
    </section>

    <MacroCategoriesPreview />
  </div>
</template>
