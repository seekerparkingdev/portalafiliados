import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getPeriodDates } from '@/utils/period'

/** @typedef {'week' | 'month' | 'custom' | 'all'} SalesPeriod `all`: "Todas las fechas", solo con un evento (D15). */

/**
 * @typedef {Object} SalesFilters
 * @property {SalesPeriod} period
 * @property {string} [dateFrom] AAAA-MM-DD. Falta con `all`.
 * @property {string} [dateTo] AAAA-MM-DD. Falta con `all`.
 * @property {number} [venueId]
 * @property {number} [eventId]
 * @property {'all' | 'links' | 'event'} origin
 * @property {'all' | 'pending' | 'confirmed' | 'cancelled'} status
 */

/** @type {Pick<SalesFilters, 'period' | 'dateFrom' | 'dateTo'>} */
const ALL_DATES = { period: 'all', dateFrom: undefined, dateTo: undefined }

/**
 * Filtros con los que se abre Ventas (data-model.md).
 * @param {'mx' | 'ar'} country
 * @returns {SalesFilters}
 */
const getInitialFilters = (country) => ({
  period: 'month',
  ...getPeriodDates('month', country),
  origin: 'all',
  status: 'all',
})

/**
 * Filtros y página elegidos en Ventas. No se guardan: al salir o cambiar de afiliado vuelven los
 * iniciales (FR-014). El período elegido y el aplicado van aparte, como Mi panel: "Personalizado" no
 * cambia los resultados hasta aplicar un rango. Cualquier cambio de filtro vuelve a la página 1 (D13).
 *
 * Con `/ventas?evento=<id>` (desde Eventos), los iniciales son ese evento, su venue y "Todas las fechas";
 * después la dirección vuelve a `/ventas` sin sumar un paso al historial (D12, D15, FR-015).
 * @param {{
 *   country: 'mx' | 'ar',
 *   canChooseOrigin: boolean,
 *   showsCommission: boolean,
 *   scope: import('../schemas/sales.schema').SalesScope,
 *   isScopeSettled: boolean,
 *   linkedEventId?: number,
 * }} options `isScopeSettled`: venues y eventos llegaron o fallaron. `linkedEventId`: evento de la dirección.
 */
export function useSalesFilters({ country, canChooseOrigin, showsCommission, scope, isScopeSettled, linkedEventId }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [pendingEventId, setPendingEventId] = useState(linkedEventId)
  const [applied, setApplied] = useState(() => getInitialFilters(country))
  const [selectedPeriod, setSelectedPeriod] = useState(applied.period)
  const [page, setPage] = useState(1)

  // El evento de la dirección se aplica cuando se sabe si está en el alcance; si no está, se ignora. Si los
  // eventos fallaron sigue pendiente, para no perderlo al reintentar.
  if (pendingEventId && isScopeSettled && scope.events) {
    const event = scope.events.find(({ id }) => id === pendingEventId)
    if (event) {
      setApplied((current) => ({
        ...current,
        ...ALL_DATES,
        venueId: event.venue_id ?? undefined,
        eventId: event.id,
      }))
      setSelectedPeriod('all')
    }
    setPendingEventId(undefined)
  }

  const hasEventParam = searchParams.has('evento')
  useEffect(() => {
    if (!pendingEventId && hasEventParam) setSearchParams({}, { replace: true })
  }, [pendingEventId, hasEventParam, setSearchParams])

  // Un venue o evento que ya no está en el alcance vuelve a "todos", igual que un evento de otro venue.
  const venue = scope.venues?.find(({ id }) => id === applied.venueId)
  const event = scope.events?.find(({ id }) => id === applied.eventId)
  const venueId = scope.venues && !venue ? undefined : applied.venueId
  const isEventLost = (scope.events && !event) || (event && venueId && event.venue_id !== venueId)
  const eventId = isEventLost ? undefined : applied.eventId

  // Sin evento no hay "Todas las fechas": vuelve a "Este mes" (FR-013).
  const losesAllDates = applied.period === 'all' && !eventId
  const isFilterLost = venueId !== applied.venueId || eventId !== applied.eventId
  if (losesAllDates || isFilterLost) {
    setApplied((current) => ({
      ...current,
      venueId,
      eventId,
      ...(losesAllDates && { period: 'month', ...getPeriodDates('month', country) }),
    }))
    if (losesAllDates && selectedPeriod === 'all') setSelectedPeriod('month')
    if (isFilterLost) setPage(1)
  }

  /** @type {SalesFilters} */
  const filters = { ...applied, venueId, eventId }

  /** @param {Partial<SalesFilters>} changes */
  const update = (changes) => {
    setApplied((current) => ({ ...current, ...changes }))
    setPage(1)
  }

  // Filtros en uso además del período, para "Filtros (n)" en el celular (A6).
  const activeCount = [
    venueId,
    eventId,
    canChooseOrigin && filters.origin !== 'all',
    showsCommission && filters.status !== 'all',
  ].filter(Boolean).length

  return {
    filters,
    selectedPeriod,
    activeCount,
    /** Mientras se resuelve el evento de la dirección no se piden reservas. */
    isReady: !pendingEventId,
    /** @type {import('../schemas/sales.schema').SalesQuery} */
    query: {
      ...(filters.dateFrom && { dateFrom: filters.dateFrom, dateTo: filters.dateTo }),
      ...(venueId && { venueId }),
      ...(eventId && { eventId }),
      ...(canChooseOrigin && { origin: filters.origin }),
      ...(showsCommission && { status: filters.status }),
      page,
    },
    page,
    /** @param {SalesPeriod} period */
    selectPeriod(period) {
      setSelectedPeriod(period)
      if (period === 'all') update(ALL_DATES)
      else if (period !== 'custom') update({ period, ...getPeriodDates(period, country) })
    },
    /** @param {import('@/utils/period').CustomRange} range */
    applyRange(range) {
      update({ period: 'custom', ...range })
    },
    /** @param {number} [nextVenueId] Sin él: todos. */
    selectVenue(nextVenueId) {
      const keepsEvent = !nextVenueId || !event || event.venue_id === nextVenueId
      update({ venueId: nextVenueId, eventId: keepsEvent ? eventId : undefined })
    },
    /** @param {number} [nextEventId] Sin él: todos. */
    selectEvent(nextEventId) {
      update({ eventId: nextEventId })
    },
    /** @param {'all' | 'links' | 'event'} origin */
    selectOrigin(origin) {
      update({ origin })
    },
    /** @param {'all' | 'pending' | 'confirmed' | 'cancelled'} status */
    selectStatus(status) {
      update({ status })
    },
    /** "Ver todas": todos los venues, eventos, orígenes y estados. Mantiene el período, salvo "Todas las fechas" (A2). */
    showAll() {
      update({ venueId: undefined, eventId: undefined, origin: 'all', status: 'all' })
    },
    /** @param {number} nextPage */
    goToPage: setPage,
  }
}
