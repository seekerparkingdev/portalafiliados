import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { CodeField } from '@/components/CodeField'
import { useCountdown } from '../hooks/useCountdown'
import { recoveryCodeSchema } from '../schemas/password-recovery.schema'
import { AuthCard } from './AuthCard'
import { TextAction } from './TextAction'

/** @param {number} seconds */
const formatCountdown = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/**
 * Pide el código recibido por email.
 * @param {{
 *   headingRef: import('react').Ref<HTMLHeadingElement>,
 *   email: string,
 *   onSubmit: (
 *     form: import('../schemas/password-recovery.schema').RecoveryCodeForm,
 *     options: { onRejected: () => void },
 *   ) => void,
 *   isSubmitting: boolean,
 *   codeErrorMessage?: string,
 *   onDismissCodeError: () => void,
 *   errorMessage?: string,
 *   resendAvailableAt: number,
 *   onResend: (options: { onSent: () => void }) => void,
 *   isResending: boolean,
 *   isResent: boolean,
 *   onChangeEmail: () => void,
 * }} props
 */
export function RecoveryCodeStep({
  headingRef,
  email,
  onSubmit,
  isSubmitting,
  codeErrorMessage,
  onDismissCodeError,
  errorMessage,
  resendAvailableAt,
  onResend,
  isResending,
  isResent,
  onChangeEmail,
}) {
  const secondsToResend = useCountdown(resendAvailableAt)
  const {
    control,
    handleSubmit,
    setFocus,
    setValue,
    formState: { isValid },
  } = useForm({
    resolver: zodResolver(recoveryCodeSchema),
    defaultValues: { code: '' },
    mode: 'onChange',
  })

  const restart = () => {
    // Con reset() el campo se desregistra y no podría recibir el foco.
    setValue('code', '', { shouldValidate: true })
    setFocus('code')
  }
  const isBusy = isSubmitting || isResending
  const showsConfirmation = isResent && !codeErrorMessage

  return (
    <AuthCard
      headingRef={headingRef}
      title="Revisá tu email"
      description={`Te enviamos un código de 6 dígitos a ${email}`}
    >
      <form
        noValidate
        onSubmit={handleSubmit((form) => onSubmit(form, { onRejected: restart }))}
        className="flex flex-col gap-4"
      >
        {errorMessage && <Alert>{errorMessage}</Alert>}
        <div className="flex flex-col gap-1.5">
          <Controller
            control={control}
            name="code"
            render={({ field }) => (
              <CodeField
                label="Código de 6 dígitos"
                value={field.value}
                onChange={(code) => {
                  if (codeErrorMessage) onDismissCodeError()
                  field.onChange(code)
                }}
                error={codeErrorMessage}
                inputRef={field.ref}
              />
            )}
          />
          <p role="status" className="text-xs font-semibold text-success empty:hidden">
            {showsConfirmation && '✓ Te enviamos un código nuevo.'}
          </p>
        </div>
        <Button
          type="submit"
          isDisabled={!isValid || isResending}
          isLoading={isSubmitting}
          loadingLabel="Verificando…"
          className={codeErrorMessage || showsConfirmation ? '' : 'mt-3'}
        >
          Verificar código
        </Button>
      </form>
      <div className="flex flex-col gap-2">
        {secondsToResend > 0 ? (
          <p className="py-1 text-center text-13 text-ink-muted">
            Reenviar código en {formatCountdown(secondsToResend)}
          </p>
        ) : (
          <TextAction
            tone="muted"
            onClick={() => !isBusy && onResend({ onSent: restart })}
            aria-disabled={isBusy || undefined}
          >
            {isResending ? 'Enviando…' : 'Reenviar código'}
          </TextAction>
        )}
        <TextAction onClick={() => !isBusy && onChangeEmail()} aria-disabled={isBusy || undefined}>
          Usar otro email
        </TextAction>
      </div>
      <p className="text-center text-xs text-ink-muted">
        ¿No te llegó? Revisá tu bandeja de spam
      </p>
    </AuthCard>
  )
}
