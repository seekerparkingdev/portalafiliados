import { Alert } from '@/components/Alert'
import { useCountdown } from '../hooks/useCountdown'
import { AuthCard } from './AuthCard'
import { TextAction } from './TextAction'

/** @param {number} seconds */
const formatCountdown = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/**
 * "Revisá tu email": indica abrir el link y permite reenviarlo tras la espera (FR-030, FR-033). Muestra el
 * email escrito, tenga cuenta o no.
 * @param {{
 *   headingRef: import('react').Ref<HTMLHeadingElement>,
 *   email: string,
 *   resendAvailableAt: number,
 *   onResend: () => void,
 *   isResending: boolean,
 *   isResent: boolean,
 *   errorMessage?: string,
 *   onChangeEmail: () => void,
 * }} props
 */
export function RecoveryCheckEmailStep({
  headingRef,
  email,
  resendAvailableAt,
  onResend,
  isResending,
  isResent,
  errorMessage,
  onChangeEmail,
}) {
  const secondsToResend = useCountdown(resendAvailableAt)

  return (
    <AuthCard
      headingRef={headingRef}
      title="Revisá tu email"
      description={`Te enviamos un link a ${email}. Abrilo para crear una contraseña nueva: vale por 60 minutos.`}
    >
      {errorMessage && <Alert>{errorMessage}</Alert>}
      <p role="status" className="text-center text-xs font-semibold text-success empty:hidden">
        {isResent && '✓ Te enviamos un link nuevo.'}
      </p>
      <div className="flex flex-col gap-2">
        {secondsToResend > 0 ? (
          <p className="py-1 text-center text-13 text-ink-muted">Reenviar link en {formatCountdown(secondsToResend)}</p>
        ) : (
          <TextAction
            tone="muted"
            onClick={() => !isResending && onResend()}
            aria-disabled={isResending || undefined}
          >
            {isResending ? 'Enviando…' : 'Reenviar link'}
          </TextAction>
        )}
        <TextAction onClick={() => !isResending && onChangeEmail()} aria-disabled={isResending || undefined}>
          Usar otro email
        </TextAction>
      </div>
      <p className="text-center text-xs text-ink-muted">¿No te llegó? Revisá tu bandeja de spam</p>
    </AuthCard>
  )
}
