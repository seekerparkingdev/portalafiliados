import { lazy } from 'react'

// Cada página se descarga recién cuando se visita.
export const ActivationPage = lazy(() => import('@/features/auth/pages/ActivationPage'))
export const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'))
export const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
export const NotFoundPage = lazy(() => import('@/app/NotFoundPage'))
export const PanelPlaceholderPage = lazy(() => import('@/app/PanelPlaceholderPage'))
export const SelectAffiliatePage = lazy(() => import('@/features/auth/pages/SelectAffiliatePage'))
