import { useMutation } from '@tanstack/react-query'
import { verifyPin } from '../api/shared-view.api'

/** Valida el PIN. `gcTime: 0` evita que quede en memoria después de usarlo. */
export function useVerifyPin() {
  return useMutation({ mutationFn: verifyPin, gcTime: 0 })
}
