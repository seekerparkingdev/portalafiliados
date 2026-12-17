import { Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import {
  ActivationPage,
  ForgotPasswordPage,
  LoginPage,
  NotFoundPage,
  PanelPlaceholderPage,
  SelectAffiliatePage,
  SharedViewPage,
} from "@/app/pages";
import { CurrentAccountMenu } from "@/app/CurrentAccountMenu";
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
            element: <DashboardLayout accountMenu={<CurrentAccountMenu />} />,
            children: [
              { path: "/elegir-afiliado", element: <SelectAffiliatePage /> },
              { path: "/panel", element: <PanelPlaceholderPage /> },
            ],
          },
        ],
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
