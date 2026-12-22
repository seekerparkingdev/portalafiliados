import { lazy } from 'react'

const loadDashboardPage = () => import('@/features/dashboard/pages/DashboardPage')
const loadLoginPage = () => import('@/features/auth/pages/LoginPage')

// Cada página se descarga recién cuando se visita.
export const ActivationPage = lazy(() => import('@/features/auth/pages/ActivationPage'))
export const DashboardPage = lazy(loadDashboardPage)
export const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'))
export const LoginPage = lazy(loadLoginPage)
export const EventsPage = lazy(() => import('@/features/events/pages/EventsPage'))
export const LinksPage = lazy(() => import('@/features/links/pages/LinksPage'))
export const SalesPage = lazy(() => import('@/features/sales/pages/SalesPage'))
export const PaymentsPage = lazy(() => import('@/features/payments/pages/PaymentsPage'))
export const AccountPage = lazy(() => import('@/features/account/pages/AccountPage'))
export const ConfirmBankAccountPage = lazy(() => import('@/features/payments/pages/ConfirmBankAccountPage'))
export const PayoutDataPage = lazy(() => import('@/features/payments/pages/PayoutDataPage'))
export const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'))
export const NotFoundPage = lazy(() => import('@/app/NotFoundPage'))
export const SectionPlaceholderPage = lazy(() => import('@/app/SectionPlaceholderPage'))
export const SelectAffiliatePage = lazy(() => import('@/features/auth/pages/SelectAffiliatePage'))
export const SharedViewPage = lazy(() => import('@/features/shared-view/pages/SharedViewPage'))

/** Descarga el login por adelantado, para poder mostrarlo al cerrar sesión sin conexión (FR-042). */
export function preloadLoginPage() {
  // Si falla no se avisa: se vuelve a intentar al visitar la página.
  loadLoginPage().catch(() => {})
}

/** Descarga el panel mientras se consultan la persona y el afiliado, para verlo antes. */
export function preloadDashboardPage() {
  loadDashboardPage().catch(() => {})
}
