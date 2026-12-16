import { QueryClient } from '@tanstack/react-query'

const MAX_RETRIES = 1
// Sin conexión falla enseguida y se ve el error; por defecto el pedido queda en pausa, cargando.
const NETWORK_MODE = 'always'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: NETWORK_MODE,
      staleTime: 60_000,
      // Un 4xx no se arregla reintentando.
      retry: (failureCount, error) => {
        const isClientError = error?.status >= 400 && error?.status < 500
        return !isClientError && failureCount < MAX_RETRIES
      },
    },
    mutations: { networkMode: NETWORK_MODE, retry: false },
  },
})
