import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { getMainLinkUrl, getScopeLinkUrl, SCOPES } from '@/mocks/scopes'
import { simulateLatency } from '@/mocks/simulate-latency'
import { addDays, addMonths, getMonthStart, getToday } from '@/utils/period'
import { groupSales, sumSales } from './sales-generator'
import { affiliateScopeSchema, dashboardSchema } from '../schemas/dashboard.schema'

const DAY_MS = 24 * 60 * 60 * 1000
const CANCELLED_RATE = 0.03
const CONFIRMED_RATE = 0.8
/** Días antes de un evento en que empiezan sus ventas. */
const SALES_WINDOW_DAYS = 90
/** Días hasta el evento que el catálogo deja sin fecha (una temporada): en el backend todos tienen. */
const DEFAULT_STARTS_IN = 40

// En memoria: el caso "Falla al filtrar" vuelve a empezar al recargar.
const loadedDashboards = new Set()

/** @param {number} affiliateId */
function getAffiliate(affiliateId) {
  const affiliate = findMockAffiliate(affiliateId)
  if (!affiliate) mockError(403, 'No tenés acceso a este afiliado.', 19028)
  return affiliate
}

/**
 * Venues, eventos y orígenes de ventas del afiliado. El catálogo compartido usa ids de texto; acá son
 * números, como en el backend: la posición en el catálogo.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {string} today
 */
function buildCatalog({ key, access, behavior }, today) {
  const scope = SCOPES[behavior.scope ?? 'short']
  const getLinkUrl = ({ id, hasLink = true }) =>
    access.sharesLinks && hasLink ? getScopeLinkUrl(key, id) : null

  const venues = scope.venues.map((venue, index) => ({
    id: index + 1,
    name: venue.name,
    weight: venue.weight,
    linkUrl: getLinkUrl(venue),
  }))

  const events = scope.events.map((event, index) => {
    const { startsIn = DEFAULT_STARTS_IN, days = 1 } = event
    const dateFrom = addDays(today, startsIn)
    const dateTo = addDays(dateFrom, days - 1)
    return {
      id: index + 1,
      name: event.name,
      venueId: scope.venues.findIndex(({ id }) => id === event.venueId) + 1,
      weight: event.weight,
      dateFrom,
      dateTo,
      status: getStatus({ dateFrom, dateTo }, today),
      linkUrl: getLinkUrl(event),
    }
  })

  const sources = [
    ...venues.map(({ id, weight }) => ({ venueId: id, weight })),
    ...events.map(({ id, venueId, weight, dateFrom, dateTo }) => ({
      venueId,
      eventId: id,
      weight,
      from: addDays(dateFrom, -SALES_WINDOW_DAYS),
      to: dateTo,
    })),
  ]

  return { venues, events, sources }
}

/**
 * @param {{ dateFrom: string, dateTo: string }} dates
 * @param {string} today
 */
function getStatus({ dateFrom, dateTo }, today) {
  if (dateFrom > today) return 'upcoming'
  return dateTo < today ? 'past' : 'ongoing'
}

/**
 * Mismos días del período anterior.
 * @param {{ period: 'week' | 'month' | 'custom', dateFrom: string, dateTo: string }} range
 */
function getPreviousRange({ period, dateFrom, dateTo }) {
  if (period === 'week') return { dateFrom: addDays(dateFrom, -7), dateTo: addDays(dateTo, -7) }
  if (period === 'month') {
    return { dateFrom: addMonths(dateFrom, -1), dateTo: addMonths(dateTo, -1) }
  }
  const days = (Date.parse(dateTo) - Date.parse(dateFrom)) / DAY_MS + 1
  return { dateFrom: addDays(dateFrom, -days), dateTo: addDays(dateFrom, -1) }
}

/** En %, como el backend. Sin nada antes no hay con qué comparar. */
const getChange = (current, previous) =>
  previous > 0 ? ((current - previous) / previous) * 100 : null

/**
 * Vigentes antes que terminados; después, más ventas y fecha más cercana a hoy.
 * @param {string} today
 */
