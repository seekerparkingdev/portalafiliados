import { apiClient } from '@/lib/api-client'

/** @param {string} token */
const invitationUrl = (token) => `/invitations/${encodeURIComponent(token)}`

/**
 * @param {string} token
 * @returns {Promise<import('../schemas/invitation.schema').Invitation>}
 */
export async function getInvitation(token) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/invitations.mock')
    return mock.getInvitation(token)
  }
  const { data } = await apiClient.get(invitationUrl(token))
  return data
}

/**
 * @param {{ token: string, password: string, acceptedTerms: true }} activation
 * @returns {Promise<{ token: string }>}
 */
export async function activateAccount({ token, password, acceptedTerms }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/invitations.mock')
    return mock.activateAccount(token)
  }
  const { data } = await apiClient.post(`${invitationUrl(token)}/activate`, {
    password,
    acceptedTerms,
  })
  return data
}
