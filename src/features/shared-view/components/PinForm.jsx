import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { CodeField } from '@/components/CodeField'
import { pinFormSchema } from '../schemas/shared-view.schema'

/** Errores que rechazan el código: se muestran bajo las casillas, que se vacían. */
const PIN_ERROR_MESSAGES = {
  PIN_INVALID: 'El código no es correcto.',
  PIN_LOCKED: 'Demasiados intentos. Probá de nuevo en 15 minutos',
}

/**
 * Pide el PIN de un link protegido.
 * @param {{
 *   headingRef: import('react').Ref<HTMLHeadingElement>,
 *   affiliateName: string,
 *   onSubmit: (form: import('../schemas/shared-view.schema').PinForm) => Promise<void>,
 *   errorCode?: string,
 *   onDismissError: () => void,
 * }} props `onSubmit` falla con un ApiError si el código no se acepta.
 */
export function PinForm({ headingRef, affiliateName, onSubmit, errorCode, onDismissError }) {
  const {
    control,
    handleSubmit,
    setFocus,
    setValue,
    formState: { isValid, isSubmitting },
  } = useForm({
    resolver: zodResolver(pinFormSchema),
    defaultValues: { pin: '' },
    mode: 'onChange',
  })

  const pinErrorMessage = PIN_ERROR_MESSAGES[errorCode]

  const submit = async (form) => {
    try {
      await onSubmit(form)
    } catch (error) {
      // Si falló la conexión, se conservan los dígitos para volver a enviarlos.
      if (!PIN_ERROR_MESSAGES[error.code]) return
      // Con reset() el campo se desregistra y no podría recibir el foco.
      setValue('pin', '', { shouldValidate: true })
      setFocus('pin')
    }
  }

  return (
    <section className="flex w-full max-w-103 flex-col items-center gap-5 self-center rounded-card border border-line bg-white p-6 text-center sm:mt-15 sm:p-8">
      <span className="flex size-13 items-center justify-center rounded-card bg-avatar-soft text-action">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
      </span>
      <div className="flex w-full flex-col gap-1">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl leading-tight font-bold tracking-tight wrap-anywhere outline-none"
        >
          Resultados de {affiliateName}
        </h1>
        <p className="text-sm text-ink-muted">
          Ingresá el código de 6 dígitos que te compartieron.
        </p>
      </div>
      <form noValidate onSubmit={handleSubmit(submit)} className="flex w-full flex-col gap-4.5">
        {errorCode && !pinErrorMessage && (
          <Alert>No pudimos conectarnos. Probá de nuevo.</Alert>
        )}
        <Controller
          control={control}
          name="pin"
          render={({ field }) => (
            <CodeField
              variant="centered"
              label="Código de 6 dígitos"
              value={field.value}
              onChange={(pin) => {
                if (errorCode) onDismissError()
                field.onChange(pin)
              }}
              error={pinErrorMessage}
              inputRef={field.ref}
            />
          )}
        />
        <Button
          type="submit"
          size="lg"
          isDisabled={!isValid}
          isLoading={isSubmitting}
          loadingLabel="Verificando…"
        >
          Ver resultados
        </Button>
      </form>
      <p className="text-xs text-ink-muted">
        Después de 5 intentos fallidos el acceso se bloquea por 15 minutos.
      </p>
    </section>
  )
}
