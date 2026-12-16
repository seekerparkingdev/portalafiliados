import { useEffect } from 'react'
import { useSessionStore } from '@/lib/session-store'
import { useLogout } from './useLogout'
import { useMe } from './useMe'

/**
 * Cierra la sesión abierta si es de otra persona que la invitada.
 * @param {string | undefined} invitedEmail Sin valor, la sesión no se toca.
 * @returns {{ isChecking: boolean, isError: boolean, retry: () => void }}
 */
export function useCloseOtherSession(invitedEmail) {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const me = useMe()
  const { mutate: logout } = useLogout()

  const mustCheck = Boolean(invitedEmail) && hasSession
  const isOtherPerson =
    mustCheck && Boolean(me.data) && me.data.email.toLowerCase() !== invitedEmail.toLowerCase()

  useEffect(() => {
    if (isOtherPerson) logout()
  }, [isOtherPerson, logout])

  return {
    isChecking: mustCheck && (me.isPending || isOtherPerson),
    isError: mustCheck && me.isError,
    retry: me.refetch,
  }
}
