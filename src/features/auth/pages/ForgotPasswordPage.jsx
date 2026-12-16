import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'
import { RecoveryCodeStep } from '../components/RecoveryCodeStep'
import { RecoveryDoneStep } from '../components/RecoveryDoneStep'
import { RecoveryEmailStep } from '../components/RecoveryEmailStep'
import { RecoveryPasswordStep } from '../components/RecoveryPasswordStep'
import { useRequestRecoveryCode } from '../hooks/useRequestRecoveryCode'
import { useResetPassword } from '../hooks/useResetPassword'
import { useVerifyRecoveryCode } from '../hooks/useVerifyRecoveryCode'

const RESEND_WAIT_MS = 60 * 1000

const CODE_EXPIRED = 'RECOVERY_CODE_EXPIRED'
const CODE_ERROR_MESSAGES = {
  RECOVERY_CODE_INVALID: 'El código no es correcto.',
  [CODE_EXPIRED]: 'El código venció. Pedí uno nuevo.',
}
const ERROR_MESSAGES = { VALIDATION_ERROR: 'Revisá los datos e intentá de nuevo.' }
const DEFAULT_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'

/** Los errores del código se muestran en sus casillas. @param {Error | null} error */
const getErrorMessage = (error) =>
  error && !CODE_ERROR_MESSAGES[error.code]
    ? (ERROR_MESSAGES[error.code] ?? DEFAULT_ERROR_MESSAGE)
    : undefined

export default function ForgotPasswordPage() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  // Todo vive en memoria: al recargar se empieza de nuevo (FR-025).
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [resendAvailableAt, setResendAvailableAt] = useState(0)
  const [isGrantExpired, setIsGrantExpired] = useState(false)
  const headingRef = useRef(null)
  const previousStep = useRef(step)

  const request = useRequestRecoveryCode()
  const resend = useRequestRecoveryCode()
  const verification = useVerifyRecoveryCode()
  const passwordReset = useResetPassword()

  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus()
    previousStep.current = step
  }, [step])

  if (hasSession) return <Navigate to="/panel" replace />

  const clearCodeError = () => {
    verification.reset()
    setIsGrantExpired(false)
  }

  const handleCodeSent = () => {
    setResendAvailableAt(Date.now() + RESEND_WAIT_MS)
    clearCodeError()
  }

  const handleRequest = (form) => {
    const isSameEmail = form.email.toLowerCase() === email.toLowerCase()
    // El código ya enviado sigue sirviendo: no se acorta la espera (FR-033).
    if (isSameEmail && Date.now() < resendAvailableAt) {
      setStep('code')
      return
    }
    request.mutate(form, {
      onSuccess: () => {
        setEmail(form.email)
        handleCodeSent()
        setStep('code')
      },
    })
  }

  const handleResend = ({ onSent }) => {
    resend.mutate(
      { email },
      {
        onSuccess: () => {
          handleCodeSent()
          onSent()
        },
      },
    )
  }

  const handleVerify = ({ code }, { onRejected }) => {
    resend.reset()
    verification.mutate(
      { email, code },
      {
        onSuccess: () => setStep('password'),
        onError: (error) => CODE_ERROR_MESSAGES[error.code] && onRejected(),
      },
    )
  }

  const handleChangeEmail = () => {
    request.reset()
    resend.reset()
    setStep('email')
  }

  const handleSavePassword = ({ password }) => {
    passwordReset.mutate(
      { resetToken: verification.data.resetToken, password },
      {
        onSuccess: () => {
          setStep('done')
          passwordReset.reset()
          verification.reset()
        },
        onError: (error) => {
          if (error.code !== CODE_EXPIRED) return
          passwordReset.reset()
          verification.reset()
          setIsGrantExpired(true)
          setStep('code')
        },
      },
    )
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
      {step === 'code' && (
        <RecoveryCodeStep
          headingRef={headingRef}
          email={email}
          onSubmit={handleVerify}
          isSubmitting={verification.isPending}
          codeErrorMessage={
            CODE_ERROR_MESSAGES[isGrantExpired ? CODE_EXPIRED : verification.error?.code]
          }
          onDismissCodeError={clearCodeError}
          errorMessage={getErrorMessage(verification.error ?? resend.error)}
          resendAvailableAt={resendAvailableAt}
          onResend={handleResend}
          isResending={resend.isPending}
          isResent={resend.isSuccess}
          onChangeEmail={handleChangeEmail}
        />
      )}
      {step === 'password' && (
        <RecoveryPasswordStep
          headingRef={headingRef}
          email={email}
          onSubmit={handleSavePassword}
          isSubmitting={passwordReset.isPending}
          errorMessage={getErrorMessage(passwordReset.error)}
        />
      )}
      {step === 'done' && <RecoveryDoneStep headingRef={headingRef} />}
    </CenteredLayout>
  )
}
