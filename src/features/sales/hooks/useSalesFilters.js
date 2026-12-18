import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getOldestStart, getPeriodDates, getToday } from '@/utils/period'

/**
 * @typedef {Object} SalesFilters
 * @property {'week' | 'month' | 'custom'} period
 * @property {string} dateFrom AAAA-MM-DD
 * @property {string} dateTo AAAA-MM-DD
 * @property {string} [venueId]
 * @property {string} [eventId]
 * @property {'all' | 'links' | 'event'} origin
 * @property {'all' | 'pending' | 'confirmed' | 'cancelled'} status
 */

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
 * Con `/ventas?evento=<id>` (desde Eventos), los iniciales son ese evento, su venue y los últimos 12
 * meses; después la dirección vuelve a `/ventas` sin sumar un paso al historial (D12, FR-015).
 * @param {{
 *   country: 'mx' | 'ar',
 *   canChooseOrigin: boolean,
 *   showsCommission: boolean,
 *   scope?: import('../schemas/sales.schema').SalesScope,
 *   isScopeSettled: boolean,
 * }} options `isScopeSettled`: el alcance llegó o falló.
 */
export function useSalesFilters({ country, canChooseOrigin, showsCommission, scope, isScopeSettled }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [pendingEventId, setPendingEventId] = useState(() => searchParams.get('evento') || undefined)
  const [applied, setApplied] = useState(() => getInitialFilters(country))
  const [selectedPeriod, setSelectedPeriod] = useState(applied.period)
  const [page, setPage] = useState(1)

  // El evento de la dirección se aplica cuando se sabe si está en el alcance; si no está, se ignora.
  if (pendingEventId && isScopeSettled) {
    const event = scope?.events.find(({ id }) => id === pendingEventId)
    if (event) {
      const today = getToday(country)
      setApplied((current) => ({
        ...current,
        period: 'custom',
        dateFrom: getOldestStart(today),
        dateTo: today,
        venueId: event.venueId,
        eventId: event.id,
      }))
      setSelectedPeriod('custom')
    }
    setPendingEventId(undefined)
  }

  const hasEventParam = searchParams.has('evento')
  useEffect(() => {
    if (!pendingEventId && hasEventParam) setSearchParams({}, { replace: true })
  }, [pendingEventId, hasEventParam, setSearchParams])

  // Un venue o evento que ya no está en el alcance vuelve a "todos", igual que un evento de otro venue.
  const venue = scope?.venues.find(({ id }) => id === applied.venueId)
  const event = scope?.events.find(({ id }) => id === applied.eventId)
  const venueId = scope && !venue ? undefined : applied.venueId
  const eventId = (scope && !event) || (event && venueId && event.venueId !== venueId) ? undefined : applied.eventId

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
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      ...(venueId && { venueId }),
      ...(eventId && { eventId }),
      ...(canChooseOrigin && { origin: filters.origin }),
      ...(showsCommission && { status: filters.status }),
      page,
    },
    page,
    /** @param {'week' | 'month' | 'custom'} period */
    selectPeriod(period) {
      setSelectedPeriod(period)
      if (period !== 'custom') update({ period, ...getPeriodDates(period, country) })
    },
    /** @param {import('@/utils/period').CustomRange} range */
    applyRange(range) {
      update({ period: 'custom', ...range })
    },
    /** @param {string} id Vacío: todos. */
    selectVenue(id) {
      const nextVenueId = id || undefined
      const keepsEvent = !nextVenueId || !event || event.venueId === nextVenueId
      update({ venueId: nextVenueId, eventId: keepsEvent ? eventId : undefined })
    },
    /** @param {string} id Vacío: todos. */
    selectEvent(id) {
      update({ eventId: id || undefined })
    },
    /** @param {'all' | 'links' | 'event'} origin */
    selectOrigin(origin) {
      update({ origin })
    },
    /** @param {'all' | 'pending' | 'confirmed' | 'cancelled'} status */
    selectStatus(status) {
      update({ status })
    },
    /** "Ver todas": todos los venues, eventos, orígenes y estados, con el mismo período (A2). */
    showAll() {
      update({ venueId: undefined, eventId: undefined, origin: 'all', status: 'all' })
    },
    /** @param {number} nextPage */
    goToPage: setPage,
  }
}
