import { useEffect, useRef, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { getInvitationErrorStatus, RENEWAL_TOO_SOON_CODIGO } from '../api/invitations.api'
import { PAYOUT_DATA_EXISTS_CODIGO } from '../api/payout-data.api'
import { ActivationLayout } from '../components/ActivationLayout'
import { ActivationSteps } from '../components/ActivationSteps'
import { DoneStep } from '../components/DoneStep'
import { InvitationStatus } from '../components/InvitationStatus'
import { PasswordStep } from '../components/PasswordStep'
import { PayoutDataStep } from '../components/PayoutDataStep'
import { useActivateAccount } from '../hooks/useActivateAccount'
import { useCloseOtherSession } from '../hooks/useCloseOtherSession'
import { useCountdown } from '../hooks/useCountdown'
import { useInvitation } from '../hooks/useInvitation'
import { useRenewInvitation } from '../hooks/useRenewInvitation'
import { useSavePayoutData } from '../hooks/useSavePayoutData'
import { PASSWORD_STEP_FIELD_MESSAGES } from '../schemas/invitation.schema'

const PASSWORD_STEP = { id: 'password', label: 'Contraseña' }
const PAYOUT_STEP = { id: 'payout', label: 'Datos para cobrar' }
const DONE_STEP = { id: 'done', label: 'Listo' }

const VALIDATION_MESSAGE = 'Revisá los datos e intentá de nuevo.'

// Pedir una invitación nueva antes de tiempo (429). El backend no dice cuánto falta: la espera cuenta desde
// la respuesta (FR-021).
const RENEWAL_WAITS = {
  tooSoon: {
    ms: 10 * 60 * 1000,
    message: 'Ya te mandamos una invitación hace menos de 10 minutos. Revisá tu email o probá de nuevo en un rato.',
  },
  tooMany: { ms: 60 * 1000, message: 'Hiciste muchos pedidos seguidos. Probá de nuevo en un minuto.' },
}

/** @param {import('@/lib/api-error').ApiError | null} error */
function getRenewalWait(error) {
  if (error?.status !== 429) return null
  return error.codigo === RENEWAL_TOO_SOON_CODIGO ? RENEWAL_WAITS.tooSoon : RENEWAL_WAITS.tooMany
}
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'

/**
 * Mensaje general de un error. Un 422 con campos conocidos se muestra en los campos, sin mensaje general.
 * @param {import('@/lib/api-error').ApiError | null} error
 * @param {string[]} [knownFields]
 */
function getErrorMessage(error, knownFields = []) {
  if (!error) return undefined
  if (error.code !== 'VALIDATION_ERROR') return DEFAULT_ERROR_MESSAGE
  const isShownInFields = knownFields.some((field) => error.fieldErrors?.[field])
  return isShownInFields ? undefined : VALIDATION_MESSAGE
}

/** Tarjeta de error de conexión al abrir o activar la invitación. @param {{ onRetry: () => void, isRetrying: boolean }} props */
function ConnectionError({ onRetry, isRetrying }) {
  return (
    <CenteredLayout>
      <StatusCard title="No pudimos abrir tu invitación" description="Revisá tu conexión y probá de nuevo.">
        <Button onClick={onRetry} isLoading={isRetrying}>
          Reintentar
        </Button>
      </StatusCard>
    </CenteredLayout>
  )
}

/** Token y email del enlace: no se guardan ni se registran (FR-025). */
function useInvitationLink() {
  const [searchParams] = useSearchParams()
  return { token: searchParams.get('token') ?? '', email: searchParams.get('email') ?? '' }
}

export default function ActivationPage() {
  const link = useInvitationLink()
  // Sin token o sin email, el enlace está incompleto: no se consulta al backend.
  if (!link.token || !link.email) {
    return (
      <CenteredLayout>
        <InvitationStatus status="invalid" />
      </CenteredLayout>
    )
  }
  return <Activation link={link} />
}

/** @param {{ link: { token: string, email: string } }} props */
function Activation({ link }) {
  const [step, setStep] = useState('password')
  const [payoutResult, setPayoutResult] = useState({ status: 'notRequired' })
  const [renewalBlockedUntil, setRenewalBlockedUntil] = useState(0)
  const isRenewalBlocked = useCountdown(renewalBlockedUntil) > 0
  const headingRef = useRef(null)

  const lookup = useInvitation(link)
  const invitation = lookup.data?.status === 'valid' ? lookup.data.invitation : null
  const isReadOnly = invitation?.role === 'read'
  // A Lectura no se le piden nunca, aunque la API lo indique por error (FR-019).
  const needsPayoutData = Boolean(invitation?.asks_billing_data) && !isReadOnly
  const needsPassword = invitation?.needs_password ?? true

  const activation = useActivateAccount({ ...link, needsPassword })
  const payoutData = useSavePayoutData(invitation?.affiliate.id)
  const renewal = useRenewInvitation(link)

  // El enlace puede dejar de servir mientras la persona completa el paso 1 o pide uno nuevo.
  const status =
    getInvitationErrorStatus(activation.error) ??
    getInvitationErrorStatus(renewal.error) ??
    lookup.data?.status
  const renewalWait = getRenewalWait(renewal.error)
  const renewalProps = {
    onRenew: () =>
      renewal.mutate(undefined, {
        onError: (error) => {
          const wait = getRenewalWait(error)
          if (wait) setRenewalBlockedUntil(Date.now() + wait.ms)
        },
      }),
    isRenewing: renewal.isPending,
    isRenewed: renewal.isSuccess,
    isRenewalBlocked,
    // Terminada la espera, el mensaje se va y se puede volver a pedir.
    renewalErrorMessage: renewalWait
      ? isRenewalBlocked
        ? renewalWait.message
        : undefined
      : getInvitationErrorStatus(renewal.error)
        ? undefined
        : getErrorMessage(renewal.error),
  }

  // Después de activar, la sesión ya es de la persona invitada.
  const isBeforeActivation = step === 'password' && !activation.isPending && !activation.isSuccess
  const otherSession = useCloseOtherSession(isBeforeActivation ? invitation?.email : undefined)

  // Quien ya tiene contraseña no completa nada: la invitación se activa al abrirla (FR-020).
  const activatesOnOpen = Boolean(invitation) && !needsPassword
  const canActivateOnOpen = activatesOnOpen && !otherSession.isChecking && activation.isIdle
  const { mutate: activate } = activation
  useEffect(() => {
    if (canActivateOnOpen) activate(undefined)
  }, [canActivateOnOpen, activate])

  useEffect(() => {
    if (step !== 'password') headingRef.current?.focus()
  }, [step])

  if (lookup.isError || otherSession.isError) {
    const retry = lookup.isError ? lookup.refetch : otherSession.retry
    return <ConnectionError onRetry={() => retry()} isRetrying={lookup.isFetching} />
  }

  if (lookup.isPending || otherSession.isChecking) return <Spinner className="min-h-svh" />

  if (status !== 'valid') {
    return (
      <CenteredLayout>
        <InvitationStatus status={status} {...renewalProps} />
      </CenteredLayout>
    )
  }

  // Sin sesión al activar: va al ingreso con el email cargado; con el aviso solo si ya tenía cuenta.
  if (activation.isSuccess && !activation.data.token) {
    const state = { email: invitation.email, affiliateName: activatesOnOpen ? invitation.affiliate.name : undefined }
    return <Navigate to="/ingresar" replace state={state} />
  }

  if (activatesOnOpen) {
    if (activation.isError) {
      return <ConnectionError onRetry={() => activation.reset()} isRetrying={false} />
    }
    return <Spinner className="min-h-svh" />
  }

  const steps = needsPayoutData ? [PASSWORD_STEP, PAYOUT_STEP, DONE_STEP] : [PASSWORD_STEP, DONE_STEP]

  const handleActivate = (form) =>
    activation.mutate(form, {
      onSuccess: ({ token }) => {
        if (!token) return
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
      onSuccess: (summary) =>
        finishPayoutStep({ status: 'saved', summary, certificateName: form.tax_certificate?.name }),
      onError: (error) => {
        if (error.codigo === PAYOUT_DATA_EXISTS_CODIGO) finishPayoutStep({ status: 'alreadyLoaded' })
      },
    })

  return (
    <ActivationLayout affiliateName={invitation.affiliate.name} isReadOnly={isReadOnly}>
      <ActivationSteps steps={steps} currentId={step} />
      {step === 'password' && (
        <PasswordStep
          email={invitation.email}
          onSubmit={handleActivate}
          isSubmitting={activation.isPending}
          errorMessage={getErrorMessage(activation.error, Object.keys(PASSWORD_STEP_FIELD_MESSAGES))}
          fieldErrors={activation.error?.fieldErrors}
          {...renewalProps}
        />
      )}
      {step === 'payout' && (
        <PayoutDataStep
          headingRef={headingRef}
          affiliateId={invitation.affiliate.id}
          legalName={invitation.legal_name}
          taxId={invitation.tax_id}
          onSubmit={handleSavePayoutData}
          onSkip={() => finishPayoutStep({ status: 'pending' })}
          onNothingMissing={() => finishPayoutStep({ status: 'alreadyLoaded' })}
          isSubmitting={payoutData.isPending}
          error={payoutData.error}
        />
      )}
      {step === 'done' && (
        <DoneStep
          headingRef={headingRef}
          payoutStatus={payoutResult.status}
          summary={payoutResult.summary}
          certificateName={payoutResult.certificateName}
          isReadOnly={isReadOnly}
          onLoadPayoutData={() => setStep('payout')}
        />
      )}
    </ActivationLayout>
  )
}
