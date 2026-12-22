import { formatPeriod } from '../utils/settlement-format'

/**
 * Período de una fila del historial. Si está abierta es un botón que la muestra arriba; la que está
 * arriba dice "En pantalla" (A17, FR-008).
 * @param {{
 *   row: import('../schemas/settlements.schema').SettlementRow,
 *   country: 'mx' | 'ar',
 *   isShown: boolean,
 *   onSelect: (settlementId: string) => void,
 * }} props
 */
export function SettlementPeriod({ row, country, isShown, onSelect }) {
  const text = formatPeriod(row.period, country)
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
      {row.isOpen && !isShown ? (
        <button
          type="button"
          onClick={() => onSelect(row.id)}
          className="min-h-11 cursor-pointer text-left font-bold wrap-break-word text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          {text}
        </button>
      ) : (
        <span className="font-bold wrap-break-word">{text}</span>
      )}
      {isShown && <span className="text-xs font-semibold text-brand">En pantalla</span>}
    </span>
  )
}
