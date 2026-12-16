import axios from 'axios'
import { env } from '@/config/env'
import { toApiError } from '@/lib/api-error'
import { useSessionStore } from '@/lib/session-store'

/** Única instancia de Axios del proyecto. */
export const apiClient = axios.create({ baseURL: env.apiUrl })

apiClient.interceptors.request.use((config) => {
  const { token } = useSessionStore.getState()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    const { token, endSession } = useSessionStore.getState()
    // Un login incorrecto también responde 401, pero ahí no hay sesión que cerrar.
    if (apiError.status === 401 && token) endSession()
    return Promise.reject(apiError)
  },
)
