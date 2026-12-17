import { useQuery } from '@tanstack/react-query'
import { getSharedResults } from '../api/shared-view.api'

const REFRESH_INTERVAL_MS = 5 * 60_000

/**
 * Resultados del link. Se actualizan cada 5 minutos mientras la pestaña está a la vista y siempre al
 * volver a ella. Si una actualización falla, `data` conserva las últimas cifras.
 *
 * El acceso es parte de la clave: si el link pasa a pedir PIN o el permiso deja de servir, las cifras
 * anteriores se descartan.
 * @param {{ token: string, requiresPin?: boolean, accessToken?: string }} options `requiresPin` falta
 * mientras no se conoce el link o si ya no está disponible: en esos casos no se pide nada.
 */
export function useSharedResults({ token, requiresPin, accessToken }) {
  return useQuery({
    queryKey: ['shared-results', token, { requiresPin, accessToken }],
    queryFn: () =>
      getSharedResults({ token, accessToken: requiresPin ? accessToken : undefined }),
    enabled: requiresPin === false || Boolean(requiresPin && accessToken),
    refetchInterval: REFRESH_INTERVAL_MS,
    // Por defecto, al volver no se pide nada si pasó menos de 1 minuto.
    refetchOnWindowFocus: 'always',
    gcTime: 0,
  })
}
