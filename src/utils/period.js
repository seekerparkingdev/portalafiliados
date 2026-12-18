import { z } from 'zod'

// Las fechas son textos AAAA-MM-DD y se calculan en UTC, para que no dependan de la zona del equipo.

/** Zona horaria que define el día de cada país. */
export const TIME_ZONES = {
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

/**
 * Formulario de "Personalizado" de Mi panel (spec 003 A3, FR-010) y Ventas (spec 006). Cada error va en el campo que lo causa.
 * @param {string} today AAAA-MM-DD, en la zona horaria del país.
 */
export const createCustomRangeSchema = (today) =>
  z
    .object({ dateFrom: z.string(), dateTo: z.string() })
    .superRefine(({ dateFrom, dateTo }, context) => {
      /** @param {'dateFrom' | 'dateTo'} path @param {string} message */
      const fail = (path, message) => context.addIssue({ code: 'custom', path: [path], message })

      if (!dateFrom || !dateTo) {
        if (!dateFrom) fail('dateFrom', 'Elegí las dos fechas.')
        if (!dateTo) fail('dateTo', 'Elegí las dos fechas.')
        return
      }
      // Las fechas AAAA-MM-DD se comparan bien como texto.
      if (dateFrom > today || dateTo > today) {
        if (dateFrom > today) fail('dateFrom', 'No se pueden elegir fechas futuras.')
        if (dateTo > today) fail('dateTo', 'No se pueden elegir fechas futuras.')
        return
      }
      if (dateTo < dateFrom) {
        fail('dateTo', 'La fecha de fin no puede ser anterior a la de inicio.')
        return
      }
      if (dateFrom < getOldestStart(dateTo)) fail('dateFrom', 'Elegí un período de hasta 12 meses.')
    })

/**
 * @typedef {Object} CustomRange
 * @property {string} dateFrom AAAA-MM-DD
 * @property {string} dateTo AAAA-MM-DD
 */
