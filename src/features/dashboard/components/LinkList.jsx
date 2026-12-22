import { useId } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/Button'
import { CopyLabel } from '@/components/CopyLabel'

/** Filas a la vista cuando el resto está en Mis links (FR-022). */
const MAX_ROWS = 3

/**
 * @typedef {object} LinkListRow
 * @property {string} key Identifica el botón de copiar.
 * @property {string} name
 * @property {string} detail "6,210 clicks · 312 ventas" o "8 nov · 201 ventas".
 * @property {string} [value] Valor generado, ya formateado; solo si está permitido.
 * @property {string | null} linkUrl Sin link vigente (o evento terminado), la fila no tiene botón.
 */

/**
 * Lista de venues o de eventos con copia rápida del link (FR-019 a FR-022).
 * @param {{
 *   title: string,
 *   emptyText: string,
 *   rows: LinkListRow[],
 *   showsAllLinks: boolean,
 *   copiedKey: string | null,
 *   onCopy: (key: string, url: string) => void,
 *   isCopyDisabled?: boolean,
 *   notice?: import('react').ReactNode,
 *   footerLink?: { to: string, label: string },
 *   className?: string,
 * }} props `showsAllLinks`: Mis links está habilitada; se ven 3 filas y "Todos los links". `notice`
 * va al pie, para el aviso de copia fallida. `footerLink`: enlace al pie de la lista, como "Ver todos
 * los eventos" (spec 005 FR-004).
 */
export function LinkList({
  title,
  emptyText,
  rows,
  showsAllLinks,
  copiedKey,
  onCopy,
  isCopyDisabled = false,
  notice,
  footerLink,
  className = '',
}) {
  const titleId = useId()
  const visibleRows = showsAllLinks ? rows.slice(0, MAX_ROWS) : rows

  return (
    <section
      aria-labelledby={titleId}
      className={`flex min-w-0 flex-col gap-1 rounded-card border border-line bg-white p-4 md:p-6 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 pb-2">
        <h2 id={titleId} className="text-lg leading-tight font-bold">
          {title}
        </h2>
        {showsAllLinks && (
          <Link
            to="/mis-links"
            className="items-center max-md:inline-flex max-md:min-h-11 text-sm font-bold whitespace-nowrap text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            Todos los links
          </Link>
        )}
      </div>

      {visibleRows.length === 0 ? (
        <p className="border-t border-track pt-3 text-sm text-ink-muted">{emptyText}</p>
      ) : (
        <ul>
          {visibleRows.map(({ key, name, detail, value, linkUrl }) => (
            <li key={key} className="flex items-center gap-3 border-t border-track py-3">
              <div className="min-w-0 flex-1">
                <p className="text-15 leading-tight font-bold wrap-anywhere">{name}</p>
                <p className="text-xs text-ink-muted">{detail}</p>
              </div>
              {value && <span className="text-15 font-bold whitespace-nowrap">{value}</span>}
              {linkUrl && (
                <Button
                  variant="secondary"
                  className="shrink-0"
                  aria-label={`Copiar link de ${name}`}
                  isDisabled={isCopyDisabled}
                  onClick={() => onCopy(key, linkUrl)}
                >
                  <CopyLabel
                    label={
                      <>
                        <span className="md:hidden">Copiar</span>
                        <span className="max-md:hidden">Copiar link</span>
                      </>
                    }
                    isCopied={copiedKey === key}
                  />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {notice}
      {footerLink && (
        <div className="border-t border-track pt-3">
          <Link
            to={footerLink.to}
            className="text-sm font-bold text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action max-md:inline-flex max-md:min-h-11 max-md:items-center"
          >
            {footerLink.label}
          </Link>
        </div>
      )}
    </section>
  )
}
