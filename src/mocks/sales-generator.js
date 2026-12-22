import { addDays, addMonths, getMonthStart, getWeekStart } from '@/utils/period'

/**
 * Origen de ventas: un evento, o las estadías de un venue sin evento.
 * @typedef {Object} SalesSource
 * @property {number} venueId
 * @property {number} [eventId]
 * @property {number} weight Tamaño relativo; 0 no tiene actividad.
 * @property {string} [from] Primer día con actividad.
 * @property {string} [to] Último día con actividad.
 */

/**
 * @typedef {Object} SalesTotals
 * @property {number} clicks
 * @property {number} registrations
 * @property {number} sales
 * @property {number} value
 * @property {number} commission
 */

/** @type {SalesTotals} */
const EMPTY_TOTALS = { clicks: 0, registrations: 0, sales: 0, value: 0, commission: 0 }

const BASE_CLICKS = 90
const REGISTRATION_RATE = 0.09
const TICKET = 800
const COMMISSION_PER_SALE = 40

/**
 * Número entre 0 y 1, siempre igual para el mismo texto (FNV-1a).
 * @param {string} text
 */
function getNoise(text) {
  let hash = 2166136261
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619)
  }
  // Mezcla final: sin ella, fechas seguidas dan números parecidos.
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296
}

/**
 * Actividad de un día. Los clicks y registros no dependen del origen elegido.
 * @param {SalesSource} source
 * @param {string} date
 * @param {'all' | 'links'} origin
 * @returns {SalesTotals}
 */
function getDay({ venueId, eventId, weight, from, to }, date, origin) {
  if (weight === 0 || (from && date < from) || (to && date > to)) return EMPTY_TOTALS

  const seed = `${venueId}:${eventId}:${date}`
  const clicks = Math.round(BASE_CLICKS * weight * (0.6 + getNoise(`${seed}:clicks`)))
  const registrations = Math.round(clicks * REGISTRATION_RATE)
  const linkSales = Math.round(registrations * (0.2 + 0.3 * getNoise(`${seed}:links`)))
  const otherSales = Math.round(registrations * 0.4 * getNoise(`${seed}:other`))
  const sales = origin === 'links' ? linkSales : linkSales + otherSales

  return {
    clicks,
    registrations,
    sales,
    value: sales * TICKET,
    commission: sales * COMMISSION_PER_SALE,
  }
}

/**
 * @param {SalesSource[]} sources
 * @param {{ dateFrom: string, dateTo: string, origin: 'all' | 'links' }} range
 * @returns {SalesTotals}
 */
export function sumSales(sources, { dateFrom, dateTo, origin }) {
  const totals = { ...EMPTY_TOTALS }
  for (let date = dateFrom; date <= dateTo; date = addDays(date, 1)) {
    for (const source of sources) {
      const day = getDay(source, date, origin)
      for (const key of Object.keys(totals)) totals[key] += day[key]
    }
  }
  return totals
}

/**
 * Un punto por semana o mes del rango, con ceros donde no hubo actividad.
 * @param {SalesSource[]} sources
 * @param {{ dateFrom: string, dateTo: string, origin: 'all' | 'links', groupBy: 'week' | 'month' }} range
 */
export function groupSales(sources, { dateFrom, dateTo, origin, groupBy }) {
  const isWeekly = groupBy === 'week'
  const points = []
  let start = isWeekly ? getWeekStart(dateFrom) : getMonthStart(dateFrom)

  while (start <= dateTo) {
    const next = isWeekly ? addDays(start, 7) : addMonths(start, 1)
    const end = addDays(next, -1)
    const { sales, registrations } = sumSales(sources, {
      // El primer y el último período pueden estar incompletos.
      dateFrom: start < dateFrom ? dateFrom : start,
      dateTo: end > dateTo ? dateTo : end,
      origin,
    })
    points.push({ start, sales, registrations })
    start = next
  }
  return points
}
