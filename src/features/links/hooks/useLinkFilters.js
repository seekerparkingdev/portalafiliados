import { useMemo, useState } from 'react'

/** @typedef {'all' | 'venue' | 'event'} LinkKindFilter */

/**
 * Texto para comparar sin mayúsculas ni acentos: "Autódromo" y "AUTODROMO" coinciden (D5).
 * @param {string} text
 */
const normalize = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

/**
 * Tipo elegido, búsqueda y la lista que queda (FR-009, FR-010). Se filtra en el navegador, sobre la
 * lista ya cargada (D4). Al cambiar de afiliado la página se vuelve a montar y empieza de cero.
 * @param {import('../schemas/links.schema').AffiliateLink[]} links
 */
export function useLinkFilters(links) {
  const [kind, setKind] = useState(/** @type {LinkKindFilter} */ ('all'))
  const [search, setSearch] = useState('')

  // El link principal cuenta y aparece solo en "Todos".
  const counts = useMemo(
    () => ({
      all: links.length,
      venue: links.filter((link) => link.kind === 'venue').length,
      event: links.filter((link) => link.kind === 'event').length,
    }),
    [links],
  )

  const filteredLinks = useMemo(() => {
    const query = normalize(search)
    return links.filter(
      (link) =>
        (kind === 'all' || link.kind === kind) &&
        (!query || normalize(`${link.name} ${link.venueName ?? ''}`).includes(query)),
    )
  }, [links, kind, search])

  const showAll = () => {
    setKind('all')
    setSearch('')
  }

  return { kind, setKind, search, setSearch, counts, filteredLinks, showAll }
}
