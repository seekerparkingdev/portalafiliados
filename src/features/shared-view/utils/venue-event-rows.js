import { formatDay } from '@/utils/results-format'

/**
 * Fila del desglose lista para mostrar.
 * @typedef {{ key: string, name: string, detail: string, sales: number }} BreakdownRow
 */

/**
 * Detalle de una fila: "<venue> · 8 nov" para un evento, "Otros eventos" para el resto de un venue
 * que también tiene filas de eventos, y "Venue" en los demás casos (D10).
 * @param {import('../schemas/shared-view.schema').VenueEventRow} row
 * @param {'mx' | 'ar'} country
 */
function getDetail({ venue, event, other_events: hasOtherEvents }, country) {
  if (event) {
    const venueName = venue?.name ?? ''
    if (!event.date) return venueName
    const day = formatDay(event.date.slice(0, 10), country)
    return venueName ? `${venueName} · ${day}` : day
  }
  return hasOtherEvents ? 'Otros eventos' : 'Venue'
}

/**
 * Filas del desglose: sin las que no tienen reservas y de mayor a menor (FR-017).
 * @param {import('../schemas/shared-view.schema').VenueEventRow[]} rows
 * @param {'mx' | 'ar'} country
 * @returns {BreakdownRow[]}
 */
export function getBreakdownRows(rows, country) {
  return rows
    .filter(({ sales }) => sales > 0)
    .sort((a, b) => b.sales - a.sales)
    .map((row) => ({
      key: `${row.venue?.id ?? '-'}:${row.event?.id ?? (row.other_events ? 'otros' : 'venue')}`,
      name: row.event?.name ?? row.venue?.name ?? '',
      detail: getDetail(row, country),
      sales: row.sales,
    }))
}
