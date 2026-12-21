import { apiClient } from '@/lib/api-client'
import { affiliateLinksSchema } from '../schemas/links.schema'

// Contrato propuesto: specs/004-affiliate-links/contracts/api.md

/** @param {number} affiliateId */
const linksUrl = (affiliateId) => `/affiliates/${encodeURIComponent(affiliateId)}/links`

/**
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/links.schema').AffiliateLinks>}
 */
export async function getAffiliateLinks(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/links.mock')
    return mock.getAffiliateLinks(affiliateId)
  }
  const { data } = await apiClient.get(linksUrl(affiliateId))
  return affiliateLinksSchema.parse(data)
}

/**
 * QR (PNG o SVG) o historia de un link, como archivo (D6).
 * @param {{
 *   affiliateId: number,
 *   linkId: string,
 *   file: import('../schemas/links.schema').LinkFile,
 * }} request
 * @returns {Promise<Blob>}
 */
export async function getLinkFile({ affiliateId, linkId, file }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/links.mock')
    return mock.getLinkFile({ affiliateId, linkId, file })
  }
  const linkUrl = `${linksUrl(affiliateId)}/${encodeURIComponent(linkId)}`
  const { data } =
    file === 'story'
      ? await apiClient.get(`${linkUrl}/story.png`, { responseType: 'blob' })
      : await apiClient.get(`${linkUrl}/qr`, {
          params: { format: file === 'qr-svg' ? 'svg' : 'png' },
          responseType: 'blob',
        })
  return data
}
