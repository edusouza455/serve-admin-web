<template>
  <div class="min-h-screen bg-default text-default flex flex-col">
    <header class="h-14 px-6 flex items-center justify-between border-b border-default">
      <AppLogo />
      <UColorModeButton size="sm" />
    </header>

    <main class="flex-1 flex items-center justify-center p-6">
      <div class="w-full max-w-sm">
        <slot />
      </div>
    </main>
  </div>
</template>
