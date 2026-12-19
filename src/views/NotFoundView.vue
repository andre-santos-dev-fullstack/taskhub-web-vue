<script setup lang="ts">
import { MapPinOff } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import AppEmptyState from '@/components/common/AppEmptyState.vue'
</script>

<template>
  <main class="not-found">
    <div class="card not-found__card">
      <AppEmptyState
        :icon="MapPinOff"
        title="Página não encontrada"
        description="O endereço acessado não existe ou foi alterado."
      >
        <!-- "/" leva ao dashboard com sessão e ao login sem ela (guard). -->
        <RouterLink to="/" class="btn btn-primary btn-sm">Ir para o início</RouterLink>
      </AppEmptyState>
    </div>
  </main>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.not-found {
  display: grid;
  min-height: 100vh;
  padding: $space-4;
  place-items: center;
}

.not-found__card {
  width: 100%;
  max-width: 28rem;
}
</style>
