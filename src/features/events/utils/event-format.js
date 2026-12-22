import { formatCount, formatDateRange } from '@/utils/results-format'

/** Desde cuántos estacionamientos se muestra la cantidad en lugar de los nombres (FR-005). */
const MAX_NAMED_PARKINGS = 2

/**
 * "24 oct 2026": el día en que empieza, sin la hora (D15).
 * @param {{ date: string }} event
 * @param {import('@/utils/results-format').Country} country
 */
export function formatEventDate({ date }, country) {
  const day = date.slice(0, 10)
  return formatDateRange({ from: day, to: day }, country)
}

/**
 * "Plaza de Toros · Estac. A y B" con 1 o 2 estacionamientos; "Auditorio Nacional · 3 estacionamientos"
 * con 3 o más o ninguno (D9). Los nombres repiten "Estac." como los entrega el sistema de Seeker, salvo el segundo
 * cuando empiezan igual, como el diseño.
 * @param {string} venueName
 * @param {{ name: string }[]} parkings
 * @param {import('@/utils/results-format').Country} country
 */
export function formatParkings(venueName, parkings, country) {
  if (parkings.length === 0 || parkings.length > MAX_NAMED_PARKINGS) {
    return `${venueName} · ${formatCount(parkings.length, country)} estacionamientos`
  }
  const [first, second] = parkings.map(({ name }) => name)
  if (!second) return `${venueName} · ${first}`
  const sharedPrefix = first.match(/^\S+\s/)?.[0]
  const shortSecond = sharedPrefix && second.startsWith(sharedPrefix) ? second.slice(sharedPrefix.length) : second
  return `${venueName} · ${first} y ${shortSecond}`
}

/**
 * "1,204 (201)" con las reservas por links (FR-006); si no, "1,204".
 * @param {{ sales: number, link_sales?: number }} figures
 * @param {import('@/utils/results-format').Country} country
 */
export function formatEventReservations({ sales, link_sales: linkSales }, country) {
  const total = formatCount(sales, country)
  return linkSales === undefined ? total : `${total} (${formatCount(linkSales, country)})`
}

/**
 * Qué incluyen los montos del afiliado (FR-010, A8).
 * @param {{ with_service_charge: boolean, with_extras: boolean }} access
 */
export function getAmountsNote({ with_service_charge: withServiceCharge, with_extras: withExtras }) {
  if (withServiceCharge && withExtras) return 'Los montos incluyen service charge, extras y seguros.'
  if (withServiceCharge) return 'Los montos incluyen service charge y no incluyen extras ni seguros.'
  if (withExtras) return 'Los montos incluyen extras y seguros y no incluyen service charge.'
  return 'Los montos no incluyen service charge, extras ni seguros.'
}
