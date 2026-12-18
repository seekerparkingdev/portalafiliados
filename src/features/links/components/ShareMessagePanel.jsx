import { useId } from 'react'
import { Button } from '@/components/Button'
import { CopyLabel } from '@/components/CopyLabel'
import { SelectField } from '@/components/SelectField'

/**
 * "Mensaje listo para compartir" con su historia (FR-017 a FR-020).
 * @param {{
 *   options: { value: string, label: string }[],
 *   selectedId: string,
 *   onSelect: (linkId: string) => void,
 *   message: string,
 *   isMessageCopied: boolean,
 *   onCopyMessage: () => void,
 *   isStoryLoading: boolean,
 *   onDownloadStory: () => void,
 *   disabledReason?: string,
 *   isDisabled?: boolean,
 *   notice?: import('react').ReactNode,
 * }} props `disabledReason`: el link elegido está vencido o pausado; se explica y se desactivan los
 * botones (FR-020). `isDisabled`: el afiliado está en pausa (FR-022). `notice`: avisos de copia o de
 * descarga.
 */
export function ShareMessagePanel({
  options,
  selectedId,
  onSelect,
  message,
  isMessageCopied,
  onCopyMessage,
  isStoryLoading,
  onDownloadStory,
  disabledReason,
  isDisabled = false,
  notice,
}) {
  const titleId = useId()
  const reasonId = useId()
  const isBlocked = isDisabled || Boolean(disabledReason)

  return (
    <section
      aria-labelledby={titleId}
      className="grid gap-4 rounded-card border border-line bg-white p-4 md:p-5.5 lg:grid-cols-2 lg:gap-5"
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div>
          <h2 id={titleId} className="text-lg leading-tight font-bold">
            Mensaje listo para compartir
          </h2>
          <p className="text-sm text-ink-muted">Elegí un link y te armamos el texto con tu descuento.</p>
        </div>
        <SelectField
          label="Link"
          options={options}
          placeholder={null}
          value={selectedId}
          onChange={(event) => onSelect(event.target.value)}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <p className="rounded-button border border-dropzone-line bg-brand-soft p-4 text-15 wrap-anywhere">{message}</p>
        {disabledReason && (
          <p id={reasonId} className="text-sm font-semibold text-warning">
            {disabledReason}
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button
            isDisabled={isBlocked}
            aria-describedby={disabledReason ? reasonId : undefined}
            onClick={onCopyMessage}
          >
            <CopyLabel label="Copiar mensaje" isCopied={isMessageCopied} />
          </Button>
          <Button
            variant="secondary"
            isDisabled={isBlocked}
            isLoading={isStoryLoading}
            aria-describedby={disabledReason ? reasonId : undefined}
            onClick={onDownloadStory}
          >
            Descargar historia (1080×1920)
          </Button>
        </div>
        {notice}
      </div>
    </section>
  )
}
