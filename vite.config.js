import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

const COUNTRIES = ["mx", "ar"];

// Se detiene antes de compilar o arrancar, para no pedir datos del país equivocado.
function assertCountry(mode) {
  const { VITE_COUNTRY } = loadEnv(mode, process.cwd());
  if (VITE_COUNTRY && !COUNTRIES.includes(VITE_COUNTRY)) {
    throw new Error(`VITE_COUNTRY="${VITE_COUNTRY}" no es válido. Usa: ${COUNTRIES.join(" o ")}.`);
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  assertCountry(mode);
  const { VITE_API_PROXY } = loadEnv(mode, process.cwd());

  return {
    // En desarrollo, /api y /app (WebSocket de Reverb) van al backend local para evitar CORS; solo si VITE_API_PROXY está definida.
    server: VITE_API_PROXY
      ? {
          proxy: {
            "/api": { target: VITE_API_PROXY, changeOrigin: true },
            "/app/": { target: VITE_API_PROXY, changeOrigin: true, ws: true },
          },
        }
      : undefined,
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: "serve",
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  };
});
