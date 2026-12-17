const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

/** El formato sale del país de los resultados, no del país de la publicación. */
const COUNTRIES = {
  mx: { name: 'México', locale: 'es-MX' },
  ar: { name: 'Argentina', locale: 'es-AR' },
}

/** @typedef {'mx' | 'ar'} Country */

/** @param {Country} country */
export const getCountryName = (country) => COUNTRIES[country].name

/**
 * @param {number} count
 * @param {Country} country
 */
export const formatCount = (count, country) =>
  new Intl.NumberFormat(COUNTRIES[country].locale).format(count)

/**
 * Muestra los centavos solo si existen, para no redondear lo que entrega la API.
 * @param {number} amount
 * @param {{ country: Country, currency: string }} options
 */
export const formatMoney = (amount, { country, currency }) =>
  new Intl.NumberFormat(COUNTRIES[country].locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)

/**
 * @param {number} reservations
 * @param {Country} country
 */
export const formatReservations = (reservations, country) =>
  `${formatCount(reservations, country)} ${reservations === 1 ? 'reserva' : 'reservas'}`

/**
 * Partes de una fecha AAAA-MM-DD. Se lee en UTC para que no se corra un día según la zona horaria.
 * @param {string} date
 * @param {{ locale: string, month: 'long' | 'short' }} options
 */
function getDateParts(date, { locale, month }) {
  const value = new Date(`${date}T00:00:00Z`)
  return {
    day: value.getUTCDate(),
    month: new Intl.DateTimeFormat(locale, { month, timeZone: 'UTC' }).format(value).replace('.', ''),
    year: value.getUTCFullYear(),
  }
}

/** @param {string} text */
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * "Octubre 2026", "Últimos 30 días" o "1 oct – 15 nov 2026".
 * @param {{ type: 'current_month' | 'last_30_days' | 'fixed_range', from: string, to: string }} period
 * @param {Country} country
 */
export function formatPeriod({ type, from, to }, country) {
  const { locale } = COUNTRIES[country]
  if (type === 'last_30_days') return 'Últimos 30 días'
  if (type === 'current_month') {
    const { month, year } = getDateParts(from, { locale, month: 'long' })
    return `${capitalize(month)} ${year}`
  }

  const start = getDateParts(from, { locale, month: 'short' })
  const end = getDateParts(to, { locale, month: 'short' })
  const startYear = start.year === end.year ? '' : ` ${start.year}`
  return `${start.day} ${start.month}${startYear} – ${end.day} ${end.month} ${end.year}`
}

/**
 * "actualizado hace 5 min". Con el reloj del equipo atrasado no muestra tiempos negativos.
 * @param {string} updatedAt
 * @param {number} now
 */
export function formatUpdatedAt(updatedAt, now) {
  const elapsed = now - Date.parse(updatedAt)
  if (elapsed < MINUTE_MS) return 'actualizado hace un momento'
  if (elapsed < HOUR_MS) return `actualizado hace ${Math.floor(elapsed / MINUTE_MS)} min`
  if (elapsed < DAY_MS) return `actualizado hace ${Math.floor(elapsed / HOUR_MS)} h`

  const days = Math.floor(elapsed / DAY_MS)
  return `actualizado hace ${days} ${days === 1 ? 'día' : 'días'}`
}
