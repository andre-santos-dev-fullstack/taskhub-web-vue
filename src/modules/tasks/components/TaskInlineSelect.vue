<script setup lang="ts" generic="V extends string">
import { useId } from 'vue'

import type { SelectOption, Tone } from '@/types/ui'

/**
 * Select compacto em forma de badge, para mudar status ou prioridade direto na linha da tabela.
 * Não altera o valor sozinho: emite `change`, e quem chama aplica depois que a API confirmar.
 */
const props = defineProps<{
  value: V
  options: readonly SelectOption<V>[]
  tone: Tone
  label: string
  disabled?: boolean
  busy?: boolean
  /** Explica por que está desabilitado (ex.: tarefa concluída). */
  disabledReason?: string
}>()

const emit = defineEmits<{ change: [value: V] }>()

const reasonId = useId()

function onChange(event: Event): void {
  const select = event.target as HTMLSelectElement
  const next = select.value as V
  // Volta ao valor atual até a API confirmar; o pai atualiza a linha com a resposta.
  select.value = select.dataset.current ?? next
  if (!props.disabled) emit('change', next)
}

// Bloqueado com aria-disabled (e não disabled) para continuar focável e o leitor de tela anunciar
// o motivo; por isso as interações que abririam a lista são barradas aqui.
function blockWhenDisabled(event: KeyboardEvent | MouseEvent): void {
  if (!props.disabled) return
  if (event instanceof KeyboardEvent && (event.key === 'Tab' || event.key === 'Escape')) return
  event.preventDefault()
}
</script>

<template>
  <span class="inline-select-wrap">
    <select
      class="inline-select"
      :class="[`tone-${tone}`, { 'is-busy': busy, 'is-disabled': disabled }]"
      :value="value"
      :data-current="value"
      :aria-label="label"
      :aria-disabled="disabled || undefined"
      :aria-describedby="disabled && disabledReason ? reasonId : undefined"
      :disabled="busy"
      :title="disabled ? disabledReason : undefined"
      @mousedown="blockWhenDisabled"
      @keydown="blockWhenDisabled"
      @change="onChange"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <span v-if="disabled && disabledReason" :id="reasonId" class="visually-hidden">
      {{ disabledReason }}
    </span>
  </span>
</template>

<style scoped lang="scss">
@use 'sass:list';
@use '@/assets/styles/tokens' as *;

.inline-select {
  padding: 0.125rem 1.5rem 0.125rem 0.625rem;
  font-size: $font-size-xs;
  font-weight: $font-weight-medium;
  line-height: 1.5;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
  background-size: 0.625rem;
  border: $border-width solid transparent;
  border-radius: $radius-pill;
  transition: border-color $transition-fast;

  &:hover:not(:disabled, .is-disabled) {
    border-color: currentColor;
  }

  &:focus-visible {
    outline: none;
    box-shadow: $focus-ring;
  }

  &.is-disabled {
    cursor: not-allowed;
    background-image: none;
    padding-right: 0.625rem;
  }

  &.is-busy {
    cursor: progress;
    opacity: 0.6;
  }
}

@each $name, $pair in $tones {
  .tone-#{$name} {
    color: list.nth($pair, 2);
    background-color: list.nth($pair, 1);
  }
}
</style>
