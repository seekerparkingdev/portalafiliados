import { useMutation } from '@tanstack/react-query'
import { requestRecoveryLink } from '../api/password-recovery.api'

/** Pide el link de recuperación, que llega por email. Sirve también para reenviarlo. */
export function useRequestRecoveryLink() {
  return useMutation({ mutationFn: requestRecoveryLink })
}
