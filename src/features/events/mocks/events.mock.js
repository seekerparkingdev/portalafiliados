import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { SCOPES } from '@/mocks/scopes'
import { simulateLatency } from '@/mocks/simulate-latency'
import { addDays, getToday } from '@/utils/period'
import { eventsSummarySchema, eventVenuesSchema } from '../schemas/events.schema'

// Casos en specs/005-events-summary/quickstart.md. Misma forma que el backend (contracts/api.md).

/** Estacionamientos simulados de cada venue: 1, 2 y 3 o más, para "Venue · estacionamientos" (D9). */
const PARKINGS = {
  auditorio: ['Estac. Norte', 'Estac. Sur', 'Estac. Reforma'],
  'plaza-toros': ['Estac. A', 'Estac. B'],
  autodromo: ['Puerta 1', 'Puerta 3', 'Puerta 5', 'Puerta 6', 'Puerta 8'],
  palacio: ['Estac. Principal'],
  'foro-sol': ['Estac. 1', 'Estac. 2', 'Estac. 3', 'Estac. 4'],
  centro: ['Estac. Oriente', 'Estac. Poniente'],
  teatro: ['Estac. Principal'],
}

/** "Temporada Grande 2026" no tiene fechas en el catálogo: se muestra en curso. */
const SEASON_DAYS_BEFORE = 30
const SEASON_DAYS = 90

/** Cada cuántos de los eventos de "Muchos eventos" ninguno de sus estacionamientos participa. */
const NO_PARKINGS_EVERY = 4
const DAYS_BETWEEN_PAST_EVENTS = 20

const PAGE_SIZE = 25
const TICKET = 500
const COMMISSION_PER_LINK_RESERVATION = 24
/** La comisión de un evento terminado se confirma 48 h después (FR-012). */
const CONFIRMATION_DAYS = 2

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
  if (!affiliate) mockError(403, 'No tenés acceso a este afiliado.', 19028)
  return affiliate
}

/**
 * @param {{ dateFrom: string, dateTo: string }} event
 * @param {string} today
 * @returns {import('../schemas/events.schema').EventStatus}
 */
function getStatus({ dateFrom, dateTo }, today) {
  if (dateFrom > today) return 'upcoming'
  return dateTo < today ? 'past' : 'ongoing'
}

/**
 * Venues del alcance. El catálogo compartido usa ids de texto; acá son números, como en el backend: la
 * posición en el catálogo, igual que en Mi panel y Ventas.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
const getVenues = ({ behavior }) =>
  SCOPES[behavior.scope ?? 'short'].venues.map(({ id, name }, index) => ({ id: index + 1, key: id, name }))

/**
 * Eventos del alcance con fechas, estado y cifras completas (sin aplicar la configuración).
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {string} today
 */
