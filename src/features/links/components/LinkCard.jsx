import { useId } from 'react'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { CopyLabel } from '@/components/CopyLabel'
import { getLinkDetail } from '@/utils/link-destination'
import { formatCount, formatDiscount } from '@/utils/results-format'
import { LinkStatusLabel } from './LinkStatusLabel'

const KIND_LABELS = { affiliate: 'Página del afiliado', venue: 'Venue', event: 'Evento' }

/** @param {{ children: import('react').ReactNode, tone?: 'neutral' | 'warning' }} props */
function Chip({ children, tone = 'neutral' }) {
  const toneClasses = tone === 'warning' ? 'bg-warning-bg text-warning' : 'bg-line text-ink-label'
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${toneClasses}`}>{children}</span>
}

/**
 * Tarjeta de un link con copiar y compartir (FR-005 a FR-007, FR-012 a FR-014, FR-023, FR-029).
 * @param {{
 *   link: import('../schemas/links.schema').AffiliateLink,
 *   name: string,
 *   country: 'mx' | 'ar',
 *   currency: string,
 *   isCopyCopied: boolean,
 *   isMoreCopied: boolean,
 *   copyFailureUrl?: string,
 *   onCopy: () => void,
 *   onWhatsApp: () => void,
 *   onMore: () => void,
 *   qrButton: import('react').ReactNode,
 *   notice?: import('react').ReactNode,
 * }} props `name`: el del venue o evento; en los links a la página del afiliado, el del afiliado. `copyFailureUrl`: no se
 * pudo copiar y se muestra el link para copiarlo a mano. `qrButton`: el botón "QR" con sus opciones.
 * `notice`: avisos de descarga.
 */
export function LinkCard({
  link,
  name,
  country,
  currency,
  isCopyCopied,
  isMoreCopied,
  copyFailureUrl,
  onCopy,
  onWhatsApp,
  onMore,
  qrButton,
  notice,
}) {
  const titleId = useId()
  const { destination, url, discount, metrics } = link
  // Vencido, pausado, de un evento cancelado o con el afiliado en pausa: no se comparte, pero las cifras se
  // siguen viendo (FR-022, FR-023).
  const isShareDisabled = !link.can_download

  let discountLabel = 'Sin descuento'
  if (isShareDisabled) discountLabel = 'Ya no aplica descuento'
  else if (discount) discountLabel = `${formatDiscount(discount, { country, currency })} off cliente`

  const figures = [
    ['Clicks', metrics.clicks],
    ['Registros', metrics.registrations],
    ['Ventas', metrics.sales],
  ]

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full min-w-0 flex-col gap-3 rounded-card border border-line bg-white p-4 md:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Chip>{link.is_main ? 'Tu link principal' : KIND_LABELS[destination.type]}</Chip>
        <LinkStatusLabel status={link.status} expiresAt={link.expires_at} country={country} />
      </div>
      <div>
        <h2 id={titleId} className="text-lg leading-tight font-bold wrap-anywhere">
          {name}
        </h2>
        <p className="text-13 text-ink-muted wrap-anywhere">{getLinkDetail(link, country)}</p>
      </div>

      {/* Un link largo se corta solo a la vista: al seleccionarlo se copia completo (D15). */}
      <div className="flex items-center gap-2 rounded-button border border-dropzone-line bg-brand-soft p-2 pl-3">
        <p className="min-w-0 grow truncate text-base leading-tight font-bold select-all">
          {url.replace(/^https?:\/\//, '')}
        </p>
        <Button
          className="shrink-0"
          aria-label={`Copiar link de ${name}`}
          isDisabled={isShareDisabled}
          onClick={onCopy}
        >
          <CopyLabel label="Copiar" isCopied={isCopyCopied} />
        </Button>
      </div>
      {copyFailureUrl && (
        <Alert>
          No pudimos copiar el link. Seleccionalo y copialo a mano.{' '}
          <span className="font-semibold select-all">{copyFailureUrl}</span>
        </Alert>
      )}

      <div className="flex flex-wrap gap-1.5">
        <Chip>{discountLabel}</Chip>
        <Chip tone="warning">{link.generates_commission ? 'Genera comisión' : 'Solo seguimiento'}</Chip>
      </div>

      <dl className="grid grid-cols-3 gap-2 border-t border-track pt-3">
        {figures.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-ink-muted">{label}</dt>
            <dd className="text-lg leading-tight font-bold">{formatCount(value, country)}</dd>
          </div>
        ))}
      </dl>

      {/* Abajo, aunque la tarjeta crezca: las de una fila quedan alineadas. */}
      <div className="mt-auto grid grid-cols-3 gap-2">
        <Button variant="secondary" className="px-2" aria-label={`Compartir por WhatsApp el link de ${name}`} isDisabled={isShareDisabled} onClick={onWhatsApp}>
          WhatsApp
        </Button>
        {qrButton}
        <Button variant="secondary" className="px-2" aria-label={`Más opciones para compartir el link de ${name}`} isDisabled={isShareDisabled} onClick={onMore}>
          <CopyLabel label="Más" isCopied={isMoreCopied} />
        </Button>
      </div>
      {notice}
    </article>
  )
}
