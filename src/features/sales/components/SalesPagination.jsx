import { Button } from '@/components/Button'
import { formatCount } from '@/utils/results-format'

/**
 * "Mostrando 1–50 de 3,425" con "Anterior" y "Siguiente" (A4, FR-017). No se muestra con una sola página.
 * @param {{
 *   page: number,
 *   pageSize: number,
 *   totalRows: number,
 *   country: 'mx' | 'ar',
 *   onPageChange: (page: number) => void,
 * }} props
 */
export function SalesPagination({ page, pageSize, totalRows, country, onPageChange }) {
  const lastPage = Math.ceil(totalRows / pageSize)
  if (lastPage <= 1) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalRows)

  return (
    <nav aria-label="Páginas de reservas" className="flex flex-wrap items-center justify-between gap-3">
      <p aria-live="polite" className="text-13 text-ink-muted">
        Mostrando {formatCount(from, country)}–{formatCount(to, country)} de {formatCount(totalRows, country)}
      </p>
      <div className="flex gap-3">
        <Button variant="secondary" isDisabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Anterior
        </Button>
        <Button variant="secondary" isDisabled={page >= lastPage} onClick={() => onPageChange(page + 1)}>
          Siguiente
        </Button>
      </div>
    </nav>
  )
}
