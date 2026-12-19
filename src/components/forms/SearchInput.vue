<script setup lang="ts">
import { Search } from '@lucide/vue'
import { onBeforeUnmount, ref, watch } from 'vue'

/**
 * Campo de busca com espera: o v-model só é atualizado quando a pessoa para de digitar, para não
 * consultar a API a cada tecla. Se o valor mudar por fora (URL, "Limpar filtros"), o campo segue.
 */
const { delay = 350 } = defineProps<{
  label: string
  placeholder?: string
  delay?: number
}>()

const model = defineModel<string>({ required: true })

const text = ref(model.value)
let timer: ReturnType<typeof setTimeout> | undefined

watch(text, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => (model.value = value), delay)
})

watch(model, (value) => {
  if (value !== text.value.trim()) text.value = value
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="search-input">
    <Search :size="16" class="search-input__icon" aria-hidden="true" />
    <input
      v-model="text"
      type="search"
      class="form-control"
      :placeholder="placeholder"
      :aria-label="label"
    />
  </div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.search-input {
  position: relative;

  .form-control {
    padding-left: 2.25rem;
  }
}

.search-input__icon {
  position: absolute;
  top: 50%;
  left: $space-3;
  color: $color-text-muted;
  transform: translateY(-50%);
}
</style>
