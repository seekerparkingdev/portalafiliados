import { apiClient, unwrap } from '@/lib/api-client'
import { toApiError } from '@/lib/api-error'
import {
  PIN_REQUIRED_CODE,
  pinRequiredSchema,
  sharedAccessSchema,
  sharedResultsSchema,
} from '../schemas/shared-view.schema'

// Contrato del backend: specs/002-shared-results-view/contracts/api.md

/** @param {string} token */
const sharedViewUrl = (token) => `/vistas-compartidas/${encodeURIComponent(token)}`

/**
 * @param {{ token: string, access?: string | null }} request
 * @returns {Promise<{ data: { data: unknown } }>}
 */
async function requestSharedView({ token, access }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/shared-view.mock')
    return mock.getSharedView({ token, access: access ?? undefined })
  }
  return apiClient.get(sharedViewUrl(token), {
    skipSession: true,
    headers: access ? { 'X-Vista-Acceso': access } : undefined,
  })
}

/**
 * Resultados del link o, si pide PIN y no hay un permiso vigente, el nombre del afiliado. El 401 del
 * backend se devuelve como respuesta para que reemplace las cifras en una actualización (D1).
 * @param {{ token: string, access?: string | null }} request
 * @returns {Promise<import('../schemas/shared-view.schema').SharedViewState>}
 */
export async function getSharedView(request) {
  try {
    const results = sharedResultsSchema.parse(unwrap(await requestSharedView(request)))
    return { requiresPin: false, results }
  } catch (error) {
    const apiError = toApiError(error)
    if (apiError.status !== 401 || apiError.codigo !== PIN_REQUIRED_CODE) throw error
    const { affiliate } = pinRequiredSchema.parse(apiError.data)
    return { requiresPin: true, affiliate }
  }
}

/**
 * El PIN va en el cuerpo del pedido, nunca en la dirección.
 * @param {{ token: string, pin: string }} request
 * @returns {Promise<import('../schemas/shared-view.schema').SharedAccess>}
 */
export async function verifyPin({ token, pin }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/shared-view.mock')
    return sharedAccessSchema.parse(unwrap(await mock.verifyPin({ token, pin })))
  }
  const response = await apiClient.post(
    `${sharedViewUrl(token)}/desbloquear`,
    { pin },
    { skipSession: true },
  )
  return sharedAccessSchema.parse(unwrap(response))
}
