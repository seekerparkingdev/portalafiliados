import { Button } from '@/components/Button'
import { Logo } from '@/components/Logo'

/**
 * Estructura mínima de las secciones privadas, hasta tener el panel (4.2).
 * @param {{ onLogout: () => void, isLoggingOut?: boolean, children: import('react').ReactNode }} props
 */
export function DashboardLayout({ onLogout, isLoggingOut = false, children }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-4 py-3 sm:px-8">
        <Logo />
        <Button
          variant="secondary"
          onClick={onLogout}
          isLoading={isLoggingOut}
          loadingLabel="Cerrando…"
        >
          Cerrar sesión
        </Button>
      </header>
      <main className="flex flex-1 flex-col px-4 py-8 sm:px-8">{children}</main>
    </div>
  )
}
