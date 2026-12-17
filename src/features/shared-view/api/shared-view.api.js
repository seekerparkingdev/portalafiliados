import { apiClient } from '@/lib/api-client'
import {
  sharedAccessSchema,
  sharedResultsSchema,
  sharedViewSchema,
} from '../schemas/shared-view.schema'

// Contrato propuesto: specs/002-shared-results-view/contracts/api.md

/** @param {string} token */
const sharedViewUrl = (token) => `/shared-views/${encodeURIComponent(token)}`

/**
 * @param {string} token
 * @returns {Promise<import('../schemas/shared-view.schema').SharedView>}
 */
export async function getSharedView(token) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/shared-view.mock')
    return mock.getSharedView(token)
  }
  const { data } = await apiClient.get(sharedViewUrl(token), { skipSession: true })
  return sharedViewSchema.parse(data)
}

/**
 * El PIN va en el cuerpo del pedido, nunca en la dirección.
 * @param {{ token: string, pin: string }} request
 * @returns {Promise<import('../schemas/shared-view.schema').SharedAccess>}
 */
export async function verifyPin({ token, pin }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/shared-view.mock')
    return mock.verifyPin({ token, pin })
  }
  const { data } = await apiClient.post(
    `${sharedViewUrl(token)}/verify`,
    { pin },
    { skipSession: true },
  )
  return sharedAccessSchema.parse(data)
}

/**
 * @param {{ token: string, accessToken?: string }} request `accessToken` solo si el link pide PIN.
 * @returns {Promise<import('../schemas/shared-view.schema').SharedResults>}
 */
export async function getSharedResults({ token, accessToken }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/shared-view.mock')
    return mock.getSharedResults({ token, accessToken })
  }
  const { data } = await apiClient.get(`${sharedViewUrl(token)}/results`, {
    skipSession: true,
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  })
  return sharedResultsSchema.parse(data)
}
