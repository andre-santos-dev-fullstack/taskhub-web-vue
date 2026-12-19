<script setup lang="ts">
// Tela provisória da Etapa 0: confirma que Vue, roteador, Pinia, Bootstrap e a configuração de
// ambiente carregaram. Sai quando o dashboard entrar (Etapa 3).
import { env } from '@/config/env'
</script>

<template>
  <main class="container py-5">
    <h1 class="h3">TaskHub</h1>
    <p class="text-body-secondary mb-1">Estrutura da aplicação carregada.</p>
    <p class="text-body-secondary small mb-0">
      API: <code>{{ env.apiBaseUrl }}</code>
    </p>
  </main>
</template>
