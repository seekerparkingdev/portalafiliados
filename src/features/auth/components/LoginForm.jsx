import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { CheckboxField } from '@/components/CheckboxField'
import { PasswordField } from '@/components/PasswordField'
import { TextField } from '@/components/TextField'
import { loginFormSchema } from '../schemas/auth.schema'

const INVALID_CREDENTIALS_MESSAGE = 'El email o la contraseña no coinciden.'
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'
// Código del backend para la organización suspendida (COMPANY_SUSPEND).
const AFFILIATE_SUSPENDED_CODE = 15001

/**
 * Mensaje bajo el formulario. Por estado y codigo: el texto del backend no se muestra (FR-003, FR-047).
 * @param {import('@/lib/api-error').ApiError} error
 */
function getErrorMessage(error) {
  if (error.status === 403 && error.codigo === AFFILIATE_SUSPENDED_CODE) {
    return 'Tu afiliado está suspendido. Contactá a Seeker para más información.'
  }
  if (error.status === 403) return 'Tu cuenta está suspendida. Si creés que es un error, contactá a Seeker.'
  return DEFAULT_ERROR_MESSAGE
}

/**
 * @param {{
 *   onSubmit: (form: import('../schemas/auth.schema').LoginForm) => void,
 *   isSubmitting: boolean,
 *   error?: import('@/lib/api-error').ApiError | null,
 *   onDismissError: () => void,
 *   defaultEmail?: string,
 * }} props
 */
export function LoginForm({
  onSubmit,
  isSubmitting,
  error,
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
  const isRejected = error?.status === 401
  const credentialOptions = { onChange: () => isRejected && onDismissError() }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {error && !isRejected && <Alert>{getErrorMessage(error)}</Alert>}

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
