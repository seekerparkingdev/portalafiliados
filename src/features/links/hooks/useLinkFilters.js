import { useMemo, useState } from 'react'
import { getLinkName } from '@/utils/link-destination'
import { normalizeText } from '@/utils/normalize-text'

/** @typedef {'all' | 'venue' | 'event'} LinkKindFilter */

/**
 * Tipo elegido, búsqueda y la lista que queda (FR-009, FR-010). Se filtra en el navegador, sobre la
 * lista ya cargada (D4). Al cambiar de afiliado la página se vuelve a montar y empieza de cero.
 * @param {import('../schemas/links.schema').AffiliateLink[]} links
 * @param {string} affiliateName Nombre de los links a la página del afiliado, para la búsqueda.
 */
export function useLinkFilters(links, affiliateName) {
  const [kind, setKind] = useState(/** @type {LinkKindFilter} */ ('all'))
  const [search, setSearch] = useState('')

  // Los links a la página del afiliado cuentan y aparecen solo en "Todos".
  const counts = useMemo(
    () => ({
      all: links.length,
      venue: links.filter((link) => link.destination.type === 'venue').length,
      event: links.filter((link) => link.destination.type === 'event').length,
    }),
    [links],
  )

  const filteredLinks = useMemo(() => {
    const query = normalizeText(search)
    return links.filter(
      (link) =>
        (kind === 'all' || link.destination.type === kind) &&
        (!query ||
          normalizeText(`${getLinkName(link, affiliateName)} ${link.destination.venue?.name ?? ''}`).includes(query)),
    )
  }, [links, affiliateName, kind, search])

  const showAll = () => {
    setKind('all')
    setSearch('')
  }

  return { kind, setKind, search, setSearch, counts, filteredLinks, showAll }
}
