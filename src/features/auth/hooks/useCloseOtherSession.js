import { useEffect } from 'react'
import { useSessionStore } from '@/lib/session-store'
import { useLogout } from './useLogout'
import { useMe } from './useMe'

/**
 * Cierra la sesión abierta si es de otra persona que la invitada. Se compara el email de la invitación (el
 * mismo del enlace) con el de la sesión; sin afiliados no se sabe de quién es, y se cierra.
 * @param {string | undefined} invitedEmail Sin valor, la sesión no se toca.
 * @returns {{ isChecking: boolean, isError: boolean, retry: () => void }}
 */
export function useCloseOtherSession(invitedEmail) {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const me = useMe()
  const { mutate: logout } = useLogout()

  const mustCheck = Boolean(invitedEmail) && hasSession
  const sessionEmail = me.data?.[0]?.user.email
  const isOtherPerson =
    mustCheck && Boolean(me.data) && sessionEmail?.toLowerCase() !== invitedEmail.toLowerCase()

  useEffect(() => {
    if (isOtherPerson) logout()
  }, [isOtherPerson, logout])

  return {
    isChecking: mustCheck && (me.isPending || isOtherPerson),
    isError: mustCheck && me.isError,
    retry: me.refetch,
  }
}
