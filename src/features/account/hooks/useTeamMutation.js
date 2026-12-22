import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'

/** Estados después de los que el equipo se vuelve a pedir: ya no es como lo mostraba la pantalla. */
const RELOAD_STATUSES = new Set([404, 409, 422])

/**
 * Cambio del equipo (D7, FR-022): al terminar bien se recarga el equipo; si cambió el acceso, la configuración del
 * afiliado, para mostrar lo de su rol nuevo.
 * `gcTime: 0`: nada de lo enviado queda en la caché.
 * @template TVariables
 * @param {number} affiliateId
 * @param {(variables: TVariables) => Promise<import('../schemas/account.schema').TeamRow>} mutationFn
 */
export function useTeamMutation(affiliateId, mutationFn) {
  const queryClient = useQueryClient()
  const reloadTeam = () => queryClient.invalidateQueries({ queryKey: ['team', affiliateId] })
  const mutation = useMutation({
    mutationFn,
    gcTime: 0,
    // Lo que confirmó Seeker se muestra enseguida; después se recarga el equipo.
    onSuccess: (updated) => {
      queryClient.setQueryData(['team', affiliateId], (rows) =>
        rows?.map((row) => (row.id === updated.id ? updated : row)),
      )
      return reloadTeam()
    },
    onError: (error) => {
      if (RELOAD_STATUSES.has(error?.status)) reloadTeam()
    },
  })
  useAccessLost(mutation.error)
  return mutation
}
