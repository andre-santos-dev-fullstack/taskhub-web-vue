import type { LocationQueryValue } from 'vue-router'

/** Primeiro valor de um parâmetro da URL (?a=1&a=2 → "1"), ou undefined se ausente ou vazio. */
export function firstQueryValue(
  value: LocationQueryValue | LocationQueryValue[] | undefined,
): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first || undefined
}
