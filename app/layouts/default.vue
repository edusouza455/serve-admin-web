<script setup lang="ts">
import { useAdminSession } from '~/composables/useAdminSession'

const route = useRoute()
const { user, clearSession } = useAdminSession()

const navItems = [
  { label: 'Visão geral', to: '/', icon: 'i-lucide-layout-grid' },
  { label: 'Profissões', to: '/profissoes', icon: 'i-lucide-briefcase' },
  { label: 'Usuários', to: '/usuarios', icon: 'i-lucide-users' },
  { label: 'Histórico', to: '/historico', icon: 'i-lucide-history' }
]

const mobileMenuOpen = ref(false)

function isActive(to: string) {
  if (to === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(to)
}

async function handleLogout() {
  clearSession()
  mobileMenuOpen.value = false
  await navigateTo('/login')
}
</script>

<template>
  <div class="min-h-screen bg-default text-default flex">
    <!-- Sidebar Desktop -->
    <aside class="hidden lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-default bg-muted/40">
      <div class="h-14 px-5 flex items-center border-b border-default">
        <NuxtLink
          to="/"
          class="focus-visible:outline-none"
        >
          <AppLogo />
        </NuxtLink>
      </div>

      <nav class="flex-1 p-3 space-y-1">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors"
          :class="isActive(item.to)
            ? 'bg-elevated text-highlighted border border-default'
            : 'text-muted hover:text-highlighted hover:bg-elevated/50'"
        >
          <UIcon
            :name="item.icon"
            class="size-4 shrink-0"
            :class="isActive(item.to) ? 'text-primary' : 'text-dimmed'"
          />
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div class="p-3 border-t border-default space-y-3">
        <div
          v-if="user"
          class="px-1 flex items-center justify-between gap-2"
        >
          <div class="min-w-0">
            <p class="text-xs font-medium text-highlighted truncate">
              {{ user.name }}
            </p>
            <p class="text-[11px] text-dimmed truncate">
              {{ user.email }}
            </p>
          </div>
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            icon="i-lucide-log-out"
            aria-label="Sair"
            data-testid="logout-button"
            @click="handleLogout"
          />
        </div>

        <div class="px-1 flex items-center justify-between text-xs text-dimmed">
          <span>Fuso: Boa Vista</span>
          <UColorModeButton size="xs" />
        </div>
      </div>
    </aside>

    <!-- Conteúdo Principal -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Topbar Mobile -->
      <header class="lg:hidden h-14 px-4 border-b border-default bg-muted/40 flex items-center justify-between">
        <NuxtLink to="/">
          <AppLogo />
        </NuxtLink>

        <div class="flex items-center gap-1">
          <UColorModeButton size="sm" />
          <UButton
            icon="i-lucide-menu"
            color="neutral"
            variant="ghost"
            aria-label="Abrir menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
          />
        </div>
      </header>

      <!-- Menu Mobile -->
      <nav
        v-if="mobileMenuOpen"
        class="lg:hidden border-b border-default bg-muted p-3 space-y-1"
      >
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium"
          :class="isActive(item.to) ? 'bg-elevated text-highlighted' : 'text-muted'"
          @click="mobileMenuOpen = false"
        >
          <UIcon
            :name="item.icon"
            class="size-4 shrink-0"
          />
          <span>{{ item.label }}</span>
        </NuxtLink>

        <div
          v-if="user"
          class="pt-2 mt-2 border-t border-default flex items-center justify-between px-3 py-1"
        >
          <span class="text-xs text-muted truncate">{{ user.name }}</span>
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            icon="i-lucide-log-out"
            @click="handleLogout"
          >
            Sair
          </UButton>
        </div>
      </nav>

      <main class="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
