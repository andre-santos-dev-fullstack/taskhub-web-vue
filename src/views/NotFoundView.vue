<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="container py-5 text-center">
    <h1 class="h3">Página não encontrada</h1>
    <p class="text-body-secondary">O endereço acessado não existe.</p>
    <RouterLink to="/" class="btn btn-primary">Voltar ao início</RouterLink>
  </main>
</template>
