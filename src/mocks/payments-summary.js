// Montos de las comisiones. Los comparten los mocks de Mi panel (spec 003) y de Pagos (spec 007), para que las dos
// secciones muestren lo mismo.
import { SCOPES } from '@/mocks/scopes'
import { sumSales } from '@/mocks/sales-generator'
import { addDays, addMonths, getMonthStart } from '@/utils/period'

const CANCELLED_RATE = 0.03
const CONFIRMED_RATE = 0.8
/** Días antes de un evento en que empiezan sus ventas. */
const SALES_WINDOW_DAYS = 90
/** Días hasta el evento que el catálogo deja sin fecha (una temporada): en el backend todos tienen. */
const DEFAULT_STARTS_IN = 40

/**
 * Primer y último día de un evento del catálogo.
 * @param {{ startsIn?: number, days?: number }} event
 * @param {string} today
 */
export function getMockEventDates({ startsIn = DEFAULT_STARTS_IN, days = 1 }, today) {
  const dateFrom = addDays(today, startsIn)
  return { dateFrom, dateTo: addDays(dateFrom, days - 1) }
}

/**
 * De dónde salen las ventas simuladas: los venues y eventos del afiliado, con su posición en el catálogo como id.
 * @param {import('@/mocks/affiliates').MockBehavior} behavior
 * @param {string} today
 */
export function buildMockSalesSources(behavior, today) {
  const { venues, events } = SCOPES[behavior.scope ?? 'short']
  return [
    ...venues.map(({ weight }, index) => ({ venueId: index + 1, weight })),
    ...events.map((event, index) => {
      const { dateFrom, dateTo } = getMockEventDates(event, today)
      return {
        venueId: venues.findIndex(({ id }) => id === event.venueId) + 1,
        eventId: index + 1,
        weight: event.weight,
        from: addDays(dateFrom, -SALES_WINDOW_DAYS),
        to: dateTo,
      }
    }),
  ]
}

/**
 * Comisiones a cobrar: por mes, lo confirmado el mes anterior; si no, todo lo confirmado.
 * @param {import('@/mocks/affiliates').MockBehavior} behavior
 * @param {string} today
 * @returns {import('@/utils/payments-summary.schema').PaymentsSummary}
 */
export function buildMockPaymentsSummary(behavior, today) {
  const sources = buildMockSalesSources(behavior, today)
  const getCommission = (range) =>
    behavior.neverSold ? 0 : sumSales(sources, { origin: 'all', ...range }).commission

  const isMonthly = (behavior.settlementFrequency ?? 'month') === 'month'
  const monthStart = getMonthStart(today)
  const lastMonthStart = addMonths(monthStart, -1)
  const month = getCommission({ dateFrom: monthStart, dateTo: today })
  const lastMonth = getCommission({ dateFrom: lastMonthStart, dateTo: addDays(monthStart, -1) })
  const confirmed = Math.round(month * CONFIRMED_RATE)
  return {
    to_collect: isMonthly ? lastMonth : lastMonth + confirmed,
    pending: month - confirmed,
    cancelled: Math.round(month * CANCELLED_RATE),
    collected_year: behavior.collectedThisYear ?? null,
    collect_month: isMonthly ? monthStart.slice(0, 7) : null,
    sales_month: isMonthly ? lastMonthStart.slice(0, 7) : null,
  }
}
