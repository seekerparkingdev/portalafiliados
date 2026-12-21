import { apiClient, unwrap } from '@/lib/api-client'
import { affiliateListSchema, loginResponseSchema } from '../schemas/auth.schema'

// Contrato del backend: specs/001-portal-access/contracts/api.md

/**
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<string>} Token de la sesión.
 */
export async function login(credentials) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/auth.mock')
    return loginResponseSchema.parse((await mock.login(credentials)).data).token
  }
  // El login responde sin envoltorio: { message, token }.
  const { data } = await apiClient.post('/login', credentials)
  return loginResponseSchema.parse(data).token
}

/**
 * @param {string} token Sesión que se cierra; en el navegador ya no está guardada.
 * @returns {Promise<void>}
 */
export async function logout(token) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/auth.mock')
    return mock.logout()
  }
  await apiClient.get('/destroyToken', { headers: { Authorization: `Bearer ${token}` } })
}

/** @returns {Promise<import('../schemas/auth.schema').AffiliateListItem[]>} */
export async function getAffiliates() {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/auth.mock')
    return affiliateListSchema.parse(unwrap(await mock.getAffiliates()))
  }
  return affiliateListSchema.parse(unwrap(await apiClient.get('/portal-afiliados/afiliados')))
}
