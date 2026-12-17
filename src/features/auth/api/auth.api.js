import { apiClient } from '@/lib/api-client'

// Contrato propuesto: specs/001-portal-access/contracts/api.md

/**
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ token: string }>}
 */
export async function login(credentials) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/auth.mock')
    return mock.login(credentials)
  }
  const { data } = await apiClient.post('/auth/login', credentials)
  return data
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
  await apiClient.post('/auth/logout', null, { headers: { Authorization: `Bearer ${token}` } })
}

/** @returns {Promise<import('../schemas/auth.schema').User>} */
export async function getMe() {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/auth.mock')
    return mock.getMe()
  }
  const { data } = await apiClient.get('/auth/me')
  return data
}
