/**
 * "Descargar" o "Descargar comprobante", con "Descargando…" mientras llega el archivo (A21, FR-020).
 * @param {{
 *   label: string,
 *   accessibleLabel?: string,
 *   isDownloading: boolean,
 *   onDownload: () => void,
 * }} props
 */
export function ReceiptButton({ label, accessibleLabel, isDownloading, onDownload }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!isDownloading) onDownload()
      }}
      aria-disabled={isDownloading || undefined}
      aria-label={isDownloading ? undefined : accessibleLabel}
      className={`inline-flex min-h-11 cursor-pointer items-center font-semibold text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${isDownloading ? 'cursor-progress opacity-70' : ''}`}
    >
      {isDownloading ? 'Descargando…' : label}
    </button>
  )
}
