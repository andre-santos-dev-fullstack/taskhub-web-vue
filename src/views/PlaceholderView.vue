<script setup lang="ts">
// Provisória: ocupa as rotas cujas telas ainda não foram implementadas. Cada rota deixa de usá-la
// na etapa indicada, e o arquivo sai quando a última tela entrar (Etapa 6).
import { Construction } from '@lucide/vue'
import { useRoute } from 'vue-router'

import AppEmptyState from '@/components/common/AppEmptyState.vue'

defineProps<{ stage: number }>()

const route = useRoute()
</script>

<template>
  <section>
    <h1 class="mb-4">{{ route.meta.title }}</h1>
    <div class="card">
      <AppEmptyState
        :icon="Construction"
        title="Em construção"
        :description="`Esta tela chega na Etapa ${stage}.`"
      />
    </div>
  </section>
</template>
