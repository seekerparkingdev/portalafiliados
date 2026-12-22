import { TIME_ZONES } from '@/utils/period'

/** El backend manda la hora de Argentina, sin zona; Argentina no cambia la hora (research D17). */
const BACKEND_OFFSET = '-03:00'

/**
 * Fecha y hora del backend en la zona del país: "23 dic, 10:00" (FR-038).
 * @param {string} dateTime AAAA-MM-DD HH:mm:ss
 * @param {'mx' | 'ar'} country
 */
export function formatDeadline(dateTime, country) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('es-MX', {
      timeZone: TIME_ZONES[country],
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(`${dateTime.replace(' ', 'T')}${BACKEND_OFFSET}`))
      .map(({ type, value }) => [type, value]),
  )
  return `${parts.day} ${parts.month.replace('.', '')}, ${parts.hour}:${parts.minute}`
}
