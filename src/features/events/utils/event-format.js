import { formatCount } from '@/utils/results-format'

/** Desde cuántos estacionamientos se muestra la cantidad en lugar de los nombres (FR-005). */
const MAX_NAMED_LOTS = 2

/**
 * "Plaza de Toros · Estac. A y B" con 1 o 2 estacionamientos; "Auditorio Nacional · 3 estacionamientos"
 * con 3 o más (D9). Los nombres repiten "Estac." como los entrega el sistema de Seeker, salvo el segundo
 * cuando empiezan igual, como el diseño.
 * @param {string} venueName
 * @param {{ name: string }[]} parkingLots
 * @param {import('@/utils/results-format').Country} country
 */
export function formatParkingLots(venueName, parkingLots, country) {
  if (parkingLots.length > MAX_NAMED_LOTS) {
    return `${venueName} · ${formatCount(parkingLots.length, country)} estacionamientos`
  }
  const [first, second] = parkingLots.map(({ name }) => name)
  if (!second) return `${venueName} · ${first}`
  const sharedPrefix = first.match(/^\S+\s/)?.[0]
  const shortSecond = sharedPrefix && second.startsWith(sharedPrefix) ? second.slice(sharedPrefix.length) : second
  return `${venueName} · ${first} y ${shortSecond}`
}

/**
 * "1,204 (201)" con las reservas por links (FR-006); si no, "1,204".
 * @param {{ reservations: number, linkReservations?: number }} figures
 * @param {import('@/utils/results-format').Country} country
 */
export function formatEventReservations({ reservations, linkReservations }, country) {
  const total = formatCount(reservations, country)
  return linkReservations === undefined ? total : `${total} (${formatCount(linkReservations, country)})`
}
