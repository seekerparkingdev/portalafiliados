import { useId, useState } from 'react'
import { CustomRangeForm } from '@/components/CustomRangeForm'
import { SelectField } from '@/components/SelectField'

const PERIOD_OPTIONS = [
  { value: 'week', label: 'Esta semana' },
  { value: 'month', label: 'Este mes' },
  { value: 'custom', label: 'Personalizado' },
]

/** Solo con un evento elegido (A12). */
const ALL_DATES_OPTION = { value: 'all', label: 'Todas las fechas' }

const ORIGIN_OPTIONS = [
  { value: 'all', label: 'Todas' },
  { value: 'links', label: 'Vía tus links' },
  { value: 'event', label: 'Ventas del evento' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Por confirmar' },
  { value: 'confirmed', label: 'Confirmada' },
  { value: 'cancelled', label: 'Anulada' },
]

/**
 * Filtros de Ventas (FR-013). Desde 768 px, en una fila como el diseño (pasan a otra si no entran);
 * debajo, el período y "Filtros (n)", que despliega los demás (A6, D9). Origen solo si el afiliado ve
 * todas las ventas (A11) y Estado solo si ve la comisión. Sin sus opciones (cargando o con error), venue y
 * evento solo ofrecen "todos", como Mi panel.
 * @param {{
 *   filters: import('../hooks/useSalesFilters').SalesFilters,
 *   selectedPeriod: import('../hooks/useSalesFilters').SalesPeriod,
 *   activeCount: number,
 *   scope: import('../schemas/sales.schema').SalesScope,
 *   canChooseOrigin: boolean,
 *   showsCommission: boolean,
 *   today: string,
 *   onPeriodChange: (period: import('../hooks/useSalesFilters').SalesPeriod) => void,
 *   onRangeApply: (range: import('@/utils/period').CustomRange) => void,
 *   onVenueChange: (id?: number) => void,
 *   onEventChange: (id?: number) => void,
 *   onOriginChange: (origin: 'all' | 'links' | 'event') => void,
 *   onStatusChange: (status: 'all' | 'pending' | 'confirmed' | 'cancelled') => void,
 * }} props
 */
export function SalesFilters({
  filters,
  selectedPeriod,
  activeCount,
  scope,
  canChooseOrigin,
  showsCommission,
  today,
  onPeriodChange,
  onRangeApply,
  onVenueChange,
  onEventChange,
  onOriginChange,
  onStatusChange,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()
  const events = scope.events?.filter((event) => !filters.venueId || event.venue_id === filters.venueId)
  const toOptions = (items = []) => items.map(({ id, name }) => ({ value: String(id), label: name }))
  /** @param {string} value Vacío: todos. */
  const toId = (value) => (value ? Number(value) : undefined)

  return (
    <section aria-label="Filtros" className="flex flex-col gap-3 rounded-card border border-line bg-white p-4">
      {/* Valor arbitrario (Constitución III): 10 rem es el ancho mínimo en que "Todos mis eventos" entra
          sin cortarse; los campos se reparten la fila como en el diseño. Solo se usa aquí. */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        <SelectField
          label="Período"
          placeholder={null}
          options={filters.eventId ? [...PERIOD_OPTIONS, ALL_DATES_OPTION] : PERIOD_OPTIONS}
          value={selectedPeriod}
          onChange={(event) => onPeriodChange(event.target.value)}
        />
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((current) => !current)}
          className="min-h-11 rounded-button border border-secondary-line bg-white px-4 text-sm font-semibold text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action md:hidden"
        >
          Filtros{activeCount > 0 && ` (${activeCount})`}
        </button>
        {/* En el celular se ocultan hasta abrir "Filtros"; desde 768 px siempre están. */}
        <div id={panelId} className={`contents ${isOpen ? '' : 'max-md:hidden'}`}>
          <SelectField
            label="Venue"
            placeholder="Todos mis venues"
            options={toOptions(scope.venues)}
            value={filters.venueId ?? ''}
            onChange={(event) => onVenueChange(toId(event.target.value))}
            disabled={!scope.venues}
          />
          <SelectField
            label="Evento"
            placeholder="Todos mis eventos"
            options={toOptions(events)}
            value={filters.eventId ?? ''}
            onChange={(event) => onEventChange(toId(event.target.value))}
            disabled={!scope.events}
          />
          {canChooseOrigin && (
            <SelectField
              label="Origen"
              placeholder={null}
              options={ORIGIN_OPTIONS}
              value={filters.origin}
              onChange={(event) => onOriginChange(event.target.value)}
            />
          )}
          {showsCommission && (
            <SelectField
              label="Estado"
              placeholder={null}
              options={STATUS_OPTIONS}
              value={filters.status}
              onChange={(event) => onStatusChange(event.target.value)}
            />
          )}
        </div>
      </div>
      {selectedPeriod === 'custom' && (
        <CustomRangeForm
          today={today}
          defaultValues={{ dateFrom: filters.dateFrom ?? '', dateTo: filters.dateTo ?? '' }}
          onApply={onRangeApply}
        />
      )}
    </section>
  )
}
