<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed } from 'vue'

import { formatNumber } from '@/utils/format'

/** Paginação a partir dos metadados do PagedResult da API. */
const props = defineProps<{
  pageSize: number
  totalCount: number
  totalPages: number
  disabled?: boolean
}>()

const page = defineModel<number>('page', { required: true })

const range = computed(() => {
  if (props.totalCount === 0) return null
  const start = (page.value - 1) * props.pageSize + 1
  const end = Math.min(page.value * props.pageSize, props.totalCount)
  return `${formatNumber(start)}–${formatNumber(end)} de ${formatNumber(props.totalCount)}`
})

// Primeira, última e até duas vizinhas da atual; os saltos viram reticências.
const pages = computed<(number | 'gap')[]>(() => {
  const total = props.totalPages
  const current = page.value
  const visible = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...visible].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)

  return sorted.flatMap((n, index) => {
    const previous = sorted[index - 1]
    return previous !== undefined && n - previous > 1 ? (['gap', n] as const) : [n]
  })
})

function go(target: number): void {
  if (target >= 1 && target <= props.totalPages && target !== page.value) page.value = target
}
</script>

<template>
  <div class="app-pagination">
    <p v-if="range" class="app-pagination__range" aria-live="polite">{{ range }}</p>

    <nav v-if="totalPages > 1" aria-label="Paginação">
      <ul class="pagination pagination-sm mb-0">
        <li class="page-item" :class="{ disabled: disabled || page <= 1 }">
          <button
            type="button"
            class="page-link"
            aria-label="Página anterior"
            @click="go(page - 1)"
          >
            <ChevronLeft :size="16" />
          </button>
        </li>

        <li
          v-for="(item, index) in pages"
          :key="item === 'gap' ? `gap-${index}` : item"
          class="page-item"
          :class="{ active: item === page, disabled: disabled || item === 'gap' }"
        >
          <span v-if="item === 'gap'" class="page-link" aria-hidden="true">…</span>
          <button
            v-else
            type="button"
            class="page-link"
            :aria-label="`Página ${item}`"
            :aria-current="item === page ? 'page' : undefined"
            @click="go(item)"
          >
            {{ item }}
          </button>
        </li>

        <li class="page-item" :class="{ disabled: disabled || page >= totalPages }">
          <button type="button" class="page-link" aria-label="Próxima página" @click="go(page + 1)">
            <ChevronRight :size="16" />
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
}

.app-pagination__range {
  margin: 0;
  font-size: $font-size-sm;
  color: $color-text-secondary;
}

.page-link {
  display: inline-flex;
  align-items: center;
  min-width: 2rem;
  justify-content: center;
}
</style>
