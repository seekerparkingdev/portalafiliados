import { Outlet } from 'react-router'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { DashboardLayout } from '@/layouts/DashboardLayout'

/** Une el diseño privado con el cierre de sesión: los layouts no importan de features. */
export function PrivateLayout() {
  const logout = useLogout()

  return (
    <DashboardLayout onLogout={() => logout.mutate()} isLoggingOut={logout.isPending}>
      <Outlet />
    </DashboardLayout>
  )
}
