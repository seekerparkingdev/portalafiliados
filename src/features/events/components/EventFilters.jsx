import { SelectField } from '@/components/SelectField'

const STATUS_OPTIONS = [
  { value: 'upcoming', label: 'Próximos' },
  { value: 'ongoing', label: 'En curso' },
  { value: 'finished', label: 'Finalizados' },
]

/**
 * Estado (de a uno) y venue (FR-013). En el celular, los estados en una fila y el venue debajo, a todo
 * el ancho; desde 768 px, todo en una fila, como el diseño. Al menos 44 px de alto (FR-018).
 * @param {{
 *   status: import('../schemas/events.schema').EventStatus,
 *   venueId: string,
 *   venues: { id: string, name: string }[],
 *   onStatusChange: (status: import('../schemas/events.schema').EventStatus) => void,
 *   onVenueChange: (venueId: string) => void,
 * }} props `venueId` vacío es "Todos mis venues".
 */
export function EventFilters({ status, venueId, venues, onStatusChange, onVenueChange }) {
  return (
    <section aria-label="Filtros" className="flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
      <div role="group" aria-label="Estado" className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((option) => {
          const isSelected = option.value === status
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onStatusChange(option.value)}
              className={`min-h-11 rounded-full border px-4 text-13 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${
                isSelected
                  ? 'border-action bg-action text-white'
                  : 'border-secondary-line bg-white text-secondary hover:bg-dropzone'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {/* 240 px: el ancho de "Venue" en el diseño de escritorio. */}
      <div className="md:w-60">
        <SelectField
          label="Venue"
          placeholder="Todos mis venues"
          options={venues.map(({ id, name }) => ({ value: id, label: name }))}
          value={venueId}
          onChange={(event) => onVenueChange(event.target.value)}
        />
      </div>
    </section>
  )
}
