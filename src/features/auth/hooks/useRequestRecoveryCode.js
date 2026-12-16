import { useMutation } from '@tanstack/react-query'
import { requestRecoveryCode } from '../api/password-recovery.api'

/** Pide el código de recuperación, que llega por email. Sirve también para reenviarlo. */
export function useRequestRecoveryCode() {
  return useMutation({ mutationFn: requestRecoveryCode })
}
