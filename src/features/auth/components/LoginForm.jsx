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
  INVALID_CREDENTIALS: 'El email o la contraseña no son correctos.',
}
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'

/**
 * @param {{
 *   onSubmit: (form: import('../schemas/auth.schema').LoginForm) => void,
 *   isSubmitting: boolean,
 *   errorCode?: string,
 * }} props
 */
export function LoginForm({ onSubmit, isSubmitting, errorCode }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '', remember: false },
  })

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {errorCode && <Alert>{ERROR_MESSAGES[errorCode] ?? DEFAULT_ERROR_MESSAGE}</Alert>}

      <TextField
        label="Email"
        type="email"
        autoComplete="username"
        error={errors.email?.message}
        {...register('email')}
      />
      <PasswordField
        label="Contraseña"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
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

      <p className="text-xs leading-tight text-ink-help">
        Es la misma cuenta de Seeker. Si tu usuario pertenece a más de un afiliado, después de
        ingresar elegís con cuál trabajar. Tras 5 intentos fallidos la cuenta se bloquea 15 minutos.
      </p>
    </form>
  )
}
