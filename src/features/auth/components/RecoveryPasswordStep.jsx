import { useId } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { PasswordField } from '@/components/PasswordField'
import { recoveryPasswordSchema } from '../schemas/password-recovery.schema'
import { AuthCard } from './AuthCard'
import { PasswordRequirements } from './PasswordRequirements'

/**
 * Crea la contraseña nueva (FR-034). No avisa del cierre de otras sesiones: el backend no las cierra.
 * @param {{
 *   headingRef: import('react').Ref<HTMLHeadingElement>,
 *   email: string,
 *   onSubmit: (form: import('../schemas/password-recovery.schema').RecoveryPasswordForm) => void,
 *   isSubmitting: boolean,
 *   errorMessage?: string,
 * }} props
 */
export function RecoveryPasswordStep({
  headingRef,
  email,
  onSubmit,
  isSubmitting,
  errorMessage,
}) {
  const requirementsId = useId()
  const {
    control,
    register,
    handleSubmit,
    trigger,
    formState: { errors, isValid, touchedFields },
  } = useForm({
    resolver: zodResolver(recoveryPasswordSchema),
    defaultValues: { password: '', password_confirmation: '' },
    // Avisa al salir del campo y, desde entonces, al escribir.
    mode: 'onTouched',
  })
  const password = useWatch({ control, name: 'password' })

  return (
    <AuthCard headingRef={headingRef} title="Creá una contraseña nueva">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Oculto: le dice al gestor de contraseñas qué cuenta actualizar. */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        {errorMessage && <Alert>{errorMessage}</Alert>}
        <div className="flex flex-col gap-2">
          <PasswordField
            label="Contraseña nueva"
            autoComplete="new-password"
            aria-describedby={requirementsId}
            {...register('password', {
              // La repetición depende de este campo: se vuelve a comprobar si ya se completó.
              onChange: () => touchedFields.password_confirmation && trigger('password_confirmation'),
            })}
          />
          <PasswordRequirements id={requirementsId} password={password} />
        </div>
        <PasswordField
          label="Repetir contraseña"
          autoComplete="new-password"
          error={errors.password_confirmation?.message}
          {...register('password_confirmation')}
        />
        <Button
          type="submit"
          isDisabled={!isValid}
          isLoading={isSubmitting}
          loadingLabel="Guardando…"
          className={errors.password_confirmation ? '' : 'mt-4'}
        >
          Guardar contraseña
        </Button>
      </form>
    </AuthCard>
  )
}
