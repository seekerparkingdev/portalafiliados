import { Button } from '@/components/Button'

/**
 * Sin reservas en el período (`empty`, A1) o sin resultados con los filtros elegidos (`no-results`, A2).
 * @param {{ variant: 'empty' } | { variant: 'no-results', onShowAll: () => void }} props
 */
export function NoSales(props) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      {props.variant === 'empty' ? (
        <>
          <p className="text-15 font-bold">No hay reservas en este período.</p>
          <p className="text-sm text-ink-muted">Probá con otro período.</p>
        </>
      ) : (
        <>
          <p className="text-15 font-bold">No hay reservas con estos filtros.</p>
          <Button variant="secondary" onClick={props.onShowAll}>
            Ver todas
          </Button>
        </>
      )}
    </div>
  )
}
