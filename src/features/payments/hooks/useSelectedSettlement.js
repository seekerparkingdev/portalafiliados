import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

const PARAM = 'liquidacion'

/**
 * Liquidación elegida en la dirección (`/pagos?liquidacion=<id>`). Cambiarla no suma pasos al historial
 * del navegador (D1, contracts/routes.md).
 * @returns {[string | null, (settlementId: string | null) => void]}
 */
export function useSelectedSettlement() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedId = searchParams.get(PARAM) || null

  const select = useCallback(
    (settlementId) =>
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (settlementId) next.set(PARAM, settlementId)
          else next.delete(PARAM)
          return next
        },
        { replace: true },
      ),
    [setSearchParams],
  )

  return [selectedId, select]
}
