import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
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

// En memoria: el caso "Falla al filtrar" vuelve a empezar al recargar.
const loadedDashboards = new Set()

/** @param {string} affiliateId */
function getAffiliate(affiliateId) {
  const affiliate = findMockAffiliate(affiliateId)
  if (!affiliate) throw new ApiError({ code: 'AFFILIATE_FORBIDDEN', status: 403 })
  return affiliate
}

/**
 * Venues, eventos con sus fechas y orígenes de ventas del afiliado.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {string} today
 */
function buildCatalog({ affiliateId, behavior }, today) {
  const scope = SCOPES[behavior.scope ?? 'short']

  const events = scope.events.map(({ startsIn, days, ...event }) => {
    if (startsIn === undefined) return event
    const dateFrom = addDays(today, startsIn)
    return { ...event, dateFrom, dateTo: addDays(dateFrom, days - 1) }
  })

  const sources = [
    ...scope.venues.map(({ id, weight }) => ({ venueId: id, weight })),
    ...events.map(({ id, venueId, weight, dateFrom, dateTo }) => ({
      venueId,
      eventId: id,
      weight,
      from: dateFrom && addDays(dateFrom, -SALES_WINDOW_DAYS),
      to: dateTo,
    })),
  ]
  const toLink = ({ id, hasLink = true }) => (hasLink ? getScopeLinkUrl(affiliateId, id) : undefined)

  return { venues: scope.venues, events, sources, toLink }
}

/**
 * Mismos días del período anterior.
 * @param {import('../schemas/dashboard.schema').DashboardFilters} filters
 */
function getPreviousRange({ period, dateFrom, dateTo }) {
  if (period === 'week') return { dateFrom: addDays(dateFrom, -7), dateTo: addDays(dateTo, -7) }
  if (period === 'month') {
    return { dateFrom: addMonths(dateFrom, -1), dateTo: addMonths(dateTo, -1) }
  }
  const days = (Date.parse(dateTo) - Date.parse(dateFrom)) / DAY_MS + 1
  return { dateFrom: addDays(dateFrom, -days), dateTo: addDays(dateFrom, -1) }
}

/** Sin nada antes no hay con qué comparar. */
const getChange = (current, previous) =>
  previous > 0 ? (current - previous) / previous : undefined

/** Vigentes antes que terminados; después, más ventas y fecha más cercana. */
const compareEvents = (a, b) =>
  Number(a.isFinished) - Number(b.isFinished) ||
  b.sales - a.sales ||
  (a.dateFrom ?? '9999').localeCompare(b.dateFrom ?? '9999')

/**
 * @param {string} affiliateId
 * @returns {Promise<import('../schemas/dashboard.schema').AffiliateScope>}
 */
export async function getAffiliateScope(affiliateId) {
  await simulateLatency()
  const affiliate = getAffiliate(affiliateId)
  const { venues, events } = buildCatalog(affiliate, getToday(affiliate.access.country))

  return parseExact(affiliateScopeSchema, {
    venues: venues.map(({ id, name }) => ({ id, name })),
    events: events.map(({ id, name, venueId }) => ({ id, name, venueId })),
  })
}

/**
 * @param {{
 *   affiliateId: string,
 *   filters: import('../schemas/dashboard.schema').DashboardFilters,
 * }} request
 * @returns {Promise<import('../schemas/dashboard.schema').Dashboard>}
 */
export async function getDashboard({ affiliateId, filters }) {
  await simulateLatency()

  const affiliate = getAffiliate(affiliateId)
  const { access, behavior } = affiliate
  const mustFail =
    behavior.dashboardFails || (behavior.failsAfterFirst && loadedDashboards.has(affiliateId))
  if (mustFail) throw new ApiError({ code: 'NETWORK_ERROR' })
  loadedDashboards.add(affiliateId)

  const today = getToday(access.country)
  const { venues, events, sources, toLink } = buildCatalog(affiliate, today)
  const { venueId, eventId, groupBy } = filters

  const isOutOfScope =
    (venueId && !venues.some(({ id }) => id === venueId)) ||
    (eventId && !events.some(({ id }) => id === eventId))
  if (isOutOfScope) throw new ApiError({ code: 'NOT_FOUND', status: 404 })

  // Con links y sin poder elegir, el afiliado solo ve las ventas de sus links.
  const defaultOrigin = access.sharesLinks && !access.canChooseOrigin ? 'links' : 'all'
  const origin = access.canChooseOrigin ? (filters.origin ?? 'all') : defaultOrigin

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
  const range = { dateFrom: filters.dateFrom, dateTo: filters.dateTo }
  const current = sum(selectedSources, range)
  const previous = sum(selectedSources, getPreviousRange(filters))

  const monthStart = getMonthStart(today)
  const month = sum(sources, { dateFrom: monthStart, dateTo: today })
  const linkMonth = sum(sources, { dateFrom: monthStart, dateTo: today, origin: 'links' })
  const confirmed = Math.round(month.commission * CONFIRMED_RATE)

  const toRowTotals = ({ sales, value }) => ({ sales, value: showsValue ? value : undefined })
  const getLinkUrl = (item) => (access.sharesLinks ? toLink(item) : undefined)
  const isSelected = (itemVenueId) => !venueId || itemVenueId === venueId
  const selectedEvent = events.find(({ id }) => id === eventId)

  return parseExact(dashboardSchema, {
    // "Sin links asignados": comparte links pero todavía no tiene ninguno, tampoco el principal.
    mainLink: access.sharesLinks && !behavior.noLinks
      ? {
          url: getMainLinkUrl(affiliateId),
          code: `${affiliateId.replaceAll('-', '').toUpperCase()}10`,
          discount: access.isPaused ? undefined : { type: 'percentage', value: 10 },
        }
      : undefined,
    linkSalesThisMonth: access.sharesLinks ? linkMonth.sales : undefined,
    hasSales: !behavior.neverSold,
    payments:
      access.sections.payments && showsCommission
        ? {
            toCollect: confirmed,
            pending: month.commission - confirmed,
            cancelled: Math.round(month.commission * CANCELLED_RATE),
            collectedThisYear: behavior.collectedThisYear ?? null,
            year: Number(today.slice(0, 4)),
            collectMonth: addMonths(monthStart, 1).slice(0, 7),
            salesMonth: today.slice(0, 7),
          }
        : undefined,
    updatedAt: new Date().toISOString(),
    indicators: {
      clicks: current.clicks,
      registrations: current.registrations,
      sales: current.sales,
      value: showsValue ? current.value : undefined,
      commission: showsCommission ? current.commission : undefined,
      clicksChange: getChange(current.clicks, previous.clicks),
      salesChange: getChange(current.sales, previous.sales),
      registrationRate: current.clicks > 0 ? current.registrations / current.clicks : undefined,
      averageTicket: showsValue && current.sales > 0 ? current.value / current.sales : undefined,
    },
    chart: {
      groupBy,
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
          linkUrl: getLinkUrl(venue),
        }
      })
      .sort((a, b) => b.sales - a.sales),
    events: events
      .filter((event) => isSelected(event.venueId) && (!eventId || event.id === eventId))
      .map((event) => ({
        id: event.id,
        name: event.name,
        venueName: venues.find(({ id }) => id === event.venueId).name,
        dateFrom: event.dateFrom,
        dateTo: event.dateTo,
        isFinished: Boolean(event.dateTo) && event.dateTo < today,
        ...toRowTotals(sum(sources.filter((source) => source.eventId === event.id), range)),
        linkUrl: getLinkUrl(event),
      }))
      .sort(compareEvents),
  })
}
