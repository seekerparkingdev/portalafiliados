import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Button } from '@/components/Button'
import { PendingDesignNotice } from '@/components/PendingDesignNotice'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { ActivationLayout } from '../components/ActivationLayout'
import { ActivationSteps } from '../components/ActivationSteps'
import { DoneStep } from '../components/DoneStep'
import { PasswordStep } from '../components/PasswordStep'
import { PayoutDataStep } from '../components/PayoutDataStep'
import { useActivateAccount } from '../hooks/useActivateAccount'
import { useCloseOtherSession } from '../hooks/useCloseOtherSession'
import { useInvitation } from '../hooks/useInvitation'
import { useSavePayoutData } from '../hooks/useSavePayoutData'

const STEPS = [
  { id: 'password', label: 'Contraseña' },
  { id: 'payout', label: 'Datos para cobrar' },
  { id: 'done', label: 'Listo' },
]

const ERROR_MESSAGES = { VALIDATION_ERROR: 'Revisá los datos e intentá de nuevo.' }
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'

/** @param {Error | null} error */
const getErrorMessage = (error) =>
  error ? (ERROR_MESSAGES[error.code] ?? DEFAULT_ERROR_MESSAGE) : undefined

function BackToLogin() {
  return (
    <Button as={Link} to="/ingresar">
      Ir al ingreso
    </Button>
  )
}

export default function ActivationPage() {
  const { token } = useParams()
  const [step, setStep] = useState('password')
  const [summary, setSummary] = useState(null)
  const headingRef = useRef(null)

  const invitation = useInvitation(token)
  const isValid = invitation.data?.status === 'valid'
  const { affiliateId, affiliateName, email } = isValid ? invitation.data : {}

  const activation = useActivateAccount({ token, affiliateId })
  const payoutData = useSavePayoutData(affiliateId)

  // Después de activar, la sesión ya es de la persona invitada.
  const isBeforeActivation = step === 'password' && !activation.isPending && !activation.isSuccess
  const otherSession = useCloseOtherSession(isBeforeActivation ? email : undefined)

  useEffect(() => {
    if (step !== 'password') headingRef.current?.focus()
  }, [step])

  if (invitation.isError || otherSession.isError) {
    const retry = invitation.isError ? invitation.refetch : otherSession.retry
    return (
      <CenteredLayout>
        <StatusCard
          title="No pudimos abrir tu invitación"
          description="Revisá tu conexión y probá de nuevo."
        >
          <Button onClick={() => retry()} isLoading={invitation.isFetching}>
            Reintentar
          </Button>
        </StatusCard>
      </CenteredLayout>
    )
  }

  if (invitation.isPending || otherSession.isChecking) return <Spinner className="min-h-svh" />

  // Provisional: la historia 5 explica cada caso (vencida, usada o inválida).
  if (!isValid) {
    return (
      <CenteredLayout>
        <StatusCard
          title="Este enlace no está disponible"
          description="Si ya activaste tu cuenta, ingresá con tu email y contraseña."
        >
          <BackToLogin />
        </StatusCard>
      </CenteredLayout>
    )
  }

  if (invitation.data.hasSeekerAccount) {
    return <Navigate to="/ingresar" replace state={{ email, affiliateName }} />
  }

  if (!invitation.data.requiresPayoutData) {
    return (
      <CenteredLayout>
        <PendingDesignNotice
          title="Activá tu cuenta"
          description="Estamos preparando esta pantalla. Todavía no está disponible."
        >
          <BackToLogin />
        </PendingDesignNotice>
      </CenteredLayout>
    )
  }

  const handleActivate = (form) =>
    activation.mutate(form, {
      onSuccess: () => {
        setStep('payout')
        activation.reset()
      },
    })

  const handleSavePayoutData = (form) =>
    payoutData.mutate(form, {
      onSuccess: (savedSummary) => {
        setSummary(savedSummary)
        setStep('done')
        payoutData.reset()
      },
    })

  return (
    <ActivationLayout affiliateName={affiliateName}>
      <ActivationSteps steps={STEPS} currentId={step} />
      {step === 'password' && (
        <PasswordStep
          email={email}
          onSubmit={handleActivate}
          isSubmitting={activation.isPending}
          errorMessage={getErrorMessage(activation.error)}
        />
      )}
      {step === 'payout' && (
        <PayoutDataStep
          headingRef={headingRef}
          onSubmit={handleSavePayoutData}
          onSkip={() => setStep('done')}
          isSubmitting={payoutData.isPending}
          errorMessage={getErrorMessage(payoutData.error)}
        />
      )}
      {step === 'done' && <DoneStep headingRef={headingRef} summary={summary} />}
    </ActivationLayout>
  )
}
