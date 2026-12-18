import { SegmentedControl } from '@/components/SegmentedControl'

/**
 * "Todos / Venues / Eventos" con sus cantidades y el buscador (FR-009, FR-010).
 * @param {{
 *   kind: import('../hooks/useLinkFilters').LinkKindFilter,
 *   onKindChange: (kind: import('../hooks/useLinkFilters').LinkKindFilter) => void,
 *   search: string,
 *   onSearchChange: (search: string) => void,
 *   counts: { all: number, venue: number, event: number },
 * }} props
 */
export function LinkFilters({ kind, onKindChange, search, onSearchChange, counts }) {
  const options = [
    { value: 'all', label: `Todos (${counts.all})` },
    { value: 'venue', label: `Venues (${counts.venue})` },
    { value: 'event', label: `Eventos (${counts.event})` },
  ]

  return (
    <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
      <SegmentedControl label="Tipo de link" options={options} value={kind} onChange={onKindChange} />
      {/* Sin etiqueta visible, como el diseño: el nombre accesible lo da aria-label. */}
      <input
        type="search"
        aria-label="Buscar lugar o evento"
        placeholder="Buscar lugar o evento"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        className="h-11 w-full rounded-field border border-line-field bg-white px-3 text-base text-ink placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-action sm:text-sm md:w-80"
      />
    </div>
  )
}
