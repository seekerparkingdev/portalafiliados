import { Suspense, useEffect } from 'react'
import { Navigate, Outlet, useLocation, useMatch } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useAffiliateAccess } from '@/features/auth/hooks/useAffiliateAccess'
import { useMe } from '@/features/auth/hooks/useMe'
import { PORTAL_SECTIONS } from '@/app/sections'

/**
 * Carga la configuración del afiliado elegido y la pasa a la sección con el contexto de `Outlet`, junto
 * con el rol de la persona en ese afiliado (spec 008 D2). Reglas en specs/003-affiliate-dashboard/contracts/routes.md.
 */
export function AffiliateAccessGate() {
  const { data: access, error, errorUpdatedAt, isFetching, refetch } = useAffiliateAccess()
  const { data: user, dataUpdatedAt: userUpdatedAt, refetch: refetchUser } = useMe()
  const isOnPanel = Boolean(useMatch('/panel'))
  const { pathname } = useLocation()

  const isForbidden = error?.code === 'AFFILIATE_FORBIDDEN'
  // Con la persona al día, ProtectedRoute descarta el afiliado al que ya no pertenece.
  const mustCheckUser = isForbidden && userUpdatedAt <= errorUpdatedAt

  useEffect(() => {
    if (mustCheckUser) refetchUser()
  }, [mustCheckUser, refetchUser])

  if (mustCheckUser) return <Spinner className="flex-1" />

  if (isForbidden || (error && !access)) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <StatusCard
          showLogo={false}
          title={isOnPanel ? 'No pudimos cargar tu panel' : 'No pudimos cargar tu cuenta'}
          description="Revisá tu conexión y probá de nuevo."
        >
          <Button onClick={() => refetch()} isLoading={isFetching}>
            Reintentar
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (!access) return <Spinner className="flex-1" />

  // Una sección que el afiliado no tiene habilitada lleva al panel, también escribiendo la dirección.
  // Por el comienzo de la dirección: `/pagos/datos-para-cobrar` es parte de Pagos (spec 007 D8).
  const currentPath = pathname.replace(/\/$/, '')
  const section = PORTAL_SECTIONS.find(
    ({ path }) => currentPath === path || currentPath.startsWith(`${path}/`),
  )
  if (section && !section.isEnabled(access)) return <Navigate to="/panel" replace />

  // El rol decide qué se ve; el permiso real lo valida la API.
  const role = user?.memberships.find(({ affiliateId }) => affiliateId === access.affiliateId)?.role

  return (
    // La sección se descarga aparte: mientras tanto, el encabezado sigue a la vista.
    <Suspense fallback={<Spinner className="flex-1" />}>
      {/* Cada afiliado empieza de cero, sin los filtros ni los datos del anterior. */}
      <Outlet key={access.affiliateId} context={{ ...access, role }} />
    </Suspense>
  )
}
