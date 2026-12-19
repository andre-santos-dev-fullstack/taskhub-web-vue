import type { IsoDateTime } from '@/types/api'

/**
 * Conversões para o campo `<input type="datetime-local">`, que trabalha com "AAAA-MM-DDTHH:mm" no
 * fuso do navegador e sem fuso no texto. A API recebe e devolve ISO 8601 com fuso.
 */

const pad = (n: number) => String(n).padStart(2, '0')

/** Date → "2026-12-20T18:00" no horário local. */
export function toDateTimeLocal(date: Date): string {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  )
}

/** ISO da API → valor do campo; null vira campo vazio. */
export function isoToDateTimeLocal(value: IsoDateTime | null): string {
  return value ? toDateTimeLocal(new Date(value)) : ''
}

/** Valor do campo → ISO em UTC para a API; campo vazio ou inválido vira null. */
export function dateTimeLocalToIso(value: string): IsoDateTime | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}
