import { useEffect } from 'react'
import { Navigate, Outlet, useMatch } from 'react-router'
import { preloadDashboardPage, preloadLoginPage } from '@/app/pages'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useAffiliateAccess } from '@/features/auth/hooks/useAffiliateAccess'
import { useMe } from '@/features/auth/hooks/useMe'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'

const SELECTOR_PATH = '/elegir-afiliado'

/**
 * Afiliado que corresponde usar: el elegido, si la persona todavía pertenece a él, o el único que tiene.
 * @param {import('@/features/auth/schemas/auth.schema').Membership[]} memberships
 * @param {string | null} selectedAffiliateId
 */
function resolveAffiliateId(memberships, selectedAffiliateId) {
  if (memberships.some(({ affiliateId }) => affiliateId === selectedAffiliateId)) {
    return selectedAffiliateId
  }
  return memberships.length === 1 ? memberships[0].affiliateId : null
}

/** Protege las secciones privadas. Reglas en specs/001-portal-access/contracts/routes.md. */
export function ProtectedRoute() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const selectedAffiliateId = useSessionStore((state) => state.selectedAffiliateId)
  const selectAffiliate = useSessionStore((state) => state.selectAffiliate)
  const me = useMe()
  // Se pide a la vez que la persona; la usa AffiliateAccessGate.
  useAffiliateAccess()
  const isOnSelector = Boolean(useMatch(SELECTOR_PATH))

  const affiliateId = resolveAffiliateId(me.data?.memberships ?? [], selectedAffiliateId)
  const mustUpdateAffiliate =
    hasSession && Boolean(me.data) && affiliateId !== selectedAffiliateId

  useEffect(() => {
    if (mustUpdateAffiliate) selectAffiliate(affiliateId)
  }, [mustUpdateAffiliate, affiliateId, selectAffiliate])

  useEffect(() => {
    if (!hasSession) return
    preloadDashboardPage()
    preloadLoginPage()
  }, [hasSession])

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

  if (me.isPending || mustUpdateAffiliate) return <Spinner className="min-h-svh" />
  if (!affiliateId && !isOnSelector) return <Navigate to={SELECTOR_PATH} replace />
  if (affiliateId && isOnSelector) return <Navigate to="/panel" replace />

  return <Outlet />
}
