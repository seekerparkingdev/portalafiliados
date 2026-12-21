import { useQuery } from '@tanstack/react-query'
import { getSharedView } from '../api/shared-view.api'

const REFRESH_INTERVAL_MS = 5 * 60_000

/**
 * Resultados del link o pedido de PIN (D1). Se actualiza cada 5 minutos mientras la pestaña está a
 * la vista y siempre al volver a ella. Si una actualización falla, `data` conserva lo último.
 *
 * El permiso es parte de la clave: al cambiarlo se consulta de nuevo y no se mezclan respuestas.
 * @param {{ token: string, access: string | null, isEnabled: boolean }} options
 */
export function useSharedView({ token, access, isEnabled }) {
  return useQuery({
    queryKey: ['shared-view', token, { access }],
    queryFn: () => getSharedView({ token, access }),
    enabled: isEnabled,
    refetchInterval: REFRESH_INTERVAL_MS,
    // Por defecto, al volver no se pide nada si pasó menos de 1 minuto.
    refetchOnWindowFocus: 'always',
    gcTime: 0,
  })
}
