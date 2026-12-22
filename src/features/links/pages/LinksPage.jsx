import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useCopyLink } from '@/hooks/useCopyLink'
import { Alert } from '@/components/Alert'
import { PausedNotice } from '@/components/PausedNotice'
import { useNow } from '@/hooks/useNow'
import { getLinkDetail, getLinkName } from '@/utils/link-destination'
import { formatUpdatedAt } from '@/utils/results-format'
import { LinkCard } from '../components/LinkCard'
import { LinkFilters } from '../components/LinkFilters'
import { NoLinks } from '../components/NoLinks'
import { QrMenu } from '../components/QrMenu'
import { ShareMessagePanel } from '../components/ShareMessagePanel'
import { useAffiliateLinks } from '../hooks/useAffiliateLinks'
import { isLinkUnavailable, useDownloadLinkFile } from '../hooks/useDownloadLinkFile'
import { useLinkFilters } from '../hooks/useLinkFilters'

/** Motivo para no compartir el link elegido en el mensaje listo (FR-020, A8, A12). */
const UNSHAREABLE_REASONS = {
  expired: 'Este link venció y ya no se puede compartir.',
  paused: 'Este link está pausado y no se puede compartir.',
  cancelled: 'El evento de este link se canceló y ya no se puede compartir.',
}

/**
 * Abre WhatsApp con el mensaje listo para elegir a quién mandarlo (FR-013, D8): en el celular la app y
 * en la computadora WhatsApp Web.
 * @param {string} message
 */
function openWhatsApp(message) {
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
}

/**
 * Mis links (4.3 y 4.3b). La configuración del afiliado llega por el contexto de la ruta; todos los
 * roles ven lo mismo (FR-002). Qué se muestra: tabla "Qué se muestra" del plan.
 */
export default function LinksPage() {
  const { affiliate, country, user } = useOutletContext()
  const { id: affiliateId, currency, paused: isPaused } = affiliate
  const links = useAffiliateLinks(affiliateId)
  const now = useNow()
  const allLinks = links.data ?? []
  const { copiedKey, failure, copy, share } = useCopyLink()
  const filters = useLinkFilters(allLinks, affiliate.name)
  const qrDownload = useDownloadLinkFile(affiliateId, user.id)
  /** @param {number} linkId */
  const isQrFor = (linkId) => qrDownload.variables?.linkId === linkId

  // Mensaje listo: empieza en el primer link vigente, o en el primero si no hay vigentes (FR-017).
  const [chosenLinkId, setChosenLinkId] = useState(/** @type {number | null} */ (null))
  const messageLink =
    allLinks.find(({ id }) => id === chosenLinkId) ?? allLinks.find((link) => link.can_download) ?? allLinks[0]
  const storyDownload = useDownloadLinkFile(affiliateId, user.id)
  const isStoryForMessageLink = storyDownload.variables?.linkId === messageLink?.id

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Mis links</h1>
        <p className="text-15 text-ink-muted">
          Copiá y compartí el link exacto de cada venue o evento. Cada venta queda registrada a tu nombre.
        </p>
      </div>
      {isPaused && <PausedNotice description="Tus links no generan comisiones nuevas." />}

      {links.isError && !links.data && !links.isAccessLost && (
        <div className="flex flex-1 items-center justify-center">
          <StatusCard
            showLogo={false}
            titleAs="h2"
            title="No pudimos cargar tus links"
            description="Revisá tu conexión y probá de nuevo."
          >
            <Button onClick={() => links.refetch()} isLoading={links.isFetching}>
              Reintentar
            </Button>
          </StatusCard>
        </div>
      )}
      {/* Sin acceso o con la sección apagada se espera a la configuración. */}
      {((!links.isError && !links.data) || links.isAccessLost) && <Spinner className="flex-1" />}
      {links.data && allLinks.length === 0 && <NoLinks />}

      {allLinks.length > 0 && (
        <>
          <div className="flex flex-col gap-3">
            <LinkFilters
              kind={filters.kind}
              onKindChange={filters.setKind}
              search={filters.search}
              onSearchChange={filters.setSearch}
              counts={filters.counts}
            />
            <p className="text-13 leading-tight text-ink-muted">
              Cifras desde que se creó cada link · {formatUpdatedAt(links.dataUpdatedAt, now)}
            </p>
          </div>
          {filters.filteredLinks.length === 0 && <NoLinks search={filters.search} onShowAll={filters.showAll} />}
          {/* Orden del sistema de Seeker (FR-008); las tarjetas de una fila tienen el mismo alto. */}
          <ul className="grid gap-4 empty:hidden md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {filters.filteredLinks.map((link) => {
              const name = getLinkName(link, affiliate.name)
              return (
                <li key={link.id} className="min-w-0">
                  <LinkCard
                    link={link}
                    name={name}
                    country={country}
                    currency={currency}
                    isCopyCopied={copiedKey === `${link.id}-copy`}
                    isMoreCopied={copiedKey === `${link.id}-more`}
                    copyFailureUrl={failure?.key.startsWith(`${link.id}-`) ? failure.url : undefined}
                    onCopy={() => copy(`${link.id}-copy`, link.url)}
                    onWhatsApp={() => openWhatsApp(link.share_message)}
                    onMore={() => share(`${link.id}-more`, link.url)}
                    qrButton={
                      <QrMenu
                        linkName={name}
                        isLoading={qrDownload.isPending && isQrFor(link.id)}
                        isDisabled={!link.can_download}
                        onDownload={(file) => qrDownload.mutate({ linkId: link.id, linkName: name, file })}
                      />
                    }
                    notice={
                      qrDownload.isError &&
                      isQrFor(link.id) && (
                        <Alert>
                          {isLinkUnavailable(qrDownload.error)
                            ? 'Este link ya no está disponible para compartir.'
                            : 'No pudimos descargar el QR. Probá de nuevo.'}
                        </Alert>
                      )
                    }
                  />
                </li>
              )
            })}
          </ul>
        </>
      )}
      {messageLink && (
        <ShareMessagePanel
          options={allLinks.map((link) => ({
            value: String(link.id),
            label: `${getLinkName(link, affiliate.name)} · ${getLinkDetail(link, country)}`,
          }))}
          selectedId={String(messageLink.id)}
          onSelect={(id) => setChosenLinkId(Number(id))}
          message={messageLink.share_message}
          isMessageCopied={copiedKey === 'message-copy'}
          onCopyMessage={() => copy('message-copy', messageLink.share_message)}
          isStoryLoading={storyDownload.isPending && isStoryForMessageLink}
          onDownloadStory={() =>
            storyDownload.mutate({
              linkId: messageLink.id,
              linkName: getLinkName(messageLink, affiliate.name),
              file: 'story',
            })
          }
          disabledReason={UNSHAREABLE_REASONS[messageLink.status]}
          isDisabled={!messageLink.can_download}
          notice={
            <>
              {failure?.key === 'message-copy' && (
                <Alert>No pudimos copiar el mensaje. Seleccionalo y copialo a mano.</Alert>
              )}
              {storyDownload.isError && isStoryForMessageLink && (
                <Alert>
                  {isLinkUnavailable(storyDownload.error)
                    ? 'Este link ya no está disponible para compartir.'
                    : 'No pudimos generar la historia. Probá de nuevo.'}
                </Alert>
              )}
            </>
          }
        />
      )}
      {/* Única zona que anuncia la copia a lectores de pantalla (FR-012). */}
      <p role="status" className="sr-only">
        {copiedKey && '¡Copiado!'}
      </p>
    </div>
  )
}
