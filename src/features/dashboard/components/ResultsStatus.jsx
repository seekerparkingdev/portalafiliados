import { useNow } from '@/hooks/useNow'
import { formatDateRange, formatUpdatedAt } from '@/utils/results-format'

/**
 * Fechas del período y última actualización.
 * @param {{
 *   dateFrom: string,
 *   dateTo: string,
 *   receivedAt?: number,
 *   isUpdating: boolean,
 *   country: 'mx' | 'ar',
 * }} props `receivedAt`: cuándo llegaron las cifras; sin él (falló la consulta), solo se
 * muestran las fechas.
 */
export function ResultsStatus({ dateFrom, dateTo, receivedAt, isUpdating, country }) {
  const now = useNow()
  const updateText = receivedAt && formatUpdatedAt(receivedAt, now)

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
