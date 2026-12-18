import { Outlet } from 'react-router'
import { Logo } from '@/components/Logo'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useSessionStore } from '@/lib/session-store'

/**
 * Estructura de las secciones privadas, con la navegación en el encabezado desde 768 px y en una
 * barra inferior en el celular (D9). Sin afiliado elegido no hay encabezado: el selector ocupa toda la
 * pantalla, como en el diseño.
 * @param {{
 *   accountMenu?: import('react').ReactNode,
 *   navigation?: import('react').ReactNode,
 *   bottomNavigation?: import('react').ReactNode,
 * }} props
 */
export function DashboardLayout({ accountMenu, navigation, bottomNavigation }) {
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
          <div className="flex items-center gap-5">
            <Logo size="sm" />
            {/* `hidden` también la saca del alcance de los lectores de pantalla. */}
            <div className="hidden md:block">{navigation}</div>
          </div>
          {accountMenu}
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-310 flex-1 flex-col px-4 py-8 sm:px-8">
        <Outlet />
      </main>
      {/* Dentro del flujo de la página: al final del recorrido no tapa contenido (FR-024). */}
      <div className="sticky bottom-0 border-t border-line bg-white empty:hidden md:hidden">{bottomNavigation}</div>
    </div>
  )
}
