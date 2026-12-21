import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'
import { RecoveryCheckEmailStep } from '../components/RecoveryCheckEmailStep'
import { RecoveryEmailStep } from '../components/RecoveryEmailStep'
import { useRequestRecoveryLink } from '../hooks/useRequestRecoveryLink'

const RESEND_WAIT_MS = 60 * 1000
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'

/** @param {Error | null} error */
const getErrorMessage = (error) => (error ? DEFAULT_ERROR_MESSAGE : undefined)

/** Pedir el link de recuperación y "Revisá tu email". El link abre /restablecer-contrasena. */
export default function ForgotPasswordPage() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  // Todo vive en memoria: al recargar se empieza de nuevo (FR-025).
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [resendAvailableAt, setResendAvailableAt] = useState(0)
  const headingRef = useRef(null)
  const previousStep = useRef(step)

  const request = useRequestRecoveryLink()
  const resend = useRequestRecoveryLink()

  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus()
    previousStep.current = step
  }, [step])

  if (hasSession) return <Navigate to="/panel" replace />

  const handleRequest = (form) => {
    const isSameEmail = form.email.toLowerCase() === email.toLowerCase()
    // El link ya enviado sigue sirviendo: no se acorta la espera (FR-033).
    if (isSameEmail && Date.now() < resendAvailableAt) {
      setStep('check')
      return
    }
    resend.reset()
    request.mutate(form, {
      onSuccess: () => {
        setEmail(form.email)
        setResendAvailableAt(Date.now() + RESEND_WAIT_MS)
        setStep('check')
      },
    })
  }

  const handleResend = () =>
    resend.mutate({ email }, { onSuccess: () => setResendAvailableAt(Date.now() + RESEND_WAIT_MS) })

  const handleChangeEmail = () => {
    request.reset()
    resend.reset()
    setStep('email')
  }

  return (
    <CenteredLayout>
      {step === 'email' && (
        <RecoveryEmailStep
          headingRef={headingRef}
          defaultEmail={email}
          onSubmit={handleRequest}
          isSubmitting={request.isPending}
          errorMessage={getErrorMessage(request.error)}
        />
      )}
      {step === 'check' && (
        <RecoveryCheckEmailStep
          headingRef={headingRef}
          email={email}
          resendAvailableAt={resendAvailableAt}
          onResend={handleResend}
          isResending={resend.isPending}
          isResent={resend.isSuccess}
          errorMessage={getErrorMessage(resend.error)}
          onChangeEmail={handleChangeEmail}
        />
      )}
    </CenteredLayout>
  )
}
