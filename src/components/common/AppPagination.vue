<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed } from 'vue'

import { formatNumber } from '@/utils/format'

/**
 * Rodapé das listagens a partir do PagedResult da API: o total de registros de um lado e, do
 * outro, a navegação entre páginas, que só aparece quando há mais de uma.
 */
const props = defineProps<{
  totalCount: number
  totalPages: number
  disabled?: boolean
}>()

const page = defineModel<number>('page', { required: true })

const lastPage = computed(() => Math.max(props.totalPages, 1))

const totalLabel = computed(
  () => `${formatNumber(props.totalCount)} ${props.totalCount === 1 ? 'registro' : 'registros'}`,
)

// Primeira, última e as vizinhas da atual; os saltos viram reticências.
const pages = computed<(number | 'gap')[]>(() => {
  const total = lastPage.value
  const current = page.value
  const visible = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...visible].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)

  return sorted.flatMap((n, index) => {
    const previous = sorted[index - 1]
    return previous !== undefined && n - previous > 1 ? (['gap', n] as const) : [n]
  })
})

function go(target: number): void {
  if (props.disabled || target < 1 || target > lastPage.value || target === page.value) return
  page.value = target
}
</script>

<template>
  <div class="app-pagination">
    <p class="app-pagination__total" aria-live="polite">{{ totalLabel }}</p>

    <nav v-if="totalPages > 1" aria-label="Paginação">
      <ul class="app-pagination__pages">
        <li>
          <button
            type="button"
            class="page-button"
            aria-label="Página anterior"
            :disabled="disabled || page <= 1"
            @click="go(page - 1)"
          >
            <ChevronLeft :size="16" aria-hidden="true" />
          </button>
        </li>

        <li v-for="(item, index) in pages" :key="item === 'gap' ? `gap-${index}` : item">
          <span v-if="item === 'gap'" class="page-gap" aria-hidden="true">…</span>
          <button
            v-else
            type="button"
            class="page-button"
            :class="{ 'is-current': item === page }"
            :aria-label="`Página ${item}`"
            :aria-current="item === page ? 'page' : undefined"
            :disabled="disabled && item !== page"
            @click="go(item)"
          >
            {{ item }}
          </button>
        </li>

        <li>
          <button
            type="button"
            class="page-button"
            aria-label="Próxima página"
            :disabled="disabled || page >= lastPage"
            @click="go(page + 1)"
          >
            <ChevronRight :size="16" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.app-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
  min-height: 2rem;
}

.app-pagination__total {
  margin: 0;
  font-size: $font-size-sm;
  color: $color-text-secondary;
}

.app-pagination__pages {
  display: flex;
  align-items: center;
  gap: $space-1;
  padding: 0;
  margin: 0;
  list-style: none;
}

.page-button {
  display: inline-grid;
  place-items: center;
  min-width: 2rem;
  height: 2rem;
  padding: 0 $space-2;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  color: $color-text-secondary;
  background: transparent;
  border: $border-width solid transparent;
  border-radius: $radius-md;
  transition:
    background-color $transition-fast,
    color $transition-fast;

  &:hover:not(:disabled, .is-current) {
    color: $color-text;
    background: $gray-100;
  }

  &:focus-visible {
    outline: none;
    box-shadow: $focus-ring;
  }

  &:disabled {
    color: $gray-300;
    cursor: not-allowed;
  }

  &.is-current {
    color: $gray-0;
    cursor: default;
    background: $color-primary;
  }
}

.page-gap {
  display: inline-grid;
  place-items: center;
  min-width: 1.5rem;
  color: $color-text-muted;
}
</style>
