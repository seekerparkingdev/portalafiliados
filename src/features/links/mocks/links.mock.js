import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { parseExact } from '@/mocks/parse-exact'
import { getMainLinkUrl, getScopeLinkUrl, SCOPES } from '@/mocks/scopes'
import { simulateLatency } from '@/mocks/simulate-latency'
import { addDays, getToday } from '@/utils/period'
import { formatDateRange, formatDiscount } from '@/utils/results-format'
import { affiliateLinksSchema } from '../schemas/links.schema'
import { createQrPng, createQrSvg, createStoryPng } from './link-files.mock'

// Casos en specs/004-affiliate-links/quickstart.md. Contrato propuesto en contracts/api.md.

/** "Vence pronto": 7 días o menos (FR-006). En la API real lo decide el servidor. */
const EXPIRING_DAYS = 7
const DEFAULT_DISCOUNT = { type: 'percentage', value: 10 }

/**
 * Lo que cada link tiene distinto del resto. `expiresIn`: días desde hoy; sin él, los eventos vencen
 * al terminar y los venues no vencen. Los de "Listas largas" (alcance largo) cubren los demás casos.
 * @type {Record<string, { expiresIn?: number, noDiscount?: boolean, tracking?: boolean, paused?: boolean }>}
 */
const LINK_SETTINGS = {
  // Como el diseño: F1 sin descuento y solo seguimiento.
  f1: { noDiscount: true, tracking: true },
  // Un link de venue con fecha de fin, para "Vence pronto" en todos los alcances.
  autodromo: { expiresIn: 5 },
  palacio: { paused: true },
  'foro-sol': { noDiscount: true },
  centro: { tracking: true },
}

/** En "Listas largas", el QR de este link falla y la historia de este otro no se puede generar. */
const QR_FAILS_ID = 'nuevo'
const STORY_FAILS_ID = 'expo'

/** @param {string} affiliateId */
function getAffiliate(affiliateId) {
  const affiliate = findMockAffiliate(affiliateId)
  if (!affiliate) throw new ApiError({ code: 'AFFILIATE_FORBIDDEN', status: 403 })
  // Con la sección apagada no se entrega nada (FR-027).
  if (!affiliate.access.sharesLinks || !affiliate.access.sections.links) {
    throw new ApiError({ code: 'SECTION_DISABLED', status: 403 })
  }
  return affiliate
}

/**
 * Número estable a partir de un texto: las cifras no cambian entre recargas (D11).
 * @param {string} text
 */
function hash(text) {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0), 16777619)
  return value >>> 0
}

/**
 * Clicks, registros y ventas totales desde que se creó el link.
 * @param {string} key
 * @param {{ weight: number, neverSold?: boolean }} options
 */
function getTotals(key, { weight, neverSold }) {
  const clicks = Math.round((300 + (hash(key) % 6000)) * weight)
  const registrations = Math.round(clicks * (0.08 + (hash(`${key}-r`) % 5) / 100))
  const sales = neverSold ? 0 : Math.round(registrations * (0.4 + (hash(`${key}-s`) % 20) / 100))
  return { clicks, registrations, sales }
}

/**
 * @param {string | undefined} expiresAt
 * @param {string} today
 * @param {boolean} isPaused
 * @returns {import('../schemas/links.schema').LinkStatus}
 */
function getStatus(expiresAt, today, isPaused) {
  if (isPaused) return 'paused'
  if (!expiresAt) return 'active'
  if (expiresAt < today) return 'expired'
  return expiresAt <= addDays(today, EXPIRING_DAYS) ? 'expiring' : 'active'
}

/**
 * Mensaje listo: con el descuento solo si el link lo tiene, y el link corto al final (FR-018).
 * @param {{ kind: string, name: string, venueName?: string, url: string, discountText?: string }} link
 */
