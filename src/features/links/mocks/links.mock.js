import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { getMainLinkUrl, getScopeLinkUrl, SCOPES } from '@/mocks/scopes'
import { simulateLatency } from '@/mocks/simulate-latency'
import { getLinkDetail, getLinkName } from '@/utils/link-destination'
import { addDays, getToday } from '@/utils/period'
import { formatDiscount } from '@/utils/results-format'
import { affiliateLinksSchema } from '../schemas/links.schema'
import { createQrPng, createQrSvg, createStoryPng } from './link-files.mock'

// Casos en specs/004-affiliate-links/quickstart.md. Contrato del backend en contracts/api.md.

/** "Vence pronto": 7 días o menos (FR-006). En la API real lo decide el servidor. */
const EXPIRING_DAYS = 7
const DEFAULT_DISCOUNT = { type: 'percentage', value: 10 }

/**
 * Lo que cada link tiene distinto del resto. `expiresIn`: días desde hoy; sin él, los eventos vencen
 * al terminar y los venues no vencen. `neverExpires`: evento sin vencimiento. Los de "Listas largas"
 * (alcance largo) cubren los demás casos.
 * @type {Record<string, {
 *   expiresIn?: number,
 *   neverExpires?: boolean,
 *   noDiscount?: boolean,
 *   tracking?: boolean,
 *   paused?: boolean,
 *   cancelled?: boolean,
 * }>}
 */
const LINK_SETTINGS = {
  // Como el diseño: F1 sin descuento y solo seguimiento.
  f1: { noDiscount: true, tracking: true },
  // Un link de venue con fecha de fin, para "Vence pronto" en todos los alcances.
  autodromo: { expiresIn: 5 },
  palacio: { paused: true },
  'foro-sol': { noDiscount: true },
  centro: { tracking: true, expiresIn: -3 },
  terminado: { neverExpires: true },
  'terminado-2': { cancelled: true },
}

/** En "Listas largas", el QR de este link falla y la historia de este otro no se puede generar. */
const QR_FAILS_KEY = 'nuevo'
const STORY_FAILS_KEY = 'expo'

