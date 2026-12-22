import { apiClient, unwrap } from '@/lib/api-client'
import { affiliateLinksSchema } from '../schemas/links.schema'

// Contrato del backend: specs/004-affiliate-links/contracts/api.md

/**
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/links.schema').AffiliateLink[]>}
 */
export async function getAffiliateLinks(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/links.mock')
    return affiliateLinksSchema.parse(unwrap(await mock.getAffiliateLinks(affiliateId)))
  }
  return affiliateLinksSchema.parse(unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/links`)))
}

/**
 * QR (PNG o SVG) o historia de un link, como archivo (D6).
 * @param {{
 *   affiliateId: number,
 *   linkId: number,
 *   file: import('../schemas/links.schema').LinkFile,
 * }} request
 * @returns {Promise<Blob>}
 */
export async function getLinkFile({ affiliateId, linkId, file }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/links.mock')
    return mock.getLinkFile({ affiliateId, linkId, file })
  }
  const linkUrl = `/portal-afiliados/${affiliateId}/links/${linkId}`
  const { data } =
    file === 'story'
      ? await apiClient.get(`${linkUrl}/historia`, { responseType: 'blob' })
      : await apiClient.get(`${linkUrl}/qr`, {
          params: { format: file === 'qr-svg' ? 'svg' : 'png' },
          responseType: 'blob',
        })
  return data
}
