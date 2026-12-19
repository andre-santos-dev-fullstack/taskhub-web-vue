import type { IsoDateTime } from '@/types/api'

const LOCALE = 'pt-BR'

const dateFormatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short' })
const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'short',
  timeStyle: 'short',
})
const relativeFormatter = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })
const numberFormatter = new Intl.NumberFormat(LOCALE)

/** 19/12/2026 */
export function formatDate(value: IsoDateTime): string {
  return dateFormatter.format(new Date(value))
}

/** 19/12/2026, 14:30 */
export function formatDateTime(value: IsoDateTime): string {
  return dateTimeFormatter.format(new Date(value))
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
]

/** "há 3 horas", "ontem", "em 2 dias". Abaixo de um minuto: "agora". */
export function formatRelative(value: IsoDateTime, now: Date = new Date()): string {
  const seconds = (new Date(value).getTime() - now.getTime()) / 1000

  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size) {
      return relativeFormatter.format(Math.round(seconds / size), unit)
    }
  }

  return 'agora'
}
