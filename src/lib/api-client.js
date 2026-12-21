import axios from 'axios'
import { env } from '@/config/env'
import { toApiError } from '@/lib/api-error'
import { useSessionStore } from '@/lib/session-store'

/** Única instancia de Axios del proyecto. */
export const apiClient = axios.create({ baseURL: env.apiUrl })

/**
 * Devuelve `data` de una respuesta del backend (`{ status, data, codigo }`), venga de la API o de un mock.
 * @template T
 * @param {{ data: { data: T } }} response
 * @returns {T}
 */
export const unwrap = (response) => response.data.data

apiClient.interceptors.request.use((config) => {
  // La vista compartida es pública: con skipSession nunca viaja la sesión del portal.
  if (config.skipSession) return config

  const { token } = useSessionStore.getState()
  // Cerrar sesión envía el token de la sesión que termina.
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    const { token, endSession } = useSessionStore.getState()
    // Solo si el rechazo es de la sesión actual: ni un login incorrecto ni una sesión anterior la cierran.
    const isCurrentSession = token && error.config?.headers?.Authorization === `Bearer ${token}`
    if (apiError.status === 401 && isCurrentSession) endSession()
    return Promise.reject(apiError)
  },
)
