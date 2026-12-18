import { TIME_ZONES } from '@/utils/period'

/**
 * Fecha y hora de una reserva en la zona del país: "20 oct 14:02", con el año si no es el actual
 * ("20 oct 2025 14:02") (D10).
 * @param {string} createdAt Fecha y hora ISO con zona.
 * @param {'mx' | 'ar'} country
 * @param {string} today AAAA-MM-DD, en la zona del país.
 */
export function formatSaleDate(createdAt, country, today) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('es-MX', {
      timeZone: TIME_ZONES[country],
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(createdAt))
      .map(({ type, value }) => [type, value]),
  )
  // Mes corto sin punto, como el diseño.
  const month = parts.month.replace('.', '')
  const year = parts.year === today.slice(0, 4) ? '' : ` ${parts.year}`
  return `${parts.day} ${month}${year} ${parts.hour}:${parts.minute}`
}
