import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useCopyLink } from '@/hooks/useCopyLink'
import { Alert } from '@/components/Alert'
import { PausedNotice } from '@/components/PausedNotice'
import { useNow } from '@/hooks/useNow'
import { formatUpdatedAt } from '@/utils/results-format'
import { LinkCard } from '../components/LinkCard'
import { LinkFilters } from '../components/LinkFilters'
import { NoLinks } from '../components/NoLinks'
import { QrMenu } from '../components/QrMenu'
import { ShareMessagePanel } from '../components/ShareMessagePanel'
import { useAffiliateLinks } from '../hooks/useAffiliateLinks'
import { isLinkUnavailable, useDownloadLinkFile } from '../hooks/useDownloadLinkFile'
import { useLinkFilters } from '../hooks/useLinkFilters'

/** @param {import('../schemas/links.schema').AffiliateLink} link */
const isCurrent = ({ status }) => status === 'active' || status === 'expiring'

/**
 * Motivo para no compartir el link elegido en el mensaje listo (FR-020, A8).
 * @param {import('../schemas/links.schema').AffiliateLink} link
 */
function getUnshareableReason({ status }) {
  if (status === 'expired') return 'Este link venció y ya no se puede compartir.'
  if (status === 'paused') return 'Este link está pausado y no se puede compartir.'
  return undefined
}

/** @param {string} url */
const withoutProtocol = (url) => url.replace(/^https?:\/\//, '')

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
  const { affiliate, country } = useOutletContext()
  const { id: affiliateId, currency, paused: isPaused } = affiliate
  const links = useAffiliateLinks(affiliateId)
  const isSectionDisabled = links.error?.code === 'SECTION_DISABLED'
  const now = useNow()
  const allLinks = links.data?.links ?? []
  const { copiedKey, failure, copy, share } = useCopyLink()
  const filters = useLinkFilters(allLinks)
  const qrDownload = useDownloadLinkFile(affiliateId)
  /** @param {string} linkId */
  const isQrFor = (linkId) => qrDownload.variables?.link.id === linkId

  // Mensaje listo: empieza en el primer link vigente, o en el primero si no hay vigentes (FR-017).
  const [chosenLinkId, setChosenLinkId] = useState(/** @type {string | null} */ (null))
  const messageLink =
    allLinks.find(({ id }) => id === chosenLinkId) ?? allLinks.find(isCurrent) ?? allLinks[0]
  const storyDownload = useDownloadLinkFile(affiliateId)
  const isStoryForMessageLink = storyDownload.variables?.link.id === messageLink?.id

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Mis links</h1>
        <p className="text-15 text-ink-muted">
          Copiá y compartí el link exacto de cada venue o evento. Cada venta queda registrada a tu nombre.
        </p>
      </div>
      {isPaused && <PausedNotice description="Tus links no generan comisiones nuevas." />}

      {links.isError && !links.data && !isSectionDisabled && (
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
      {/* Con la sección apagada se espera a que la configuración lleve a /panel. */}
      {((!links.isError && !links.data) || isSectionDisabled) && <Spinner className="flex-1" />}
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
              Cifras desde que se creó cada link · {formatUpdatedAt(links.data.updatedAt, now)}
            </p>
          </div>
          {filters.filteredLinks.length === 0 && <NoLinks search={filters.search} onShowAll={filters.showAll} />}
          {/* Orden del sistema de Seeker (FR-008); las tarjetas de una fila tienen el mismo alto. */}
          <ul className="grid gap-4 empty:hidden md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {filters.filteredLinks.map((link) => (
              <li key={link.id} className="min-w-0">
                <LinkCard
                  link={link}
                  country={country}
                  currency={currency}
                  isPaused={isPaused}
                  isCopyCopied={copiedKey === `${link.id}-copy`}
                  isMoreCopied={copiedKey === `${link.id}-more`}
                  copyFailureUrl={failure?.key.startsWith(`${link.id}-`) ? failure.url : undefined}
                  onCopy={() => copy(`${link.id}-copy`, link.url)}
                  onWhatsApp={() => openWhatsApp(link.shareMessage)}
                  onMore={() => share(`${link.id}-more`, link.url)}
                  qrButton={
                    <QrMenu
                      linkName={link.name}
                      isLoading={qrDownload.isPending && isQrFor(link.id)}
                      isDisabled={isPaused || !isCurrent(link)}
                      onDownload={(file) => qrDownload.mutate({ link, file })}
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
            ))}
          </ul>
        </>
      )}
      {messageLink && (
        <ShareMessagePanel
          options={allLinks.map(({ id, name, url }) => ({ value: id, label: `${name} · ${withoutProtocol(url)}` }))}
          selectedId={messageLink.id}
          onSelect={setChosenLinkId}
          message={messageLink.shareMessage}
          isMessageCopied={copiedKey === 'message-copy'}
          onCopyMessage={() => copy('message-copy', messageLink.shareMessage)}
          isStoryLoading={storyDownload.isPending && isStoryForMessageLink}
          onDownloadStory={() => storyDownload.mutate({ link: messageLink, file: 'story' })}
          disabledReason={getUnshareableReason(messageLink)}
          isDisabled={isPaused}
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
