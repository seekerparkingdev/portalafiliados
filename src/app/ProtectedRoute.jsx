import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useMe } from '@/features/auth/hooks/useMe'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'

/**
 * Protege las secciones privadas. Reglas en specs/001-portal-access/contracts/routes.md.
 * Faltan las de varios afiliados (4, 6 y 7), que llegan con la historia 3.
 */
export function ProtectedRoute() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const selectedAffiliateId = useSessionStore((state) => state.selectedAffiliateId)
  const selectAffiliate = useSessionStore((state) => state.selectAffiliate)
  const me = useMe()

  const memberships = me.data?.memberships ?? []
  const onlyAffiliateId = memberships.length === 1 ? memberships[0].affiliateId : null
  const mustSelectOnlyAffiliate = hasSession && !selectedAffiliateId && Boolean(onlyAffiliateId)

  useEffect(() => {
    if (mustSelectOnlyAffiliate) selectAffiliate(onlyAffiliateId)
  }, [mustSelectOnlyAffiliate, onlyAffiliateId, selectAffiliate])

  if (!hasSession) return <Navigate to="/ingresar" replace />

  if (me.isError) {
    return (
      <CenteredLayout>
        <StatusCard
          title="No pudimos cargar tu cuenta"
          description="Revisá tu conexión y probá de nuevo."
        >
          <Button onClick={() => me.refetch()} isLoading={me.isFetching}>
            Reintentar
          </Button>
        </StatusCard>
      </CenteredLayout>
    )
  }

  if (me.isPending || mustSelectOnlyAffiliate) return <Spinner className="min-h-svh" />

  return <Outlet />
}
