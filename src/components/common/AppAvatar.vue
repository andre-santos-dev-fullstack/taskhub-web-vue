<script setup lang="ts">
import { computed } from 'vue'

const { name, size = 'sm' } = defineProps<{
  name: string
  size?: 'sm' | 'lg'
}>()

// Primeira letra do primeiro e do último nome: "Ana Maria Souza" → "AS".
const initials = computed(() => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase() || '?'
})
</script>

<template>
  <span class="avatar" :class="`avatar--${size}`" aria-hidden="true">{{ initials }}</span>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.avatar {
  display: inline-grid;
  flex-shrink: 0;
  place-items: center;
  font-weight: $font-weight-semibold;
  color: $teal-700;
  background: $color-secondary-soft;
  border-radius: 50%;

  &--sm {
    width: 2rem;
    height: 2rem;
    font-size: $font-size-xs;
  }

  &--lg {
    width: 4rem;
    height: 4rem;
    font-size: $font-size-xl;
  }
}
</style>
