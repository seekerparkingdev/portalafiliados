import { QueryClient } from '@tanstack/react-query'

const MAX_RETRIES = 1

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // Un 4xx no se arregla reintentando.
      retry: (failureCount, error) => {
        const isClientError = error?.status >= 400 && error?.status < 500
        return !isClientError && failureCount < MAX_RETRIES
      },
    },
    mutations: { retry: false },
  },
})
