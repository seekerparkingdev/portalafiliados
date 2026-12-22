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
 * País de unos resultados según su moneda, para cuando la API no envía el país.
 * @param {'MXN' | 'ARS'} currency
 * @returns {Country}
 */
export const getCountryFromCurrency = (currency) => (currency === 'ARS' ? 'ar' : 'mx')

/**
 * @param {number} count
 * @param {Country} country
 */
export const formatCount = (count, country) =>
  new Intl.NumberFormat(COUNTRIES[country].locale).format(count)

/**
 * Muestra los centavos solo si existen, para no redondear lo que entrega la API. Con `cents: 'always'`,
 * siempre con 2 decimales ("$0.00"), como la comisión de cada reserva en Ventas (spec 006 FR-012).
 * @param {number} amount
 * @param {{ country: Country, currency: string, cents?: 'always' }} options
 */
export const formatMoney = (amount, { country, currency, cents }) =>
  new Intl.NumberFormat(COUNTRIES[country].locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: cents === 'always' || !Number.isInteger(amount) ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount)

const MILLION = 1_000_000

/**
 * Monto abreviado desde un millón ("$1.68M"), como el diseño de Resumen de eventos (spec 005 D10);
 * debajo, completo. Quien lo use debe dar el monto completo a lectores de pantalla y en `title`.
 * @param {number} amount
 * @param {{ country: Country, currency: string }} options
 */
export function formatMoneyShort(amount, { country, currency }) {
  if (Math.abs(amount) < MILLION) return formatMoney(amount, { country, currency })
  const compact = new Intl.NumberFormat(COUNTRIES[country].locale, {
    style: 'currency',
    currency,
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 2,
  }).format(amount)
  // `Intl` separa el sufijo con un espacio ("$1.68 M"); el diseño lo muestra junto ("$1.68M").
  return compact.replace(/\s/g, '')
}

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

/**
 * @param {number} value 0.09 es 9 %.
 * @param {Country} country
 */
export const formatPercent = (value, country) =>
  new Intl.NumberFormat(COUNTRIES[country].locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value)

/**
 * Descuento para el cliente: "10%" o "$50". Nunca la comisión.
 * @param {{ type: 'percentage' | 'fixed' | 'amount', value: number }} discount `value` 10 es 10 %. `fixed` es el
 *   nombre del backend; `amount`, el de los mocks de Mis links hasta que se conecte.
 * @param {{ country: Country, currency: string }} options
 */
export const formatDiscount = ({ type, value }, { country, currency }) =>
  type === 'percentage' ? formatPercent(value / 100, country) : formatMoney(value, { country, currency })

/**
 * Variación con signo: "+12%", "−3%".
 * @param {number} value 0.12 es +12 %.
 * @param {Country} country
 */
export const formatChange = (value, country) =>
  new Intl.NumberFormat(COUNTRIES[country].locale, {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  })
    .format(value)
    .replace('-', '−')

/** @param {string} text */
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * "Octubre 2026", "Últimos 30 días" o "1 oct – 15 nov 2026".
 * @param {{ type: 'current_month' | 'last_30_days' | 'fixed', date_from: string, date_to: string }} period
 * @param {Country} country
 */
export function formatPeriod({ type, date_from: from, date_to: to }, country) {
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
 * @param {string | number} updatedAt Fecha ISO con zona horaria o milisegundos.
 * @param {number} now
 */
export function formatUpdatedAt(updatedAt, now) {
  const elapsed = now - (typeof updatedAt === 'number' ? updatedAt : Date.parse(updatedAt))
  if (elapsed < MINUTE_MS) return 'actualizado hace un momento'
  if (elapsed < HOUR_MS) return `actualizado hace ${Math.floor(elapsed / MINUTE_MS)} min`
  if (elapsed < DAY_MS) return `actualizado hace ${Math.floor(elapsed / HOUR_MS)} h`

  const days = Math.floor(elapsed / DAY_MS)
  return `actualizado hace ${days} ${days === 1 ? 'día' : 'días'}`
}

/**
 * "17 ago".
 * @param {string} date
 * @param {Country} country
 */
export function formatDay(date, country) {
  const { day, month } = getDateParts(date, { locale: COUNTRIES[country].locale, month: 'short' })
  return `${day} ${month}`
}

/**
 * Número de semana ISO: "S34".
 * @param {string} date
 */
export function formatWeekNumber(date) {
  const thursday = new Date(`${date}T00:00:00Z`)
  // La semana pertenece al año de su jueves.
  thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7))
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1)
  return `S${Math.ceil(((thursday.getTime() - yearStart) / DAY_MS + 1) / 7)}`
}

/**
 * "Ago".
 * @param {string} date
 * @param {Country} country
 */
export const formatShortMonth = (date, country) =>
  capitalize(getDateParts(date, { locale: COUNTRIES[country].locale, month: 'short' }).month)

/**
 * "Agosto 2026".
 * @param {string} date
 * @param {Country} country
 */
export function formatMonthAndYear(date, country) {
  const { month, year } = getDateParts(date, { locale: COUNTRIES[country].locale, month: 'long' })
  return `${capitalize(month)} ${year}`
}

/**
 * "noviembre".
 * @param {string} yearMonth AAAA-MM
 * @param {Country} country
 */
export const formatMonthName = (yearMonth, country) =>
  getDateParts(`${yearMonth}-01`, { locale: COUNTRIES[country].locale, month: 'long' }).month

/**
 * "8 nov", "24–26 oct" o "30 oct – 2 nov".
 * @param {{ from: string, to: string }} dates
 * @param {Country} country
 */
export function formatEventDates({ from, to }, country) {
  if (from === to) return formatDay(from, country)
  // Mismo año y mes: AAAA-MM.
  if (from.slice(0, 7) === to.slice(0, 7)) {
    return `${Number(from.slice(8))}–${formatDay(to, country)}`
  }
  return `${formatDay(from, country)} – ${formatDay(to, country)}`
}

/**
 * "17 dic 2026", "14 – 17 dic 2026" o "30 nov – 17 dic 2026".
 * @param {{ from: string, to: string }} dates
 * @param {Country} country
 */
export function formatDateRange({ from, to }, country) {
  const end = `${formatDay(to, country)} ${to.slice(0, 4)}`
  if (from === to) return end
  if (from.slice(0, 7) === to.slice(0, 7)) return `${Number(from.slice(8))} – ${end}`

  const startYear = from.slice(0, 4) === to.slice(0, 4) ? '' : ` ${from.slice(0, 4)}`
  return `${formatDay(from, country)}${startYear} – ${end}`
}
