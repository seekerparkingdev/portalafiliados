import { useEffect, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { ActivationLayout } from '../components/ActivationLayout'
import { ActivationSteps } from '../components/ActivationSteps'
import { DoneStep } from '../components/DoneStep'
import { InvitationStatus } from '../components/InvitationStatus'
import { PasswordStep } from '../components/PasswordStep'
import { PayoutDataStep } from '../components/PayoutDataStep'
import { useActivateAccount } from '../hooks/useActivateAccount'
import { useCloseOtherSession } from '../hooks/useCloseOtherSession'
import { useInvitation } from '../hooks/useInvitation'
import { useRenewInvitation } from '../hooks/useRenewInvitation'
import { useSavePayoutData } from '../hooks/useSavePayoutData'

const PASSWORD_STEP = { id: 'password', label: 'Contraseña' }
const PAYOUT_STEP = { id: 'payout', label: 'Datos para cobrar' }
const DONE_STEP = { id: 'done', label: 'Listo' }

// El enlace puede dejar de servir mientras la persona completa el paso 1.
const STATUS_BY_ERROR = {
  INVITATION_EXPIRED: 'expired',
  INVITATION_USED: 'used',
  INVITATION_INVALID: 'invalid',
}

const ERROR_MESSAGES = { VALIDATION_ERROR: 'Revisá los datos e intentá de nuevo.' }
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'

/** @param {Error | null} error */
const getErrorMessage = (error) =>
  error ? (ERROR_MESSAGES[error.code] ?? DEFAULT_ERROR_MESSAGE) : undefined

export default function ActivationPage() {
  const { token } = useParams()
  const [step, setStep] = useState('password')
  const [payoutResult, setPayoutResult] = useState({ status: 'notRequired' })
  const headingRef = useRef(null)

  const invitation = useInvitation(token)
  const isValid = invitation.data?.status === 'valid'
  const { affiliateId, affiliateName, email, role } = isValid ? invitation.data : {}
  const isReadOnly = role === 'viewer'
  // A Lectura no se le piden nunca, aunque la API lo indique por error.
  const needsPayoutData = isValid && invitation.data.requiresPayoutData && !isReadOnly

  const activation = useActivateAccount({ token, affiliateId })
  const payoutData = useSavePayoutData(affiliateId)
  const renewal = useRenewInvitation(token)

  const status = STATUS_BY_ERROR[activation.error?.code] ?? invitation.data?.status
  const renewalProps = {
    onRenew: () => renewal.mutate(),
    isRenewing: renewal.isPending,
    isRenewed: renewal.isSuccess,
    renewalErrorMessage: getErrorMessage(renewal.error),
  }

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

  if (status !== 'valid') {
    return (
      <CenteredLayout>
        <InvitationStatus status={status} {...renewalProps} />
      </CenteredLayout>
    )
  }

  if (invitation.data.hasSeekerAccount) {
    return <Navigate to="/ingresar" replace state={{ email, affiliateName }} />
  }

  const steps = needsPayoutData
    ? [PASSWORD_STEP, PAYOUT_STEP, DONE_STEP]
    : [PASSWORD_STEP, DONE_STEP]

  const handleActivate = (form) =>
    activation.mutate(form, {
      onSuccess: () => {
        setStep(needsPayoutData ? 'payout' : 'done')
        activation.reset()
      },
    })

  const finishPayoutStep = (result) => {
    setPayoutResult(result)
    setStep('done')
    // También descarta el error de un intento anterior, por si vuelve a este paso.
    payoutData.reset()
  }

  const handleSavePayoutData = (form) =>
    payoutData.mutate(form, {
      onSuccess: (summary) => finishPayoutStep({ status: 'saved', summary }),
      onError: (error) => {
        if (error.code === 'PAYOUT_DATA_EXISTS') finishPayoutStep({ status: 'alreadyLoaded' })
      },
    })

  return (
    <ActivationLayout affiliateName={affiliateName} isReadOnly={isReadOnly}>
      <ActivationSteps steps={steps} currentId={step} />
      {step === 'password' && (
        <PasswordStep
          email={email}
          onSubmit={handleActivate}
          isSubmitting={activation.isPending}
          errorMessage={getErrorMessage(activation.error)}
          {...renewalProps}
        />
      )}
      {step === 'payout' && (
        <PayoutDataStep
          headingRef={headingRef}
          onSubmit={handleSavePayoutData}
          onSkip={() => finishPayoutStep({ status: 'pending' })}
          isSubmitting={payoutData.isPending}
          errorMessage={getErrorMessage(payoutData.error)}
        />
      )}
      {step === 'done' && (
        <DoneStep
          headingRef={headingRef}
          payoutStatus={payoutResult.status}
          summary={payoutResult.summary}
          isReadOnly={isReadOnly}
          onLoadPayoutData={() => setStep('payout')}
        />
      )}
    </ActivationLayout>
  )
}
