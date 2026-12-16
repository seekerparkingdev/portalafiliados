import { Outlet } from 'react-router'
import { Logo } from '@/components/Logo'

/** Estructura mínima de las secciones privadas, hasta tener el diseño del panel (4.2). */
export function DashboardLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-line bg-white px-4 py-3 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col px-4 py-8 sm:px-8">
        <Outlet />
      </main>
    </div>
  )
}
