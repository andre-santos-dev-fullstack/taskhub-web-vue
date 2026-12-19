<script setup lang="ts">
import { ChevronDown, LogOut, UserRound } from '@lucide/vue'
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import AppAvatar from '@/components/common/AppAvatar.vue'
import { useAuthStore } from '@/modules/auth/stores/authStore'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()

const open = ref(false)
const root = useTemplateRef<HTMLElement>('root')
const trigger = useTemplateRef<HTMLButtonElement>('trigger')

async function logout(): Promise<void> {
  open.value = false
  auth.logout()
  toast.info('Você saiu da sua conta.')
  await router.push({ name: 'login' })
}

function onDocumentClick(event: MouseEvent): void {
  if (open.value && !root.value?.contains(event.target as Node)) open.value = false
}

// Esc fecha e devolve o foco ao botão, para quem navega por teclado não perder a posição.
function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !open.value) return
  open.value = false
  trigger.value?.focus()
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div v-if="auth.user" ref="root" class="user-menu">
    <!-- Padrão "disclosure" (botão que mostra/oculta um painel com links), e não role="menu":
         o painel tem cabeçalho e links comuns, navegáveis por Tab. -->
    <button
      ref="trigger"
      type="button"
      class="user-menu__trigger"
      aria-controls="user-menu-panel"
      :aria-expanded="open"
      :aria-label="`Conta de ${auth.user.name}`"
      @click="open = !open"
    >
      <AppAvatar :name="auth.user.name" />
      <span class="user-menu__name d-none d-sm-inline">{{ auth.user.name }}</span>
      <ChevronDown :size="16" aria-hidden="true" />
    </button>

    <div v-if="open" id="user-menu-panel" class="user-menu__dropdown">
      <div class="user-menu__header">
        <p class="user-menu__header-name">{{ auth.user.name }}</p>
        <p class="user-menu__header-email">{{ auth.user.email }}</p>
      </div>

      <RouterLink :to="{ name: 'profile' }" class="user-menu__item" @click="open = false">
        <UserRound :size="16" aria-hidden="true" /> Meu perfil
      </RouterLink>
      <button type="button" class="user-menu__item" @click="logout">
        <LogOut :size="16" aria-hidden="true" /> Sair
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.user-menu {
  position: relative;
}

.user-menu__trigger {
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  padding: $space-1 $space-2 $space-1 $space-1;
  color: $color-text;
  background: none;
  border: $border-width solid transparent;
  border-radius: $radius-pill;
  transition: background-color $transition-fast;

  &:hover,
  &[aria-expanded='true'] {
    background: $gray-100;
  }
}

.user-menu__name {
  max-width: 12rem;
  overflow: hidden;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-menu__dropdown {
  position: absolute;
  top: calc(100% + #{$space-2});
  right: 0;
  z-index: 1030;
  width: 15rem;
  padding: $space-2;
  background: $color-surface;
  border: $border-width solid $color-border;
  border-radius: $radius-lg;
  box-shadow: $shadow-md;
}

.user-menu__header {
  padding: $space-2 $space-3 $space-3;
  margin-bottom: $space-2;
  border-bottom: $border-width solid $color-border;
}

.user-menu__header-name {
  margin: 0;
  overflow: hidden;
  font-weight: $font-weight-semibold;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-menu__header-email {
  margin: 0;
  overflow: hidden;
  font-size: $font-size-sm;
  color: $color-text-secondary;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-menu__item {
  display: flex;
  align-items: center;
  gap: $space-2;
  width: 100%;
  padding: $space-2 $space-3;
  font-size: $font-size-sm;
  color: $color-text;
  text-align: left;
  text-decoration: none;
  background: none;
  border: 0;
  border-radius: $radius-md;

  &:hover {
    text-decoration: none;
    background: $gray-100;
  }
}
</style>