const compareEvents = (today) => (a, b) => {
  const getDistance = ({ dateFrom }) => Math.abs(Date.parse(dateFrom) - Date.parse(today))
  return (
    Number(a.status === 'past') - Number(b.status === 'past') ||
    b.sales - a.sales ||
    getDistance(a) - getDistance(b)
  )
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/alcance`.
 * @param {number} affiliateId
 */
export async function getAffiliateScope(affiliateId) {
  await simulateLatency()
  const affiliate = getAffiliate(affiliateId)
  const { venues, events } = buildCatalog(affiliate, getToday(affiliate.access.country))

  return mockResponse(
    parseExact(affiliateScopeSchema, {
      venues: venues.map(({ id, name }) => ({ id, name })),
      events: events.map(({ id, name, venueId }) => ({ id, name, venue_id: venueId })),
    }),
  )
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/panel`.
 * @param {{ affiliateId: number, params: Object }} request `params`: los del backend.
 */
export async function getDashboard({ affiliateId, params }) {
  await simulateLatency()

  const affiliate = getAffiliate(affiliateId)
  const { access, behavior } = affiliate
  const mustFail =
    behavior.dashboardFails || (behavior.failsAfterFirst && loadedDashboards.has(affiliateId))
  if (mustFail) throw new ApiError({ code: 'NETWORK_ERROR' })
  loadedDashboards.add(affiliateId)

  const today = getToday(access.country)
  const { venues, events, sources } = buildCatalog(affiliate, today)
  const { venue_id: venueId, event_id: eventId, group_by: groupBy } = params

  const isOutOfScope =
    (venueId && !venues.some(({ id }) => id === venueId)) ||
    (eventId && !events.some(({ id }) => id === eventId))
  if (isOutOfScope) mockError(404, 'No encontramos lo que buscás.')

  // Con links y sin poder elegir, el afiliado solo ve las ventas de sus links.
  const defaultOrigin = access.sharesLinks && !access.canChooseOrigin ? 'links' : 'all'
  const origin = access.canChooseOrigin ? (params.origin ?? 'all') : defaultOrigin

  const showsValue = access.commissionMode !== 'amount'
  const showsCommission = access.commissionMode !== 'none'

  /** Aplica lo que cada afiliado no tiene: ventas, o clicks y registros si no comparte links. */
  const applyBehavior = (totals) => ({
    ...totals,
    ...(behavior.neverSold ? { sales: 0, value: 0, commission: 0 } : {}),
    ...(access.sharesLinks ? {} : { clicks: 0, registrations: 0 }),
  })
  const sum = (someSources, range) => applyBehavior(sumSales(someSources, { origin, ...range }))

  const selectedSources = sources.filter(
    (source) =>
      (!venueId || source.venueId === venueId) && (!eventId || source.eventId === eventId),
  )
  const range = { dateFrom: params.date_from, dateTo: params.date_to }
  const current = sum(selectedSources, range)
  const previous = sum(selectedSources, getPreviousRange({ period: params.period, ...range }))

  const monthStart = getMonthStart(today)
  const linkMonth = sum(sources, { dateFrom: monthStart, dateTo: today, origin: 'links' })

  /** Comisiones a cobrar: por mes, lo confirmado el mes anterior; si no, todo lo confirmado. */
  const getPayments = () => {
    const isMonthly = (behavior.settlementFrequency ?? 'month') === 'month'
    const lastMonthStart = addMonths(monthStart, -1)
    const month = sum(sources, { origin: 'all', dateFrom: monthStart, dateTo: today })
    const lastMonth = sum(sources, {
      origin: 'all',
      dateFrom: lastMonthStart,
      dateTo: addDays(monthStart, -1),
    })
    const confirmed = Math.round(month.commission * CONFIRMED_RATE)
    return {
      to_collect: isMonthly ? lastMonth.commission : lastMonth.commission + confirmed,
      pending: month.commission - confirmed,
      cancelled: Math.round(month.commission * CANCELLED_RATE),
      collected_year: behavior.collectedThisYear ?? null,
      collect_month: isMonthly ? monthStart.slice(0, 7) : null,
      sales_month: isMonthly ? lastMonthStart.slice(0, 7) : null,
    }
  }

  const toRowTotals = ({ sales, value }) => ({ sales, value: showsValue ? value : undefined })
  const isSelected = (itemVenueId) => !venueId || itemVenueId === venueId
  const selectedEvent = events.find(({ id }) => id === eventId)

  return mockResponse(
    parseExact(dashboardSchema, {
      // "Sin links asignados": comparte links pero todavía no tiene ninguno, tampoco el principal.
      main_link:
        access.sharesLinks && !behavior.noLinks
          ? {
              url: getMainLinkUrl(affiliate.key),
              code: `${affiliate.key.replaceAll('-', '').toUpperCase()}10`,
              discount: access.isPaused ? null : { type: 'percentage', value: 10 },
            }
          : null,
      link_sales_this_month: access.sharesLinks ? linkMonth.sales : null,
      has_sales: !behavior.neverSold,
      payments: access.sections.payments && showsCommission ? getPayments() : null,
      indicators: {
        clicks: current.clicks,
        registrations: current.registrations,
        sales: current.sales,
        value: showsValue ? current.value : undefined,
        commission: showsCommission ? current.commission : undefined,
        clicks_change: getChange(current.clicks, previous.clicks),
        sales_change: getChange(current.sales, previous.sales),
        registration_rate: current.clicks > 0 ? (current.registrations / current.clicks) * 100 : null,
        ...(showsValue && {
          average_ticket: current.sales > 0 ? current.value / current.sales : null,
        }),
      },
      chart: {
        group_by: groupBy,
        points: groupSales(selectedSources, { ...range, origin, groupBy }).map(
          ({ start, ...totals }) => {
            const { sales, registrations } = applyBehavior(totals)
            return { start, sales, registrations }
          },
        ),
      },
      venues: venues
        .filter(({ id }) => isSelected(id) && (!selectedEvent || selectedEvent.venueId === id))
        .map((venue) => {
          const totals = sum(
            selectedSources.filter((source) => source.venueId === venue.id),
            range,
          )
          return {
            id: venue.id,
            name: venue.name,
            clicks: totals.clicks,
            ...toRowTotals(totals),
            link_url: venue.linkUrl,
          }
        })
        .sort((a, b) => b.sales - a.sales),
      events: events
        .filter((event) => isSelected(event.venueId) && (!eventId || event.id === eventId))
        .map((event) => ({
          ...event,
          ...toRowTotals(sum(sources.filter((source) => source.eventId === event.id), range)),
        }))
        .sort(compareEvents(today))
        .map(({ id, name, dateFrom, status, sales, value, linkUrl }) => ({
          id,
          name,
          date: `${dateFrom} 20:00:00`,
          status,
          sales,
          value,
          link_url: linkUrl,
        })),
    }),
  )
}
