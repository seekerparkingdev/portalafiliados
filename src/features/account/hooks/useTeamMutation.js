import { useMutation, useQueryClient } from '@tanstack/react-query'

/** Errores después de los que el equipo se vuelve a pedir: la pantalla muestra lo que confirme Seeker. */
const RELOAD_CODES = new Set(['NOT_FOUND', 'ROLE_LAST_ADMIN', 'VALIDATION_ERROR'])

/**
 * Cambio del equipo (D7, FR-022): al terminar bien se recarga el equipo; con `FORBIDDEN_ROLE`, la configuración del
 * afiliado (`['affiliate-access']`, de la feature `auth`, que trae el rol; se nombra la clave sin importarla), para mostrar
 * lo de su rol nuevo.
 * `gcTime: 0`: nada de lo enviado queda en la caché.
 * @template TVariables, TData
 * @param {number} affiliateId
 * @param {(variables: TVariables) => Promise<TData>} mutationFn
 */
export function useTeamMutation(affiliateId, mutationFn) {
  const queryClient = useQueryClient()
  const reloadTeam = () => queryClient.invalidateQueries({ queryKey: ['team', affiliateId] })
  return useMutation({
    mutationFn,
    gcTime: 0,
    // Lo que confirmó Seeker se muestra enseguida; después se recarga el equipo con su orden.
    onSuccess: (member) => {
      queryClient.setQueryData(['team', affiliateId], (team) =>
        team && member?.id
          ? { ...team, items: team.items.map((item) => (item.id === member.id ? member : item)) }
          : team,
      )
      return reloadTeam()
    },
    onError: (error) => {
      if (error?.code === 'FORBIDDEN_ROLE') queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
      else if (RELOAD_CODES.has(error?.code)) reloadTeam()
    },
  })
}
