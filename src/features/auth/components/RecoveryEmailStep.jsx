import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { TextField } from '@/components/TextField'
import { recoveryEmailSchema } from '../schemas/password-recovery.schema'
import { AuthCard } from './AuthCard'
import { TextAction } from './TextAction'

/**
 * Pide el email al que se envía el código.
 * @param {{
 *   headingRef: import('react').Ref<HTMLHeadingElement>,
 *   defaultEmail: string,
 *   onSubmit: (form: import('../schemas/password-recovery.schema').RecoveryEmailForm) => void,
 *   isSubmitting: boolean,
 *   errorMessage?: string,
 * }} props
 */
export function RecoveryEmailStep({
  headingRef,
  defaultEmail,
  onSubmit,
  isSubmitting,
  errorMessage,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(recoveryEmailSchema),
    defaultValues: { email: defaultEmail },
  })

  return (
    <AuthCard
      headingRef={headingRef}
      title="¿Olvidaste tu contraseña?"
      description="Escribí el email de tu cuenta y te enviaremos un código de 6 dígitos para crear una contraseña nueva."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {errorMessage && <Alert>{errorMessage}</Alert>}
        <TextField
          label="Email"
          type="email"
          placeholder="nombre@empresa.com"
          autoComplete="username"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button
          type="submit"
          isLoading={isSubmitting}
          loadingLabel="Enviando…"
          className={errors.email ? '' : 'mt-4'}
        >
          Enviarme el código
        </Button>
      </form>
      <TextAction as={Link} to="/ingresar">
        Volver a ingresar
      </TextAction>
    </AuthCard>
  )
}
