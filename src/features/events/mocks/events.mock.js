import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { parseExact } from '@/mocks/parse-exact'
import { SCOPES } from '@/mocks/scopes'
import { simulateLatency } from '@/mocks/simulate-latency'
import { addDays, addMonths, getToday } from '@/utils/period'
import { eventsSummarySchema } from '../schemas/events.schema'

// Casos en specs/005-events-summary/quickstart.md. Contrato propuesto en contracts/api.md.

/** Estacionamientos simulados de cada venue: 1, 2 y 3 o más, para "Venue · estacionamientos" (D9). */
const PARKING_LOTS = {
  auditorio: ['Estac. Norte', 'Estac. Sur', 'Estac. Reforma'],
  'plaza-toros': ['Estac. A', 'Estac. B'],
  autodromo: ['Puerta 1', 'Puerta 3', 'Puerta 5', 'Puerta 6', 'Puerta 8'],
  palacio: ['Estac. Principal'],
  'foro-sol': ['Estac. 1', 'Estac. 2', 'Estac. 3', 'Estac. 4'],
  centro: ['Estac. Oriente', 'Estac. Poniente'],
  teatro: ['Estac. Principal'],
}

/** "Temporada Grande 2026" no tiene fechas en el catálogo: se muestra en curso, con un rango que cubre hoy. */
const SEASON_DAYS_BEFORE = 30
const SEASON_DAYS_AFTER = 60

const TICKET = 500
const COMMISSION_PER_LINK_RESERVATION = 24
/** La comisión de un evento terminado se confirma 48 h después (FR-012). */
const CONFIRMATION_DAYS = 2
const FINISHED_MONTHS = 12

// En memoria: el caso "Falla al filtrar" vuelve a empezar al recargar.
const loadedAffiliates = new Set()

/**
 * Número entre 0 y 1, siempre igual para el mismo texto: las cifras no cambian entre recargas (D11).
 * @param {string} text
 */
function getNoise(text) {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0), 16777619)
  return (value >>> 0) / 4294967296
}

/** @param {number} affiliateId */
function getAffiliate(affiliateId) {
  const affiliate = findMockAffiliate(affiliateId)
  if (!affiliate) throw new ApiError({ code: 'AFFILIATE_FORBIDDEN', status: 403 })
  // Con la sección apagada no se entrega nada (FR-021).
  if (!affiliate.access.sections.events) throw new ApiError({ code: 'SECTION_DISABLED', status: 403 })
  return affiliate
}

/**
 * @param {{ dateFrom: string, dateTo: string }} event
 * @param {string} today
 * @returns {import('../schemas/events.schema').EventStatus}
 */
function getStatus({ dateFrom, dateTo }, today) {
  if (dateFrom > today) return 'upcoming'
  if (dateTo < today) return 'finished'
  return 'ongoing'
}

/**
 * Eventos del alcance con fechas, estado y cifras completas (sin aplicar la configuración).
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {string} today
 */
function buildEvents({ behavior }, today) {
  const scope = SCOPES[behavior.scope ?? 'short']
  const oldestEnd = addMonths(today, -FINISHED_MONTHS)

  return scope.events
    .map(({ id, name, venueId, weight, startsIn, days }) => {
      const dateFrom = startsIn === undefined ? addDays(today, -SEASON_DAYS_BEFORE) : addDays(today, startsIn)
      const dateTo = startsIn === undefined ? addDays(today, SEASON_DAYS_AFTER) : addDays(dateFrom, days - 1)
      // Un evento sin actividad (peso 0) aparece con ceros, no como error.
      const allReservations = behavior.neverSold
        ? 0
        : Math.round(weight * (400 + 900 * getNoise(`${id}:reservations`)))
      const linkReservations = Math.round(allReservations * (0.05 + 0.25 * getNoise(`${id}:links`)))
      return {
        id,
        name,
        venueId,
        venueName: scope.venues.find((venue) => venue.id === venueId).name,
        parkingLots: PARKING_LOTS[venueId].map((lotName, index) => ({ id: `${venueId}-${index + 1}`, name: lotName })),
        dateFrom,
        dateTo,
        status: getStatus({ dateFrom, dateTo }, today),
        allReservations,
        linkReservations,
      }
    })
    .filter(({ status, dateTo }) => status !== 'finished' || dateTo >= oldestEnd)
    .filter(({ status }) => !behavior.onlyFinishedEvents || status === 'finished')
}

