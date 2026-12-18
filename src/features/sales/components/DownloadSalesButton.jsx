import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'

/**
 * "Descargar CSV" (FR-020). Mientras se prepara dice "Preparando…" (A8).
 * @param {{ isDisabled: boolean, isPreparing: boolean, onDownload: () => void }} props
 */
export function DownloadSalesButton({ isDisabled, isPreparing, onDownload }) {
  return (
    <Button
      variant="secondary"
      isDisabled={isDisabled}
      isLoading={isPreparing}
      loadingLabel="Preparando…"
      onClick={onDownload}
      className="shrink-0 max-md:w-full"
    >
      Descargar CSV
    </Button>
  )
}

/**
 * Falló la descarga: el aviso no toca la lista (A8).
 * @param {{ onRetry: () => void }} props
 */
export function DownloadSalesError({ onRetry }) {
  return (
    <Alert>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <span>No pudimos descargar el CSV.</span>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-11 font-semibold underline focus-visible:outline-2 focus-visible:outline-action"
        >
          Reintentar
        </button>
      </div>
    </Alert>
  )
}
