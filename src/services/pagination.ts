import type { PagedResult } from '@/types/api'

/** Maior página aceita pela API (Paging.MaxPageSize). */
export const MAX_PAGE_SIZE = 100

/**
 * Percorre todas as páginas de uma listagem e devolve os itens juntos. Para agregados que a API
 * não calcula (como os indicadores do dashboard); listagens de tela continuam paginadas.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number, pageSize: number) => Promise<PagedResult<T>>,
): Promise<T[]> {
  const items: T[] = []
  let page = 1
  let result: PagedResult<T>

  do {
    result = await fetchPage(page, MAX_PAGE_SIZE)
    items.push(...result.items)
    page++
  } while (result.hasNextPage)

  return items
}