/**
 * Orden de FR-009: próximos del más cercano al más lejano y después los en curso; terminados del más
 * reciente al más antiguo.
 */
const STATUS_ORDER = { upcoming: 0, ongoing: 1, finished: 2 }
const compareEvents = (a, b) =>
  STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
  (a.status === 'finished' ? b.dateTo.localeCompare(a.dateTo) : a.dateFrom.localeCompare(b.dateFrom))

/**
 * @param {number} affiliateId
 * @param {import('../schemas/events.schema').EventsQuery} query
 * @returns {Promise<import('../schemas/events.schema').EventsSummary>}
 */
export async function getAffiliateEvents(affiliateId, { status, venueId }) {
  await simulateLatency()

  const affiliate = getAffiliate(affiliateId)
  const { access, behavior } = affiliate
  if (behavior.eventsFail || (behavior.failsAfterFirst && loadedAffiliates.has(affiliateId))) {
    throw new ApiError({ code: 'NETWORK_ERROR' })
  }

  const scope = SCOPES[behavior.scope ?? 'short']
  if (venueId && !scope.venues.some(({ id }) => id === venueId)) {
    throw new ApiError({ code: 'VALIDATION_ERROR', status: 422 })
  }
  loadedAffiliates.add(affiliateId)

  const today = getToday(access.country)
  const venueEvents = buildEvents(affiliate, today).filter((event) => !venueId || event.venueId === venueId)
  const isNotFinished = (event) => event.status !== 'finished'
  const shownEvents = venueEvents
    .filter((event) => (status === 'upcoming' ? isNotFinished(event) : event.status === status))
    .sort(compareEvents)

  // Lo que la configuración no permite no se envía (FR-006, FR-008, FR-021). Con links y sin poder
  // elegir el origen, el afiliado ve solo las ventas de sus links.
  const onlyLinkSales = access.sharesLinks && !access.canChooseOrigin
  const showsLinkReservations = access.sharesLinks && access.canChooseOrigin
  // Como Mi panel (spec 003, data-model): el valor se oculta solo con "Solo comisión".
  const showsValue = access.commissionMode !== 'amount'
  const showsCommission = access.commissionMode !== 'none'
  const confirmedBefore = addDays(today, -CONFIRMATION_DAYS)

  const figures = shownEvents.map((event) => {
    const reservations = onlyLinkSales ? event.linkReservations : event.allReservations
    return {
      event,
      reservations,
      value: reservations * TICKET,
      commission: event.linkReservations * COMMISSION_PER_LINK_RESERVATION,
      isPending: event.dateTo >= confirmedBefore,
    }
  })
  const sum = (getAmount) => figures.reduce((total, item) => total + getAmount(item), 0)

  /** @param {{ linkReservations: number, value: number, commission: number }} item */
  const visibleFigures = ({ linkReservations, value, commission }) => ({
    linkReservations: showsLinkReservations ? linkReservations : undefined,
    value: showsValue ? value : undefined,
    commission: showsCommission ? commission : undefined,
  })

  return parseExact(eventsSummarySchema, {
    updatedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
    includesServiceCharge: Boolean(behavior.includesServiceCharge),
    venues: scope.venues.map(({ id, name }) => ({ id, name })),
    totals: {
      events: venueEvents.length,
      upcoming: venueEvents.filter(isNotFinished).length,
      reservations: sum(({ reservations }) => reservations),
      ...visibleFigures({
        linkReservations: sum(({ event }) => event.linkReservations),
        value: sum(({ value }) => value),
        commission: sum(({ commission }) => commission),
      }),
      pendingCommission: showsCommission
        ? sum(({ commission, isPending }) => (isPending ? commission : 0))
        : undefined,
    },
    events: figures.map(({ event, reservations, value, commission }) => ({
      id: event.id,
      name: event.name,
      dateFrom: event.dateFrom,
      dateTo: event.dateTo,
      venueName: event.venueName,
      parkingLots: event.parkingLots,
      status: event.status,
      reservations,
      ...visibleFigures({ linkReservations: event.linkReservations, value, commission }),
    })),
  })
}
