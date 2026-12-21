import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateNotificationPreference } from '../api/account.api'

/**
 * Cambia un aviso: envía un solo campo y guarda la respuesta en la caché (D9, FR-029).
 * @param {string} affiliateId
 */
export function useUpdateNotificationPreference(affiliateId) {
  const queryClient = useQueryClient()
  return useMutation({
    /** @param {Partial<import('../schemas/account.schema').NotificationPreferences>} change */
    mutationFn: (change) => updateNotificationPreference(affiliateId, change),
    onSuccess: (preferences) => {
      queryClient.setQueryData(['notification-preferences', affiliateId], preferences)
    },
  })
}
