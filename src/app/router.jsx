import { Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import {
  ActivationPage,
  DashboardPage,
  EventsPage,
  LinksPage,
  ForgotPasswordPage,
  LoginPage,
  NotFoundPage,
  SectionPlaceholderPage,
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
      { path: "/activar/:token", element: <ActivationPage /> },
      { path: "/recuperar-contrasena", element: <ForgotPasswordPage /> },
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
                  // Provisionales hasta que cada sección tenga su spec (FR-025).
                  { path: "/ventas", element: <SectionPlaceholderPage title="Ventas" /> },
                  { path: "/pagos", element: <SectionPlaceholderPage title="Pagos" /> },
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
