<script setup lang="ts">
import type { Component } from 'vue'

import type { Tone } from '@/types/ui'
import { formatNumber } from '@/utils/format'

defineProps<{
  label: string
  value: number
  icon: Component
  tone: Tone
}>()
</script>

<template>
  <div class="card stat-card h-100">
    <div class="card-body">
      <span class="stat-card__icon" :class="`tone-${tone}`">
        <component :is="icon" :size="18" aria-hidden="true" />
      </span>
      <p class="stat-card__label">{{ label }}</p>
      <p class="stat-card__value">{{ formatNumber(value) }}</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use 'sass:list';
@use '@/assets/styles/tokens' as *;

.stat-card__icon {
  display: inline-grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  margin-bottom: $space-4;
  border-radius: $radius-md;
}

@each $name, $pair in $tones {
  .tone-#{$name} {
    color: list.nth($pair, 2);
    background: list.nth($pair, 1);
  }
}

.stat-card__label {
  margin-bottom: $space-1;
  font-size: $font-size-sm;
  color: $color-text-secondary;
}

.stat-card__value {
  margin: 0;
  font-size: $font-size-2xl;
  font-weight: $font-weight-semibold;
  line-height: $line-height-tight;
}
</style>
