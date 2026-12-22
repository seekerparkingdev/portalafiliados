import { useQuery } from '@tanstack/react-query'
import { getEventVenues } from '../api/events.api'

/**
 * Venues del alcance, para el filtro. Si falla, el filtro solo ofrece "Todos mis venues" (D16).
 * @param {number} affiliateId
 */
export function useEventVenues(affiliateId) {
  return useQuery({
    queryKey: ['event-venues', affiliateId],
    queryFn: () => getEventVenues(affiliateId),
  })
}
