import { useNow } from '@/hooks/useNow'
import { formatDateRange, formatUpdatedAt } from '@/utils/results-format'

/**
 * Fechas del período y última actualización.
 * @param {{
 *   dateFrom: string,
 *   dateTo: string,
 *   updatedAt?: string,
 *   isUpdating: boolean,
 *   country: 'mx' | 'ar',
 * }} props Sin `updatedAt` (falló la consulta), solo se muestran las fechas.
 */
export function ResultsStatus({ dateFrom, dateTo, updatedAt, isUpdating, country }) {
  const now = useNow()
  const updateText = updatedAt && formatUpdatedAt(updatedAt, now)

  return (
    <div className="text-13 leading-tight text-ink-muted">
      <p>
        {formatDateRange({ from: dateFrom, to: dateTo }, country)}
        {isUpdating && <span aria-hidden="true"> · Actualizando…</span>}
        {!isUpdating && updateText && ` · ${updateText}`}
      </p>
      {/* Aparte, para no anunciar cada minuto el tiempo transcurrido. */}
      <p role="status" className="sr-only">
        {isUpdating && 'Actualizando…'}
      </p>
    </div>
  )
}
