import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/Button'

const OPTIONS = [
  { file: 'qr-png', label: 'Descargar PNG' },
  { file: 'qr-svg', label: 'Descargar SVG' },
]

/**
 * "QR" con sus dos formatos (FR-015, A5). Se cierra con Escape, con un clic afuera o al elegir, y el
 * foco vuelve a "QR".
 * @param {{
 *   linkName: string,
 *   isLoading: boolean,
 *   isDisabled?: boolean,
 *   onDownload: (file: 'qr-png' | 'qr-svg') => void,
 * }} props
 */
export function QrMenu({ linkName, isLoading, isDisabled = false, onDownload }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(/** @type {HTMLDivElement | null} */ (null))
  const buttonRef = useRef(/** @type {HTMLButtonElement | null} */ (null))
  const menuId = useId()

  useEffect(() => {
    if (!isOpen) return undefined
    /** @param {PointerEvent} event */
    const closeOutside = (event) => {
      if (!containerRef.current?.contains(/** @type {Node} */ (event.target))) setIsOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [isOpen])

  const close = () => {
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) close()
      }}
    >
      <Button
        ref={buttonRef}
        variant="secondary"
        className="w-full px-2"
        aria-label={`Descargar QR de ${linkName}`}
        aria-expanded={isOpen}
        aria-controls={menuId}
        isDisabled={isDisabled}
        isLoading={isLoading}
        loadingLabel="QR…"
        onClick={() => setIsOpen((open) => !open)}
      >
        QR
      </Button>
      {isOpen && (
        <ul
          id={menuId}
          className="absolute top-full left-1/2 z-10 mt-1 flex w-max -translate-x-1/2 flex-col rounded-button border border-line bg-white py-1 shadow-lg"
        >
          {OPTIONS.map(({ file, label }) => (
            <li key={file}>
              <button
                type="button"
                className="flex min-h-11 w-full items-center px-4 text-left text-sm font-semibold text-secondary hover:bg-dropzone focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action"
                onClick={() => {
                  close()
                  onDownload(file)
                }}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
