import { Button } from '@/components/Button'
import { formatMoney, formatPercent } from '@/utils/results-format'
import { CopyLabel } from './CopyLabel'

/**
 * @param {NonNullable<import('../schemas/dashboard.schema').MainLink['discount']>} discount
 * @param {{ country: 'mx' | 'ar', currency: string }} options
 */
function formatDiscount({ type, value }, { country, currency }) {
  const amount = type === 'percentage' ? formatPercent(value / 100, country) : formatMoney(value, { country, currency })
  return `${amount} de descuento`
}

/**
 * Link principal del afiliado con copiar y compartir (FR-005 a FR-007).
 * @param {{
 *   link: import('../schemas/dashboard.schema').MainLink,
 *   country: 'mx' | 'ar',
 *   currency: string,
 *   isCopyCopied: boolean,
 *   isShareCopied: boolean,
 *   onCopy: () => void,
 *   onShare: () => void,
 *   isDisabled?: boolean,
 * }} props `isDisabled`: cuenta en pausa; además no se muestra el descuento (FR-026).
 */
export function MainLinkCard({
  link,
  country,
  currency,
  isCopyCopied,
  isShareCopied,
  onCopy,
  onShare,
  isDisabled = false,
}) {
  const { url, code } = link
  const discount = isDisabled ? undefined : link.discount

  return (
    <section
      aria-labelledby="main-link-title"
      className="flex flex-col gap-2.5 rounded-card border border-line bg-white p-3.5 md:p-4"
    >
      <h2 id="main-link-title" className="text-xs font-semibold text-ink-muted">
        Tu link principal · todos tus venues
      </h2>
      {/* Si el link no entra junto a los botones, bajan los botones: el link no se corta. */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2.5">
        <p className="min-w-0 grow text-xl leading-tight font-bold wrap-anywhere select-all md:text-22">
          {url.replace(/^https?:\/\//, '')}
        </p>
        <div className="flex gap-2 max-md:w-full">
          <Button className="flex-1 md:flex-none" onClick={onCopy} isDisabled={isDisabled}>
            <CopyLabel label="Copiar" isCopied={isCopyCopied} />
          </Button>
          <Button variant="secondary" className="flex-1 md:flex-none" onClick={onShare} isDisabled={isDisabled}>
            <CopyLabel label="Compartir" isCopied={isShareCopied} />
          </Button>
        </div>
      </div>
      <p className="text-xs text-ink-note">
        {discount && (
          <>
            Tus clientes reciben <strong>{formatDiscount(discount, { country, currency })}</strong> ·{' '}
          </>
        )}
        Código <strong>{code}</strong>
      </p>
    </section>
  )
}
