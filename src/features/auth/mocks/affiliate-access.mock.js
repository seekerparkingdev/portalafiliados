import { ApiError } from '@/lib/api-error'
import { getMockSessionRole, MOCK_ACCOUNTS, createMockToken } from '@/mocks/accounts'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { simulateLatency } from '@/mocks/simulate-latency'
import { useSessionStore } from '@/lib/session-store'
import { affiliateAccessSchema } from '../schemas/affiliate-access.schema'

// En memoria: el caso "Acceso quitado" vuelve a empezar al recargar.
const visitedAffiliates = new Set()
const lostAffiliates = new Set()

/** @param {number} affiliateId */
export const hasLostAccess = (affiliateId) => lostAffiliates.has(affiliateId)

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/me`.
 * @param {number} affiliateId
 */
export async function getAffiliateAccess(affiliateId) {
  await simulateLatency()

  const affiliate = findMockAffiliate(affiliateId)
  if (affiliate?.behavior.accessFails) throw new ApiError({ code: 'NETWORK_ERROR' })

  if (affiliate?.behavior.losesAccess && visitedAffiliates.has(affiliateId)) {
    lostAffiliates.add(affiliateId)
  }
  const role = getMockSessionRole(affiliateId)
  if (!affiliate || !role || lostAffiliates.has(affiliateId)) {
    mockError(403, 'No tenés acceso a este afiliado.', 19028)
  }

  visitedAffiliates.add(affiliateId)
  const { token } = useSessionStore.getState()
  const account = MOCK_ACCOUNTS.find(({ user }) => token === createMockToken(user.id))
  const { access, behavior } = affiliate
  const commissionShown = access.commissionMode !== 'none'

  return mockResponse(
    parseExact(affiliateAccessSchema, {
      user: account.user,
      affiliate: {
        id: affiliateId,
        name: affiliate.affiliateName,
        code: affiliate.key.toUpperCase(),
        shares_links: access.sharesLinks,
        paused: access.isPaused,
        currency: access.currency,
      },
      role,
      sections: {
        links: access.sections.links,
        events: access.sections.events,
        payments: access.sections.payments,
        reservation_detail: access.sections.sales,
      },
      commission_mode: access.commissionMode,
      with_service_charge: Boolean(behavior.includesServiceCharge),
      with_extras: Boolean(behavior.includesExtras),
      can_choose_origin: access.canChooseOrigin,
      sees_billing_data: access.sections.payments && commissionShown && role !== 'read',
      affiliates_count: account.memberships.length,
    }),
  )
}
