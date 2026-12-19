<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'

import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppTopbar from '@/components/layout/AppTopbar.vue'
import AppUserMenu from '@/components/layout/AppUserMenu.vue'

// Estado local: só este layout abre e fecha o menu no mobile.
const sidebarOpen = ref(false)
const route = useRoute()

watch(
  () => route.fullPath,
  () => (sidebarOpen.value = false),
)

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') sidebarOpen.value = false
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <a href="#main-content" class="visually-hidden-focusable skip-link">Pular para o conteúdo</a>

  <div class="app-shell">
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="app-shell__main">
      <AppTopbar :sidebar-open="sidebarOpen" @toggle-sidebar="sidebarOpen = !sidebarOpen">
        <template #actions>
          <AppUserMenu />
        </template>
      </AppTopbar>

      <main id="main-content" class="app-content" tabindex="-1">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;
@use '@/assets/styles/mixins' as *;

.skip-link:focus {
  position: fixed;
  top: $space-2;
  left: $space-2;
  z-index: $z-toast;
  padding: $space-2 $space-4;
  background: $color-surface;
  border-radius: $radius-md;
  box-shadow: $shadow-md;
}

.app-shell {
  min-height: 100vh;
}

.app-shell__main {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  @include media-up(lg) {
    margin-left: $sidebar-width;
  }
}

.app-content {
  flex: 1;
  width: 100%;
  max-width: $content-max-width;
  padding: $space-6 $space-4 $space-10;
  outline: none;

  @include media-up(md) {
    padding: $space-8 $space-8 $space-12;
  }
}
</style>
