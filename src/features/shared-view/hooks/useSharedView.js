import { useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getSharedView } from '../api/shared-view.api'

/** @param {string} token */
const getQueryKey = (token) => ['shared-view', token]

/**
 * Datos del link: de qué afiliado es y si pide PIN. No se conservan al salir.
 * @param {string} token
 * @param {{ isEnabled: boolean }} options
 */
export function useSharedView(token, { isEnabled }) {
  return useQuery({
    queryKey: getQueryKey(token),
    queryFn: () => getSharedView(token),
    enabled: isEnabled,
    gcTime: 0,
  })
}

/**
 * Para cuando los resultados responden que hace falta el PIN: lo anota enseguida, así no se vuelven
 * a pedir sin permiso, y consulta el link otra vez.
 * @param {string} token
 */
export function useRequirePin(token) {
  const queryClient = useQueryClient()

  return useCallback(() => {
    const queryKey = getQueryKey(token)
    queryClient.setQueryData(queryKey, (view) => view && { ...view, requiresPin: true })
    queryClient.invalidateQueries({ queryKey })
  }, [queryClient, token])
}
