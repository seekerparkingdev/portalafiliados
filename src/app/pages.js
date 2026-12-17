import { lazy } from 'react'

const loadLoginPage = () => import('@/features/auth/pages/LoginPage')

// Cada página se descarga recién cuando se visita.
export const ActivationPage = lazy(() => import('@/features/auth/pages/ActivationPage'))
export const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'))
export const LoginPage = lazy(loadLoginPage)
export const NotFoundPage = lazy(() => import('@/app/NotFoundPage'))
export const PanelPlaceholderPage = lazy(() => import('@/app/PanelPlaceholderPage'))
export const SelectAffiliatePage = lazy(() => import('@/features/auth/pages/SelectAffiliatePage'))
export const SharedViewPage = lazy(() => import('@/features/shared-view/pages/SharedViewPage'))

/** Descarga el login por adelantado, para poder mostrarlo al cerrar sesión sin conexión (FR-042). */
export function preloadLoginPage() {
  // Si falla no se avisa: se vuelve a intentar al visitar la página.
  loadLoginPage().catch(() => {})
}