/** @param {number} affiliateId */
function getAffiliate(affiliateId) {
  const affiliate = findMockAffiliate(affiliateId)
  if (!affiliate) mockError(403, 'No tenés acceso a este afiliado.', 19028)
  // Con la sección apagada no se entrega nada (FR-027).
  if (!affiliate.access.sharesLinks || !affiliate.access.sections.links) {
    mockError(403, 'Esta sección no está habilitada para tu cuenta.', 19029)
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
 * @param {{ expiresAt?: string, endsAt?: string, paused?: boolean, cancelled?: boolean }} link
 * @param {string} today
 * @returns {import('../schemas/links.schema').LinkStatus}
 */
function getStatus({ expiresAt, endsAt, paused, cancelled }, today) {
  if (cancelled) return 'cancelled'
  if (paused) return 'paused'
  if ((expiresAt && expiresAt < today) || (endsAt && endsAt < today)) return 'expired'
  return expiresAt && expiresAt <= addDays(today, EXPIRING_DAYS) ? 'expiring' : 'active'
}

/**
 * Mensaje listo: con el descuento solo si el link lo tiene, y el link al final (FR-018).
 * @param {{ type: string, name: string, venueName?: string, url: string, discountText?: string }} link
 */
function getShareMessage({ type, name, venueName, url, discountText }) {
  const discount = discountText ? ` con ${discountText} de descuento` : ''
  if (type === 'event') {
    return `¿Vas a ${name}? Reservá tu estacionamiento en ${venueName}${discount} y llegá sin vueltas: ${url}`
  }
  if (type === 'venue') return `¿Vas a ${name}? Reservá tu estacionamiento${discount} y llegá sin vueltas: ${url}`
  return `Reservá tu estacionamiento${discount} y llegá sin vueltas: ${url}`
}

/**
 * Links del afiliado con la forma del backend, ordenados como FR-008. `key` es el id de texto del catálogo.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @returns {{ key: string, link: import('../schemas/links.schema').AffiliateLink }[]}
 */
function buildLinks({ key: affiliateKey, access, behavior }) {
  if (behavior.noLinks) return []

  const today = getToday(access.country)
  const scope = SCOPES[behavior.scope ?? 'short']
  const isLongScope = behavior.scope === 'long'
  // Ids numéricos por posición en el catálogo: el principal es 1.
  const getVenue = (venueId) => {
    const index = scope.venues.findIndex(({ id }) => id === venueId)
    return { id: index + 1, name: scope.venues[index].name }
  }

  const toLink = ({ key, id, isMain = false, type, venue = null, event = null, url, weight, endsAt }) => {
    const settings = LINK_SETTINGS[key] ?? {}
    let expiresAt = settings.neverExpires ? undefined : endsAt
    if (settings.expiresIn !== undefined) expiresAt = addDays(today, settings.expiresIn)
    const status = getStatus({ ...settings, expiresAt, endsAt }, today)
    const canDownload = !access.isPaused && (status === 'active' || status === 'expiring')
    const discount = canDownload && !settings.noDiscount ? DEFAULT_DISCOUNT : null
    // En "Listas largas", direcciones como las del sitio sin acortador.
    const fullUrl = isLongScope ? `${url}?afi=${affiliateKey.toUpperCase()}&afi_link=${id}` : url

    return {
      key,
      link: {
        id,
        is_main: isMain,
        destination: { type, venue, event },
        url: fullUrl,
        discount,
        expires_at: expiresAt ? `${expiresAt} 23:59:59` : null,
        status,
        generates_commission: !settings.tracking,
        metrics: getTotals(`${affiliateKey}-${key}`, { weight, neverSold: behavior.neverSold }),
        share_message: getShareMessage({
          type,
          name: (event ?? venue)?.name,
          venueName: venue?.name,
          url: fullUrl,
          discountText: discount && formatDiscount(discount, access),
        }),
        can_download: canDownload,
      },
    }
  }

  const mainLink = toLink({
    key: 'main',
    id: 1,
    isMain: true,
    type: 'affiliate',
    url: getMainLinkUrl(affiliateKey),
    weight: 1.5,
  })
  const venueLinks = scope.venues
    .map((venue, index) => ({ ...venue, linkId: index + 2 }))
    .filter(({ hasLink = true }) => hasLink)
    .map(({ id, linkId, weight }) =>
      toLink({
        key: id,
        id: linkId,
        type: 'venue',
        venue: getVenue(id),
        url: getScopeLinkUrl(affiliateKey, id),
        weight,
      }),
    )
  const eventLinks = scope.events
    .map((event, index) => ({ ...event, eventId: index + 1, linkId: scope.venues.length + index + 2 }))
    .filter(({ hasLink = true }) => hasLink)
    .map(({ id, eventId, linkId, name, venueId, weight, startsIn, days }) => {
      const date = startsIn === undefined ? undefined : addDays(today, startsIn)
      return toLink({
        key: id,
        id: linkId,
        type: 'event',
        venue: getVenue(venueId),
        event: { id: eventId, name, date: date ? `${date} 21:00:00` : null },
        url: getScopeLinkUrl(affiliateKey, id),
        weight,
        // El link de un evento vence cuando termina.
        endsAt: date && addDays(date, days - 1),
      })
    })

  // "Listas largas" tiene otro link a la página del afiliado, que no es el principal.
  const campaignLinks = isLongScope
    ? [
        toLink({
          key: 'campaign',
          id: scope.venues.length + scope.events.length + 2,
          type: 'affiliate',
          url: getMainLinkUrl(affiliateKey),
          weight: 0.3,
        }),
      ]
    : []

  const isCurrent = ({ link }) => link.status === 'active' || link.status === 'expiring'
  const others = [...venueLinks, ...eventLinks, ...campaignLinks].sort(
    (a, b) => Number(isCurrent(b)) - Number(isCurrent(a)) || b.link.metrics.sales - a.link.metrics.sales,
  )
  return [mainLink, ...others]
}

/** @param {number} affiliateId */
export async function getAffiliateLinks(affiliateId) {
  await simulateLatency()
  const affiliate = getAffiliate(affiliateId)
  if (affiliate.behavior.linksFail) throw new ApiError({ code: 'NETWORK_ERROR' })

  return mockResponse(parseExact(affiliateLinksSchema, buildLinks(affiliate).map(({ link }) => link)))
}

/**
 * QR o historia de un link.
 * @param {{
 *   affiliateId: number,
 *   linkId: number,
 *   file: import('../schemas/links.schema').LinkFile,
 * }} request
 * @returns {Promise<Blob>}
 */
export async function getLinkFile({ affiliateId, linkId, file }) {
  await simulateLatency()
  const affiliate = getAffiliate(affiliateId)
  const found = buildLinks(affiliate).find(({ link }) => link.id === linkId)
  if (!found) mockError(404, 'No se encontró el link.')

  const { key, link } = found
  if (!link.can_download) mockError(409, 'Este link no se puede descargar.', 19031)

  const isLongScope = affiliate.behavior.scope === 'long'
  if (file !== 'story') {
    if (isLongScope && key === QR_FAILS_KEY) throw new ApiError({ code: 'NETWORK_ERROR' })
    return file === 'qr-svg' ? createQrSvg(link.url) : createQrPng(link.url)
  }

  if (isLongScope && key === STORY_FAILS_KEY) mockError(500, 'Ocurrió un error inesperado.')
  return createStoryPng({
    title: getLinkName(link, affiliate.affiliateName),
    subtitle: getLinkDetail(link, affiliate.access.country),
    discountText: link.discount && `${formatDiscount(link.discount, affiliate.access)} OFF en tu estacionamiento`,
    url: link.url,
  })
}
