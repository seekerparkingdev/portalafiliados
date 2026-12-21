import { useQuery } from '@tanstack/react-query'
import { getNotificationPreferences } from '../api/account.api'

/**
 * Avisos por email de la persona en el afiliado elegido (D3, FR-028).
 * @param {string} affiliateId
 */
export function useNotificationPreferences(affiliateId) {
  return useQuery({
    queryKey: ['notification-preferences', affiliateId],
    queryFn: () => getNotificationPreferences(affiliateId),
  })
}
