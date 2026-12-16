import { useMe } from '@/features/auth/hooks/useMe'
import { useSessionStore } from '@/lib/session-store'

// Provisional hasta construir el panel (4.2). ProtectedRoute ya resolvió la carga y el error.
export default function PanelPlaceholderPage() {
  const selectedAffiliateId = useSessionStore((state) => state.selectedAffiliateId)
  const { data: user } = useMe()
  const affiliate = user?.memberships.find(
    ({ affiliateId }) => affiliateId === selectedAffiliateId,
  )

  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-28 leading-tight font-bold wrap-anywhere">
        {affiliate?.affiliateName ?? 'Sin afiliado elegido'}
      </h1>
      <p className="text-15 text-ink-muted">Estamos construyendo tu panel.</p>
    </section>
  )
}
