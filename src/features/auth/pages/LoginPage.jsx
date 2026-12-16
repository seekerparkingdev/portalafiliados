import { Navigate, useLocation } from 'react-router'
import { Alert } from '@/components/Alert'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'
import { AuthCard } from '../components/AuthCard'
import { LoginForm } from '../components/LoginForm'
import { useLogin } from '../hooks/useLogin'

export default function LoginPage() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const login = useLogin()
  // Llega desde una invitación cuyo correo ya tiene cuenta de Seeker.
  const { state: invited } = useLocation()

  if (hasSession) return <Navigate to="/panel" replace />

  return (
    <CenteredLayout>
      <AuthCard title="Ingresá a tu panel de afiliado">
        {invited?.affiliateName && (
          <Alert variant="success">
            Ya tenés cuenta de Seeker. Ingresá para acceder a {invited.affiliateName}
          </Alert>
        )}
        <LoginForm
          defaultEmail={invited?.email}
          onSubmit={(form) => login.mutate(form)}
          isSubmitting={login.isPending}
          onDismissError={login.reset}
          errorCode={login.error?.code ?? (login.isError ? 'UNKNOWN_ERROR' : undefined)}
        />
      </AuthCard>
    </CenteredLayout>
  )
}
