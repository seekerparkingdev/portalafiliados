import { Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import {
  ActivationPage,
  ConfirmBankAccountPage,
  DashboardPage,
  EventsPage,
  LinksPage,
  ForgotPasswordPage,
  LoginPage,
  NotFoundPage,
  PaymentsPage,
  PayoutDataPage,
  ResetPasswordPage,
  AccountPage,
  SalesPage,
  SelectAffiliatePage,
  SharedViewPage,
} from "@/app/pages";
import { AffiliateAccessGate } from "@/app/AffiliateAccessGate";
import { CurrentAccountMenu } from "@/app/CurrentAccountMenu";
import { CurrentNavigation } from "@/app/CurrentNavigation";
import { ProtectedRoute } from "@/app/ProtectedRoute";
import { Spinner } from "@/components/Spinner";
import { DashboardLayout } from "@/layouts/DashboardLayout";

export const router = createBrowserRouter([
  {
    element: (
      <Suspense fallback={<Spinner className="min-h-svh" />}>
        <Outlet />
      </Suspense>
    ),
    children: [
      { path: "/", element: <Navigate to="/panel" replace /> },

      // Públicas
      { path: "/ingresar", element: <LoginPage /> },
      { path: "/activar", element: <ActivationPage /> },
      { path: "/recuperar-contrasena", element: <ForgotPasswordPage /> },
      { path: "/restablecer-contrasena", element: <ResetPasswordPage /> },
      { path: "/confirmar-cuenta", element: <ConfirmBankAccountPage /> },
      { path: "/r/:token", element: <SharedViewPage /> },

      // Privadas
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: (
              <DashboardLayout
                accountMenu={<CurrentAccountMenu />}
                navigation={<CurrentNavigation variant="header" />}
                bottomNavigation={<CurrentNavigation variant="bottom" />}
              />
            ),
            children: [
              { path: "/elegir-afiliado", element: <SelectAffiliatePage /> },
              {
                element: <AffiliateAccessGate />,
                children: [
                  { path: "/panel", element: <DashboardPage /> },
                  { path: "/mis-links", element: <LinksPage /> },
                  { path: "/eventos", element: <EventsPage /> },
                  { path: "/ventas", element: <SalesPage /> },
                  { path: "/pagos", element: <PaymentsPage /> },
                  { path: "/pagos/datos-para-cobrar", element: <PayoutDataPage /> },
                  { path: "/cuenta", element: <AccountPage /> },
                ],
              },
            ],
          },
        ],
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
