import { Outlet } from 'react-router'
import { Logo } from '@/components/Logo'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'

/**
 * Estructura de las secciones privadas. La navegación llega con el panel (4.2).
 * Sin afiliado elegido no hay encabezado: el selector ocupa toda la pantalla, como en el diseño.
 * @param {{ accountMenu?: import('react').ReactNode }} props
 */
export function DashboardLayout({ accountMenu }) {
  const hasAffiliate = useSessionStore((state) => Boolean(state.selectedAffiliateId))

  if (!hasAffiliate) {
    return (
      <CenteredLayout>
        <Outlet />
      </CenteredLayout>
    )
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="relative border-b border-line bg-white">
        <div className="mx-auto flex min-h-16 w-full max-w-310 items-center justify-between gap-4 px-4 sm:px-8">
          <Logo size="sm" />
          {accountMenu}
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-310 flex-1 flex-col px-4 py-8 sm:px-8">
        <Outlet />
      </main>
    </div>
  )
}
