import { Button } from '@/components/Button'

/** Cómo se nombra cada estado en "No hay eventos <…> en este venue." */
const STATUS_WORDS = { upcoming: 'próximos', ongoing: 'en curso', finished: 'finalizados' }

/**
 * Estados sin eventos (A1, A2): el afiliado no participa en ninguno (`empty`), no tiene próximos
 * (`no-upcoming`, FR-016) o el venue elegido no tiene eventos en ese estado (`no-results`, FR-014).
 * @param {(
 *   | { variant: 'empty' }
 *   | { variant: 'no-upcoming', onShowStatus: (status: 'ongoing' | 'finished') => void }
 *   | { variant: 'no-results', status: import('../schemas/events.schema').EventStatus, onShowAllVenues?: () => void }
 * )} props En `no-results`, sin `onShowAllVenues` no hay venue elegido: "No tenés eventos <estado>."
 */
export function NoEvents(props) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-white px-4 py-10 text-center">
      {props.variant === 'empty' && (
        <>
          <p className="text-15 font-bold">Todavía no participás en eventos.</p>
          <p className="text-sm text-ink-muted">Cuando Seeker te sume a un evento, lo vas a ver acá.</p>
        </>
      )}
      {props.variant === 'no-upcoming' && (
        <>
          <p className="text-15 font-bold">No tenés eventos próximos.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="secondary" onClick={() => props.onShowStatus('ongoing')}>
              Ver en curso
            </Button>
            <Button variant="secondary" onClick={() => props.onShowStatus('finished')}>
              Ver finalizados
            </Button>
          </div>
        </>
      )}
      {props.variant === 'no-results' && (
        <>
          <p className="text-15 font-bold">
            {props.onShowAllVenues
              ? `No hay eventos ${STATUS_WORDS[props.status]} en este venue.`
              : `No tenés eventos ${STATUS_WORDS[props.status]}.`}
          </p>
          {props.onShowAllVenues && (
            <Button variant="secondary" onClick={props.onShowAllVenues}>
              Ver todos mis venues
            </Button>
          )}
        </>
      )}
    </div>
  )
}
