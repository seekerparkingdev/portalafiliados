import { useState } from 'react'
import { getPeriodDates } from '@/utils/period'

/**
 * Filtros con los que se abre el panel (data-model.md). Con los mismos valores, el resumen y los
 * resultados son un solo pedido.
 * @param {'mx' | 'ar'} country
 * @param {boolean} canChooseOrigin
 * @returns {import('../schemas/dashboard.schema').DashboardFilters}
 */
export const getInitialFilters = (country, canChooseOrigin) => ({
  period: 'week',
  ...getPeriodDates('week', country),
  groupBy: 'week',
  origin: canChooseOrigin ? 'all' : undefined,
})

/**
 * Id de una opción del selector, que trabaja con texto. Vacío: todos.
 * @param {string} value
 */
const toId = (value) => (value ? Number(value) : undefined)

/**
 * Filtros elegidos en la página. No usa la dirección ni guarda nada: al cambiar de afiliado la página
 * se monta de nuevo y vuelven los iniciales (FR-008 a FR-011).
 *
 * El período elegido y el aplicado van aparte: "Personalizado" no cambia los resultados hasta aplicar
 * un rango.
 * @param {{
 *   country: 'mx' | 'ar',
 *   canChooseOrigin: boolean,
 *   scope?: import('../schemas/dashboard.schema').AffiliateScope,
 * }} options
 */
export function useDashboardFilters({ country, canChooseOrigin, scope }) {
  const [applied, setApplied] = useState(() => getInitialFilters(country, canChooseOrigin))
  const [selectedPeriod, setSelectedPeriod] = useState(applied.period)

  // Un venue o evento que ya no está en el alcance vuelve a "todos", igual que un evento de otro venue.
  const venue = scope?.venues.find(({ id }) => id === applied.venueId)
  const event = scope?.events.find(({ id }) => id === applied.eventId)
  const venueId = scope && !venue ? undefined : applied.venueId
  const eventId = (scope && !event) || (event && venueId && event.venue_id !== venueId) ? undefined : applied.eventId

  /** @type {import('../schemas/dashboard.schema').DashboardFilters} */
  const filters = { ...applied, venueId, eventId }

  /** @param {Partial<import('../schemas/dashboard.schema').DashboardFilters>} changes */
  const update = (changes) => setApplied((current) => ({ ...current, ...changes }))

  return {
    filters,
    selectedPeriod,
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
      const nextVenueId = toId(id)
      const keepsEvent = !nextVenueId || !event || event.venue_id === nextVenueId
      update({ venueId: nextVenueId, eventId: keepsEvent ? eventId : undefined })
    },
    /** @param {string} id Vacío: todos. */
    selectEvent(id) {
      update({ eventId: toId(id) })
    },
    /** @param {'all' | 'links'} origin */
    selectOrigin(origin) {
      update({ origin })
    },
    /** @param {'week' | 'month'} groupBy */
    selectGroupBy(groupBy) {
      update({ groupBy })
    },
  }
}
