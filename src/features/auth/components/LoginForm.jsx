import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { CheckboxField } from '@/components/CheckboxField'
import { PasswordField } from '@/components/PasswordField'
import { TextField } from '@/components/TextField'
import { loginFormSchema } from '../schemas/auth.schema'

const ERROR_MESSAGES = {
  LOGIN_LOCKED: 'Demasiados intentos. Probá de nuevo en 15 minutos',
}
const INVALID_CREDENTIALS_MESSAGE = 'El email o la contraseña no coinciden.'
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'

/**
 * @param {{
 *   onSubmit: (form: import('../schemas/auth.schema').LoginForm) => void,
 *   isSubmitting: boolean,
 *   errorCode?: string,
 *   onDismissError: () => void,
 *   defaultEmail?: string,
 * }} props
 */
export function LoginForm({
  onSubmit,
  isSubmitting,
  errorCode,
  onDismissError,
  defaultEmail = '',
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: defaultEmail, password: '', remember: false },
  })

  // Se marcan los dos campos para no revelar cuál falló; editar cualquiera quita la marca.
  const isRejected = errorCode === 'INVALID_CREDENTIALS'
  const credentialOptions = { onChange: () => isRejected && onDismissError() }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {errorCode && !isRejected && (
        <Alert>{ERROR_MESSAGES[errorCode] ?? DEFAULT_ERROR_MESSAGE}</Alert>
      )}

      <TextField
        label="Email"
        type="email"
        autoComplete="username"
        error={errors.email?.message}
        isInvalid={isRejected || Boolean(errors.email)}
        {...register('email', credentialOptions)}
      />
      <PasswordField
        label="Contraseña"
        autoComplete="current-password"
        error={errors.password?.message ?? (isRejected ? INVALID_CREDENTIALS_MESSAGE : undefined)}
        {...register('password', credentialOptions)}
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <CheckboxField label="Recordarme" {...register('remember')} />
        <Link
          to="/recuperar-contrasena"
          className="rounded-field text-13 font-semibold text-action hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <Button type="submit" isLoading={isSubmitting} loadingLabel="Ingresando…">
        Ingresar
      </Button>
    </form>
  )
}
