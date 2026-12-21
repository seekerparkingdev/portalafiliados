import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'
import { AuthCard } from '../components/AuthCard'
import { RecoveryDoneStep } from '../components/RecoveryDoneStep'
import { RecoveryPasswordStep } from '../components/RecoveryPasswordStep'
import { useResetPassword } from '../hooks/useResetPassword'
import { useVerifyResetLink } from '../hooks/useVerifyResetLink'

const LINK_INVALID = 'RESET_LINK_INVALID'
const LINK_INVALID_MESSAGE = 'Este link no es válido o venció. Pedí uno nuevo.'
const CONNECTION_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'
const ERROR_MESSAGES = {
  PASSWORD_SAME: 'La contraseña nueva tiene que ser distinta de la actual.',
  VALIDATION_ERROR: 'Revisá los datos e intentá de nuevo.',
}

/** El link no sirve: inválido, usado o vencido (FR-031, FR-032). @param {{ headingRef?: import('react').Ref<HTMLHeadingElement> }} props */
function InvalidLink({ headingRef }) {
  return (
    <AuthCard headingRef={headingRef} title="¿Olvidaste tu contraseña?">
      <Alert>{LINK_INVALID_MESSAGE}</Alert>
      <Button as={Link} to="/recuperar-contrasena">
        Pedir otro link
      </Button>
    </AuthCard>
  )
}

/** Token y email del link: no se guardan ni se registran (FR-025). */
function useResetLink() {
  const [searchParams] = useSearchParams()
  return { token: searchParams.get('token') ?? '', email: searchParams.get('email') ?? '' }
}

/** Contraseña nueva desde el link del email (FR-031 a FR-035). Pública; con sesión va al panel. */
export default function ResetPasswordPage() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const link = useResetLink()

  if (hasSession) return <Navigate to="/panel" replace />
  if (!link.token || !link.email) {
    return (
      <CenteredLayout>
        <InvalidLink />
      </CenteredLayout>
    )
  }
  return <ResetPassword link={link} />
}

/** @param {{ link: import('../schemas/password-recovery.schema').ResetLink }} props */
function ResetPassword({ link }) {
  const [step, setStep] = useState('password')
  const headingRef = useRef(null)
  const verification = useVerifyResetLink(link)
  const passwordReset = useResetPassword(link)

  const isLinkInvalid =
    verification.error?.code === LINK_INVALID || passwordReset.error?.code === LINK_INVALID

  useEffect(() => {
    if (step === 'done' || isLinkInvalid) headingRef.current?.focus()
  }, [step, isLinkInvalid])

  const handleSave = (form) =>
    passwordReset.mutate(form, {
      onSuccess: () => {
        setStep('done')
        passwordReset.reset()
      },
    })

  let content
  // Hasta comprobarlo en esta visita no se muestra el formulario, aunque haya un resultado anterior.
  if (verification.isPending || !verification.isFetchedAfterMount) {
    content = <Spinner label="Verificando…" className="min-h-40" />
  } else if (isLinkInvalid) {
    content = <InvalidLink headingRef={headingRef} />
  } else if (verification.isError) {
    content = (
      <AuthCard title="¿Olvidaste tu contraseña?">
        <Alert>{CONNECTION_MESSAGE}</Alert>
        <Button onClick={() => verification.refetch()} isLoading={verification.isFetching}>
          Reintentar
        </Button>
      </AuthCard>
    )
  } else if (step === 'done') {
    content = <RecoveryDoneStep headingRef={headingRef} />
  } else {
    content = (
      <RecoveryPasswordStep
        headingRef={headingRef}
        email={link.email}
        onSubmit={handleSave}
        isSubmitting={passwordReset.isPending}
        errorMessage={passwordReset.error && (ERROR_MESSAGES[passwordReset.error.code] ?? CONNECTION_MESSAGE)}
      />
    )
  }

  return <CenteredLayout>{content}</CenteredLayout>
}