function getShareMessage({ kind, name, venueName, url, discountText }) {
  const shortUrl = url.replace(/^https?:\/\//, '')
  const discount = discountText ? ` con ${discountText} de descuento` : ''
  if (kind === 'event') {
    return `¿Vas al ${name}? Reservá tu estacionamiento en ${venueName}${discount} y llegá sin vueltas: ${shortUrl}`
  }
  if (kind === 'venue') {
    return `¿Vas a ${name}? Reservá tu estacionamiento${discount} y llegá sin vueltas: ${shortUrl}`
  }
  return `Reservá el estacionamiento para tu próximo evento${discount} y llegá sin vueltas: ${shortUrl}`
}

/**
 * Todos los links del afiliado, ordenados como FR-008.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
function buildLinks({ affiliateId, affiliateName, access, behavior }) {
  if (behavior.noLinks) return []

  const today = getToday(access.country)
  const scope = SCOPES[behavior.scope ?? 'short']
  const venueNames = Object.fromEntries(scope.venues.map(({ id, name }) => [id, name]))

  const toLink = ({ id, kind, name, venueName, dateFrom, dateTo, url, weight, expiresAt }) => {
    const settings = LINK_SETTINGS[id] ?? {}
    const linkExpiresAt = settings.expiresIn === undefined ? expiresAt : addDays(today, settings.expiresIn)
    const status = getStatus(linkExpiresAt, today, Boolean(settings.paused))
    const isShareable = !access.isPaused && (status === 'active' || status === 'expiring')
    const discount = isShareable && !settings.noDiscount ? DEFAULT_DISCOUNT : undefined
    const discountText = discount && formatDiscount(discount, access)

    return {
      id,
      kind,
      name,
      venueName,
      dateFrom,
      dateTo: dateTo === dateFrom ? undefined : dateTo,
      url,
      slug: url.split('/').pop(),
      discount,
      expiresAt: linkExpiresAt,
      status,
      attribution: settings.tracking ? 'tracking' : 'commission',
      ...getTotals(`${affiliateId}-${id}`, { weight, neverSold: behavior.neverSold }),
      shareMessage: getShareMessage({ kind, name, venueName, url, discountText }),
    }
  }

  const mainLink = toLink({
    id: 'main',
    kind: 'main',
    name: affiliateName,
    url: getMainLinkUrl(affiliateId),
    weight: 1.5,
  })
  const venueLinks = scope.venues
    .filter(({ hasLink = true }) => hasLink)
    .map(({ id, name, weight }) =>
      toLink({ id, kind: 'venue', name, url: getScopeLinkUrl(affiliateId, id), weight }),
    )
  const eventLinks = scope.events
    .filter(({ hasLink = true }) => hasLink)
    .map(({ id, name, venueId, weight, startsIn, days }) => {
      const dateFrom = startsIn === undefined ? undefined : addDays(today, startsIn)
      const dateTo = dateFrom && addDays(dateFrom, days - 1)
      return toLink({
        id,
        kind: 'event',
        name,
        venueName: venueNames[venueId],
        dateFrom,
        dateTo,
        url: getScopeLinkUrl(affiliateId, id),
        weight,
        // El link de un evento vence cuando termina.
        expiresAt: dateTo,
      })
    })

  const isCurrent = ({ status }) => status === 'active' || status === 'expiring'
  const others = [...venueLinks, ...eventLinks].sort(
    (a, b) => Number(isCurrent(b)) - Number(isCurrent(a)) || b.sales - a.sales,
  )
  return [mainLink, ...others]
}

/**
 * @param {string} affiliateId
 * @returns {Promise<import('../schemas/links.schema').AffiliateLinks>}
 */
export async function getAffiliateLinks(affiliateId) {
  await simulateLatency()
  const affiliate = getAffiliate(affiliateId)
  if (affiliate.behavior.linksFail) throw new ApiError({ code: 'NETWORK_ERROR' })

  return parseExact(affiliateLinksSchema, {
    links: buildLinks(affiliate),
    updatedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  })
}

/**
 * QR o historia de un link.
 * @param {{
 *   affiliateId: string,
 *   linkId: string,
 *   file: import('../schemas/links.schema').LinkFile,
 * }} request
 * @returns {Promise<Blob>}
 */
export async function getLinkFile({ affiliateId, linkId, file }) {
  await simulateLatency()
  const affiliate = getAffiliate(affiliateId)
  const link = buildLinks(affiliate).find(({ id }) => id === linkId)
  if (!link) throw new ApiError({ code: 'NOT_FOUND', status: 404 })

  const isUnavailable = affiliate.access.isPaused || link.status === 'expired' || link.status === 'paused'
  if (isUnavailable) throw new ApiError({ code: 'LINK_UNAVAILABLE', status: 410 })

  const isLongScope = affiliate.behavior.scope === 'long'
  if (file === 'qr-svg') {
    if (isLongScope && linkId === QR_FAILS_ID) throw new ApiError({ code: 'NETWORK_ERROR' })
    return createQrSvg(link.url)
  }
  if (file === 'qr-png') {
    if (isLongScope && linkId === QR_FAILS_ID) throw new ApiError({ code: 'NETWORK_ERROR' })
    return createQrPng(link.url)
  }

  if (isLongScope && linkId === STORY_FAILS_ID) {
    throw new ApiError({ code: 'STORY_FAILED', status: 500 })
  }
  const { country } = affiliate.access
  const subtitle =
    link.kind === 'event'
      ? [link.venueName, link.dateFrom && formatDateRange({ from: link.dateFrom, to: link.dateTo ?? link.dateFrom }, country)]
          .filter(Boolean)
          .join(' · ')
      : link.kind === 'venue'
        ? 'Todos los eventos del venue'
        : 'Todos tus venues'
  return createStoryPng({
    title: link.name,
    subtitle,
    discountText: link.discount && `${formatDiscount(link.discount, affiliate.access)} OFF en tu estacionamiento`,
    url: link.url,
  })
}
