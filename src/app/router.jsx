import { Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import {
  ForgotPasswordPage,
  LoginPage,
  NotFoundPage,
  PanelPlaceholderPage,
} from "@/app/pages";
import { PrivateLayout } from "@/app/PrivateLayout";
import { ProtectedRoute } from "@/app/ProtectedRoute";
import { Spinner } from "@/components/Spinner";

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
      { path: "/recuperar-contrasena", element: <ForgotPasswordPage /> },

      // Privadas
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <PrivateLayout />,
            children: [{ path: "/panel", element: <PanelPlaceholderPage /> }],
          },
        ],
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
