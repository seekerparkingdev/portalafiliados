import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router/dom'
import { router } from '@/app/router'
import { queryClient } from '@/lib/query-client'
import { followSessionFromOtherTabs } from '@/lib/session-store'

// Los datos cargados son de la sesión anterior: se descartan y se vuelven a pedir.
followSessionFromOtherTabs(() => queryClient.resetQueries())

export function Providers() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
