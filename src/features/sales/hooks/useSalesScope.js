import { useQuery } from '@tanstack/react-query'
import { getSalesEvents, getSalesVenues } from '../api/sales.api'

/**
 * Venues y eventos para los filtros (D16). Si una consulta falla, ese filtro solo ofrece "todos".
 * @param {number} affiliateId
 * @param {number} [linkedEventId] Evento de la dirección: está en la lista aunque no tenga reservas.
 */
export function useSalesScope(affiliateId, linkedEventId) {
  const venues = useQuery({
    queryKey: ['sales-venues', affiliateId],
    queryFn: () => getSalesVenues(affiliateId),
  })
  const events = useQuery({
    queryKey: ['sales-events', affiliateId, linkedEventId ?? null],
    queryFn: () => getSalesEvents(affiliateId, linkedEventId),
  })
  const { refetch: refetchVenues } = venues
  const { refetch: refetchEvents } = events

  return {
    /** @type {import('../schemas/sales.schema').SalesScope} */
    scope: { venues: venues.data, events: events.data },
    /** Las dos respondieron, bien o mal. */
    isSettled: !venues.isPending && !events.isPending,
    isFetching: venues.isFetching || events.isFetching,
    isError: venues.isError || events.isError,
    isEventsError: events.isError,
    refetchVenues,
    refetchEvents,
  }
}
