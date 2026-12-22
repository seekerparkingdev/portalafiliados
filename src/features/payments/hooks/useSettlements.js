import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getSettlements } from '../api/settlements.api'
import { useSectionDisabled } from './useSectionDisabled'

/**
 * La liquidación de la tarjeta y una página del historial (D3). Mientras llega otra página se conserva
 * la anterior; si falla, la tarjeta sigue con los últimos datos y el error reemplaza solo la tabla.
 * @param {number} affiliateId
 * @param {number} page
 */
export function useSettlements(affiliateId, page) {
  const result = useQuery({
    queryKey: ['settlements', affiliateId, page],
    queryFn: () => getSettlements(affiliateId, page),
    placeholderData: keepPreviousData,
  })

  const [last, setLast] = useState(
    /** @type {{ affiliateId: number, data: import('../schemas/settlements.schema').SettlementsPage } | undefined} */ (undefined),
  )
  if (result.data && !result.isPlaceholderData && result.data !== last?.data) {
    setLast({ affiliateId, data: result.data })
  }
  // Nunca los datos de otro afiliado.
  const lastData = last?.affiliateId === affiliateId ? last.data : undefined

  return {
    ...result,
    data: result.data ?? lastData,
    isSectionDisabled: useSectionDisabled(affiliateId, result.error),
    // Otra página a la vista mientras llega la nueva o tras un error.
    isShowingPrevious: result.isPlaceholderData || (!result.data && Boolean(lastData)),
  }
}
