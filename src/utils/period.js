// Las fechas son textos AAAA-MM-DD y se calculan en UTC, para que no dependan de la zona del equipo.

/** Zona horaria que define el día de cada país. */
const TIME_ZONES = {
  mx: 'America/Mexico_City',
  ar: 'America/Argentina/Buenos_Aires',
}

const MAX_MONTHS = 12

/** @param {string} date */
const toUtcDate = (date) => new Date(`${date}T00:00:00Z`)

/** @param {Date} value */
const toDateText = (value) => value.toISOString().slice(0, 10)

/**
 * Día actual en el país.
 * @param {import('./results-format').Country} country
 */
export const getToday = (country) =>
  // en-CA escribe las fechas como AAAA-MM-DD.
  new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONES[country] }).format(new Date())

/**
 * @param {string} date
 * @param {number} days
 */
export function addDays(date, days) {
  const value = toUtcDate(date)
  value.setUTCDate(value.getUTCDate() + days)
  return toDateText(value)
}

/**
 * Mismo día de otro mes; si no existe, el último de ese mes.
 * @param {string} date
 * @param {number} months
 */
export function addMonths(date, months) {
  const value = toUtcDate(date)
  const day = value.getUTCDate()
  value.setUTCDate(1)
  value.setUTCMonth(value.getUTCMonth() + months + 1, 0)
  value.setUTCDate(Math.min(day, value.getUTCDate()))
  return toDateText(value)
}

/**
 * Lunes de la semana.
 * @param {string} date
 */
export const getWeekStart = (date) => addDays(date, -((toUtcDate(date).getUTCDay() + 6) % 7))

/** @param {string} date */
export const getMonthStart = (date) => `${date.slice(0, 7)}-01`

/**
 * "Esta semana" o "Este mes", hasta hoy.
 * @param {'week' | 'month'} period
 * @param {import('./results-format').Country} country
 * @returns {{ dateFrom: string, dateTo: string }}
 */
export function getPeriodDates(period, country) {
  const today = getToday(country)
  return {
    dateFrom: period === 'week' ? getWeekStart(today) : getMonthStart(today),
    dateTo: today,
  }
}

/**
 * Primera fecha que se puede elegir para un período que termina en `date`.
 * @param {string} date
 */
export const getOldestStart = (date) => addMonths(date, -MAX_MONTHS)
