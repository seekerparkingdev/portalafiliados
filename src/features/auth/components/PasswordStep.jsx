import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { CheckboxField } from '@/components/CheckboxField'
import { PasswordField } from '@/components/PasswordField'
import { TextField } from '@/components/TextField'
import { LEGAL_LINKS } from '@/config/legal-links'
import { passwordStepSchema } from '../schemas/invitation.schema'
import { RenewalConfirmation } from './RenewalConfirmation'
import { StepHeading } from './StepHeading'

/** Muestra solo el texto mientras no haya dirección. */
function LegalLink({ href, children }) {
  if (!href) return children

  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-action underline">
      {children}
    </a>
  )
}

/**
 * Paso 1: crear la contraseña.
 * @param {{
 *   email: string,
 *   onSubmit: (form: import('../schemas/invitation.schema').PasswordStepForm) => void,
 *   isSubmitting: boolean,
 *   errorMessage?: string,
 *   onRenew: () => void,
 *   isRenewing: boolean,
 *   isRenewed: boolean,
 *   renewalErrorMessage?: string,
 * }} props
 */
export function PasswordStep({
  email,
  onSubmit,
  isSubmitting,
  errorMessage,
  onRenew,
  isRenewing,
  isRenewed,
  renewalErrorMessage,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(passwordStepSchema),
    defaultValues: { password: '', passwordConfirmation: '', acceptedTerms: false },
  })

  return (
    <>
      <StepHeading
        title="Creá tu contraseña"
        description="Es la que vas a usar para entrar a tu panel. Tiene que tener al menos 8 caracteres."
      />
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <TextField
          size="lg"
          label="Correo de acceso"
          type="email"
          autoComplete="username"
          value={email}
          readOnly
        />
        <PasswordField
          size="lg"
          label="Contraseña"
          placeholder="Mínimo 8 caracteres"
          help="Usá letras, números, mayúsculas y minúsculas. Evitá tu nombre o tu correo."
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          size="lg"
          label="Repetir contraseña"
          placeholder="Escribila de nuevo"
          autoComplete="new-password"
          error={errors.passwordConfirmation?.message}
          {...register('passwordConfirmation')}
        />
        <CheckboxField
          label={
            <span className="text-sm">
              Acepto los{' '}
              <LegalLink href={LEGAL_LINKS.affiliateTerms}>
                términos del programa de afiliados
              </LegalLink>{' '}
              y el <LegalLink href={LEGAL_LINKS.privacyNotice}>aviso de privacidad</LegalLink>.
            </span>
          }
          error={errors.acceptedTerms?.message}
          {...register('acceptedTerms')}
        />
        {errorMessage && <Alert>{errorMessage}</Alert>}
        <Button type="submit" size="lg" isLoading={isSubmitting} loadingLabel="Creando tu cuenta…">
          Continuar
        </Button>
      </form>
      {renewalErrorMessage && <Alert>{renewalErrorMessage}</Alert>}
      {isRenewed ? (
        <RenewalConfirmation />
      ) : (
        <p className="text-xs text-ink-muted">
          ¿El enlace venció?{' '}
          <button
            type="button"
            onClick={() => !isRenewing && onRenew()}
            aria-disabled={isRenewing || undefined}
            className="cursor-pointer rounded-field py-1 underline hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action aria-disabled:cursor-progress"
          >
            {isRenewing ? 'Pidiendo…' : 'Pedí uno nuevo.'}
          </button>
        </p>
      )}
    </>
  )
}