function buildEvents(affiliate, today) {
  const { behavior } = affiliate
  const venues = getVenues(affiliate)
  const catalog = SCOPES[behavior.scope ?? 'short'].events
  const pastEvents = Array.from({ length: behavior.extraPastEvents ?? 0 }, (_, index) => ({
    id: `pasado-${index + 1}`,
    name: `Función ${index + 1}`,
    venueId: venues[index % venues.length].key,
    weight: 0.4,
    startsIn: -DAYS_BETWEEN_PAST_EVENTS * (index + 1),
    days: 1,
    hasNoParkings: index % NO_PARKINGS_EVERY === 0,
  }))

  return [...catalog, ...pastEvents]
    .map(({ id: key, name, venueId, weight, startsIn = -SEASON_DAYS_BEFORE, days = SEASON_DAYS, hasNoParkings }, index) => {
      const dateFrom = addDays(today, startsIn)
      const dateTo = addDays(dateFrom, days - 1)
      const venue = venues.find((item) => item.key === venueId)
      // Un evento sin actividad (peso 0) aparece con ceros, no como error.
      const allSales = behavior.neverSold ? 0 : Math.round(weight * (400 + 900 * getNoise(`${key}:reservations`)))
      return {
        id: index + 1,
        name,
        venue: { id: venue.id, name: venue.name },
        parkings: hasNoParkings
          ? []
          : PARKINGS[venueId].map((parkingName, position) => ({ id: venue.id * 100 + position, name: parkingName })),
        dateFrom,
        dateTo,
        status: getStatus({ dateFrom, dateTo }, today),
        allSales,
        linkSales: Math.round(allSales * (0.05 + 0.25 * getNoise(`${key}:links`))),
      }
    })
    .filter(({ status }) => !behavior.onlyFinishedEvents || status === 'past')
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/alcance`, solo con los venues.
 * @param {number} affiliateId
 */
export async function getEventVenues(affiliateId) {
  await simulateLatency()
  const venues = getVenues(getAffiliate(affiliateId)).map(({ id, name }) => ({ id, name }))
  return mockResponse(parseExact(eventVenuesSchema, { venues }))
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/eventos`.
 * @param {number} affiliateId
 * @param {{ when: import('../schemas/events.schema').EventStatus, venue_id?: number, page: number }} params
 */
export async function getAffiliateEvents(affiliateId, { when, venue_id: venueId, page }) {
  await simulateLatency()

  const affiliate = getAffiliate(affiliateId)
  const { access, behavior } = affiliate
  // Con la sección apagada no se entrega nada (FR-021).
  if (!access.sections.events) mockError(403, 'Esta sección no está disponible.', 19029)
  if (behavior.eventsFail || (behavior.failsAfterFirst && loadedAffiliates.has(affiliateId))) {
    throw new ApiError({ code: 'NETWORK_ERROR' })
  }
  if (venueId && !getVenues(affiliate).some(({ id }) => id === venueId)) mockError(404, 'No se encontró el venue.')
  loadedAffiliates.add(affiliateId)

  const today = getToday(access.country)
  const venueEvents = buildEvents(affiliate, today).filter(({ venue }) => !venueId || venue.id === venueId)
  const direction = when === 'past' ? -1 : 1
  const shownEvents = venueEvents
    .filter(({ status }) => status === when)
    .sort((a, b) => direction * (a.dateFrom.localeCompare(b.dateFrom) || a.id - b.id))

  // Lo que la configuración no permite no se envía (FR-006, FR-008, FR-021). Con links y sin poder elegir
  // el origen, el afiliado ve solo las ventas de sus links.
  const onlyLinkSales = access.sharesLinks && !access.canChooseOrigin
  const showsCommission = access.commissionMode !== 'none'
  const confirmedBefore = addDays(today, -CONFIRMATION_DAYS)

  /** Cifras de uno o varios eventos. @param {typeof shownEvents} events */
  const getFigures = (events) => {
    const sum = (getAmount) => events.reduce((total, event) => total + getAmount(event), 0)
    const sales = sum(({ allSales, linkSales }) => (onlyLinkSales ? linkSales : allSales))
    return {
      sales,
      link_sales: access.canChooseOrigin ? sum(({ linkSales }) => linkSales) : undefined,
      value: access.commissionMode === 'amount' ? undefined : sales * TICKET,
      commission: showsCommission ? sum(({ linkSales }) => linkSales * COMMISSION_PER_LINK_RESERVATION) : undefined,
    }
  }

  return mockResponse(
    parseExact(eventsSummarySchema, {
      events: shownEvents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((event) => ({
        id: event.id,
        name: event.name,
        date: `${event.dateFrom} 21:00:00`,
        venue: event.venue,
        parkings: event.parkings,
        status: event.status,
        ...getFigures([event]),
      })),
      summary: {
        counts: {
          all: venueEvents.length,
          upcoming: venueEvents.filter(({ status }) => status === 'upcoming').length,
        },
        ...getFigures(shownEvents),
        pending: showsCommission
          ? getFigures(shownEvents.filter(({ dateTo }) => dateTo >= confirmedBefore)).commission
          : undefined,
      },
      pagination: {
        current_page: page,
        last_page: Math.max(1, Math.ceil(shownEvents.length / PAGE_SIZE)),
        per_page: PAGE_SIZE,
        total: shownEvents.length,
      },
    }),
  )
}
