import { Button } from '@/components/Button'

/**
 * Sin links (FR-021) o sin coincidencias con el filtro o la búsqueda (FR-011).
 * @param {{ search?: string, onShowAll?: () => void }} props Con `onShowAll` es "sin resultados";
 * sin él, el afiliado todavía no tiene links.
 */
export function NoLinks({ search = '', onShowAll }) {
  const trimmedSearch = search.trim()
  const title = !onShowAll
    ? 'Todavía no tenés links'
    : trimmedSearch
      ? `No encontramos links con «${trimmedSearch}».`
      : 'No tenés links de este tipo.'

  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-white px-4 py-10 text-center">
      <p className="text-15 font-bold wrap-anywhere">{title}</p>
      {onShowAll ? (
        <Button variant="secondary" onClick={onShowAll}>
          Ver todos
        </Button>
      ) : (
        <p className="text-sm text-ink-muted">Seeker te los asigna cuando empezás a compartir.</p>
      )}
    </div>
  )
}
