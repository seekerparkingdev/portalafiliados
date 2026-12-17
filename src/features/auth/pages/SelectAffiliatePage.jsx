import { Button } from '@/components/Button'
import { useSessionStore } from '@/lib/session-store'
import { AffiliateList } from '../components/AffiliateList'
import { AuthCard } from '../components/AuthCard'
import { useLogout } from '../hooks/useLogout'
import { useMe } from '../hooks/useMe'

// ProtectedRoute ya resolvió la carga y el error, y lleva al panel al elegir un afiliado.
export default function SelectAffiliatePage() {
  const { data: user } = useMe()
  const selectAffiliate = useSessionStore((state) => state.selectAffiliate)
  const logout = useLogout()

  if (!user) return null

  if (user.memberships.length === 0) {
    return (
      <AuthCard
        title="Tu cuenta no tiene acceso a ningún afiliado"
        description="Pedile a quien administra la cuenta de tu empresa que te dé acceso."
      >
        <Button onClick={() => logout.mutate()}>Volver a ingresar</Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="¿Con cuál querés trabajar?">
      <AffiliateList
        userName={user.name}
        memberships={user.memberships}
        onSelect={selectAffiliate}
      />
      <p className="text-xs leading-tight text-ink-muted">
        Podés cambiar de afiliado después, desde el menú de arriba a la derecha.
      </p>
    </AuthCard>
  )
}
