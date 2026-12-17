import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { parseExact } from '@/mocks/parse-exact'
import { simulateLatency } from '@/mocks/simulate-latency'
import { affiliateAccessSchema } from '../schemas/affiliate-access.schema'

// En memoria: el caso "Acceso quitado" vuelve a empezar al recargar.
const visitedAffiliates = new Set()
const lostAffiliates = new Set()

/** @param {string} affiliateId */
export const hasLostAccess = (affiliateId) => lostAffiliates.has(affiliateId)

/**
 * @param {string} affiliateId
 * @returns {Promise<import('../schemas/affiliate-access.schema').AffiliateAccess>}
 */
export async function getAffiliateAccess(affiliateId) {
  await simulateLatency()

  const affiliate = findMockAffiliate(affiliateId)
  if (affiliate?.behavior.accessFails) throw new ApiError({ code: 'NETWORK_ERROR' })

  if (affiliate?.behavior.losesAccess && visitedAffiliates.has(affiliateId)) {
    lostAffiliates.add(affiliateId)
  }
  if (!affiliate || lostAffiliates.has(affiliateId)) {
    throw new ApiError({ code: 'AFFILIATE_FORBIDDEN', status: 403 })
  }

  visitedAffiliates.add(affiliateId)
  const { affiliateName, access } = affiliate
  return parseExact(affiliateAccessSchema, { affiliateId, affiliateName, ...access })
}
