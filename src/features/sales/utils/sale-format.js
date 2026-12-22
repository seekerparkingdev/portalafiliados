/**
 * Fecha y hora de una reserva como llega: "20 oct 14:02", con el año si no es el actual
 * ("20 oct 2025 14:02") (D10, D18).
 * @param {string} date AAAA-MM-DD HH:mm:ss
 * @param {string} today AAAA-MM-DD, en la zona del país.
 */
export function formatSaleDate(date, today) {
  const [day, time] = date.split(' ')
  // En UTC, para que la zona del equipo no corra el día.
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('es-MX', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' })
      .formatToParts(new Date(`${day}T00:00:00Z`))
      .map(({ type, value }) => [type, value]),
  )
  // Mes corto sin punto, como el diseño.
  const month = parts.month.replace('.', '')
  const year = parts.year === today.slice(0, 4) ? '' : ` ${parts.year}`
  return `${parts.day} ${month}${year} ${time.slice(0, 5)}`
}

/**
 * Número de reserva: "#SK-884120". Sin número, el de la compra, como en el CSV (FR-006).
 * @param {{ id: number, code: string | null }} reservation
 */
export const formatReservationCode = ({ id, code }) => `#${code ?? id}`
