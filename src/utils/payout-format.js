import { TIME_ZONES } from '@/utils/period'

/** El backend manda la hora de Argentina, sin zona; Argentina no cambia la hora (spec 007 D17). */
const BACKEND_OFFSET = '-03:00'

/**
 * Fecha y hora del backend como instante.
 * @param {string} dateTime AAAA-MM-DD HH:mm:ss
 */
export const parseBackendDateTime = (dateTime) => new Date(`${dateTime.replace(' ', 'T')}${BACKEND_OFFSET}`)

/**
 * Fecha y hora del backend en la zona del país: "23 dic, 10:00" (spec 007 FR-038, spec 008 FR-025).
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
      .formatToParts(parseBackendDateTime(dateTime))
      .map(({ type, value }) => [type, value]),
  )
  return `${parts.day} ${parts.month.replace('.', '')}, ${parts.hour}:${parts.minute}`
}
