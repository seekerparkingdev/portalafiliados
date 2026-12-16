import { Navigate } from 'react-router'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'
import { AuthCard } from '../components/AuthCard'
import { LoginForm } from '../components/LoginForm'
import { useLogin } from '../hooks/useLogin'

export default function LoginPage() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const login = useLogin()

  if (hasSession) return <Navigate to="/panel" replace />

  return (
    <CenteredLayout>
      <AuthCard title="Ingresá a tu panel de afiliado">
        <LoginForm
          onSubmit={(form) => login.mutate(form)}
          isSubmitting={login.isPending}
          errorCode={login.error?.code ?? (login.isError ? 'UNKNOWN_ERROR' : undefined)}
        />
      </AuthCard>
    </CenteredLayout>
  )
}
