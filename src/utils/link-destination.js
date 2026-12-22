import { formatDay } from '@/utils/results-format'

/** @typedef {import('@/features/links/schemas/links.schema').AffiliateLink} AffiliateLink */

/**
 * Nombre del venue o evento; en los links a la página del afiliado, el del afiliado.
 * @param {AffiliateLink} link
 * @param {string} affiliateName
 */
export const getLinkName = ({ destination }, affiliateName) =>
  (destination.event ?? destination.venue)?.name ?? affiliateName

/**
 * "Auditorio Nacional · 8 nov", "Todos los eventos del venue" o "Todos tus venues".
 * @param {AffiliateLink} link
 * @param {'mx' | 'ar'} country
 */
export function getLinkDetail({ destination: { type, venue, event } }, country) {
  if (type === 'affiliate') return 'Todos tus venues'
  if (type === 'venue') return 'Todos los eventos del venue'
  // `date` trae también la hora, que no se muestra.
  return [venue?.name, event?.date && formatDay(event.date.slice(0, 10), country)].filter(Boolean).join(' · ')
}
