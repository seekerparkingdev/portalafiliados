import { Suspense, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation, useMatch } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useAffiliateAccess } from '@/features/auth/hooks/useAffiliateAccess'
import { PORTAL_SECTIONS } from '@/app/sections'

/**
 * Carga la configuración del afiliado elegido (`me`, que trae también el rol de la persona en ese afiliado) y
 * la pasa a la sección con el contexto de `Outlet` (spec 008 D2). Reglas en specs/003-affiliate-dashboard/contracts/routes.md.
 */
export function AffiliateAccessGate() {
  const { data: access, error, errorUpdatedAt, isFetching, refetch } = useAffiliateAccess()
  const queryClient = useQueryClient()
  const isOnPanel = Boolean(useMatch('/panel'))
  const { pathname } = useLocation()

  // 403 con codigo 19028: la persona ya no pertenece a ese afiliado.
  const isForbidden = error?.status === 403 && error?.codigo === 19028
  // Con la lista de afiliados al día, ProtectedRoute descarta el afiliado al que ya no pertenece.
  const affiliatesUpdatedAt = queryClient.getQueryState(['me'])?.dataUpdatedAt ?? 0
  const mustCheckUser = isForbidden && affiliatesUpdatedAt <= errorUpdatedAt

  useEffect(() => {
    if (mustCheckUser) queryClient.refetchQueries({ queryKey: ['me'] })
  }, [mustCheckUser, queryClient])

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

  // El rol (`access.role`) decide qué se ve; el permiso real lo valida la API.
  return (
    // La sección se descarga aparte: mientras tanto, el encabezado sigue a la vista.
    <Suspense fallback={<Spinner className="flex-1" />}>
      {/* Cada afiliado empieza de cero, sin los filtros ni los datos del anterior. */}
      <Outlet key={access.affiliate.id} context={access} />
    </Suspense>
  )
}
