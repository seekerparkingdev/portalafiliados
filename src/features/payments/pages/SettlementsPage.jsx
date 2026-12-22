import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { Pagination } from '@/components/Pagination'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { getMissingPayoutFields } from '@/utils/payout-data'
import { BillingData } from '../components/BillingData'
import { InvoiceUpload } from '../components/InvoiceUpload'
import { NoSettlements } from '../components/NoSettlements'
import { PayoutAccountCard } from '../components/PayoutAccountCard'
import { ReceiptButton } from '../components/ReceiptButton'
import { SettlementCard } from '../components/SettlementCard'
import { SettlementsCards } from '../components/SettlementsCards'
import { SettlementsHistory } from '../components/SettlementsHistory'
import { useDownloadReceipt } from '../hooks/useDownloadReceipt'
import { useMarkPaymentsSeen } from '../hooks/useMarkPaymentsSeen'
import { usePayoutData } from '../hooks/usePayoutData'
import { useSelectedSettlement } from '../hooks/useSelectedSettlement'
import { useSettlement } from '../hooks/useSettlement'
import { useSettlements } from '../hooks/useSettlements'
import { formatPaymentAmount } from '../utils/settlement-format'

const DESKTOP_QUERY = '(min-width: 768px)'
const WAITING_INVOICE = new Set(['awaiting_invoice', 'rejected'])

/** Aviso al volver de completar los datos para cobrar (A14). */
const PAYOUT_DATA_SAVED_NOTICE = 'Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago.'

/**
 * Error con "Reintentar": sin datos (A9) o en lugar del historial.
 * @param {{ title: string, onRetry: () => void, isRetrying: boolean }} props
 */
function LoadError({ title, onRetry, isRetrying }) {
  return (
    <div className="flex flex-1 items-center justify-center py-6">
      <StatusCard showLogo={false} titleAs="h2" title={title} description="Revisá tu conexión y probá de nuevo.">
        <Button onClick={onRetry} isLoading={isRetrying}>
          Reintentar
        </Button>
      </StatusCard>
    </div>
  )
}

/**
 * Etapa 2 de la spec 007: sin ruta hasta que exista el módulo Finanzas (research D19).
 * Pagos y facturas (4.5): cuánto cobra el afiliado, la factura, la cuenta de cobro y el historial. Solo
 * con «Comisión y pagos» (FR-001); Lectura ve todo sin poder subir ni cambiar (FR-003). Qué se muestra:
 * tabla "Qué se muestra" del plan.
 */
export default function SettlementsPage() {
  const { id: affiliateId } = useOutletContext().affiliate
  // Al cambiar de afiliado, la página se vuelve a crear: nada del anterior queda a la vista.
  return <Settlements key={affiliateId} />
}

function Settlements() {
  const { affiliate, country, sees_billing_data: seesBillingData } = useOutletContext()
  const { id: affiliateId, currency } = affiliate
  const money = { country, currency }
  const location = useLocation()
  const navigate = useNavigate()
  // "Guardamos tus datos" se muestra una sola vez: se toma al entrar y se borra del historial, para que no
  // vuelva al recargar ni al volver atrás (plan A14).
  const [savedNotice] = useState(() => (location.state?.payoutDataSaved ? PAYOUT_DATA_SAVED_NOTICE : undefined))
  useEffect(() => {
    if (location.state?.payoutDataSaved) {
      navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: null })
    }
  }, [location.state, location.pathname, location.search, navigate])

  const [page, setPage] = useState(1)
  const settlements = useSettlements(affiliateId, page)
  const [selectedId, select] = useSelectedSettlement()
  const selected = useSettlement(affiliateId, selectedId)
  const payoutData = usePayoutData(affiliateId, seesBillingData)
  const markSeen = useMarkPaymentsSeen(affiliateId)
  const download = useDownloadReceipt(affiliateId)
  const [replacingId, setReplacingId] = useState(/** @type {string | null} */ (null))
  const { data } = settlements

  // Una liquidación que ya no existe sale de la dirección (contracts/routes.md).
  const isSelectedMissing = selected.error?.code === 'NOT_FOUND'
  useEffect(() => {
    if (isSelectedMissing) select(null)
  }, [isSelectedMissing, select])

  // El punto de "Pagos" se apaga al abrir la sección, una sola vez (FR-033).
  const hasUnseenPayment = Boolean(data?.hasUnseenPayment)
  const hasMarkedSeen = useRef(false)
  const { mutate: markPaymentsSeen } = markSeen
  useEffect(() => {
    if (!hasUnseenPayment || hasMarkedSeen.current) return
    hasMarkedSeen.current = true
    markPaymentsSeen()
  }, [hasUnseenPayment, markPaymentsSeen])

  // Al cambiar de página, cuando llega la nueva, el foco va al título de la lista.
  const tableTitleRef = useRef(/** @type {HTMLTableCaptionElement | null} */ (null))
  const cardsTitleRef = useRef(/** @type {HTMLHeadingElement | null} */ (null))
  const historyRef = useRef(/** @type {HTMLElement | null} */ (null))
  const focusAfterPageChange = useRef(false)
  const isPageShown = data?.page === page && !settlements.isShowingPrevious
  useEffect(() => {
    if (!focusAfterPageChange.current || !isPageShown) return
    focusAfterPageChange.current = false
    const title = window.matchMedia(DESKTOP_QUERY).matches ? tableTitleRef.current : cardsTitleRef.current
    title?.focus({ preventScroll: true })
  }, [isPageShown])

  /** @param {number} nextPage */
  const goToPage = (nextPage) => {
    focusAfterPageChange.current = true
    setPage(nextPage)
    historyRef.current?.scrollIntoView({ block: 'start' })
  }

  /** @param {string} settlementId */
  const showSettlement = (settlementId) => {
    select(settlementId === data?.featured?.id ? null : settlementId)
    window.scrollTo({ top: 0 })
  }

  const header = (
    <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Pagos</h1>
  )

  if (settlements.isError && !data && !settlements.isSectionDisabled) {
    return (
      <div className="flex flex-1 flex-col gap-5.5">
        {header}
        <LoadError
          title="No pudimos cargar tus pagos"
          onRetry={() => settlements.refetch()}
          isRetrying={settlements.isFetching}
        />
      </div>
    )
  }
  // Con la sección apagada se espera a que la configuración lleve a /panel.
  if (!data || settlements.isSectionDisabled) {
    return (
      <div className="flex flex-1 flex-col gap-5.5">
        {header}
        <Spinner className="flex-1" />
      </div>
    )
  }

  const { canManage, featured } = data
  const shown = (selectedId && selected.data) || featured
  const isPayoutPending = Boolean(payoutData.data && getMissingPayoutFields(payoutData.data).length)
  const canUpload = canManage && shown?.requiresInvoice
  const canReplace = canUpload && shown?.status === 'in_review' && shown.invoice?.canReplace
  const isReplacing = canReplace && replacingId === shown.id

  const payoutAccount = seesBillingData && (
    <PayoutAccountCard affiliateId={affiliateId} country={country} savedNotice={savedNotice} />
  )

  if (!featured) {
    return (
      <div className="flex flex-1 flex-col gap-5.5">
        {header}
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <NoSettlements />
          </div>
          <aside className="rounded-card border border-line bg-white p-5 md:p-6">{payoutAccount}</aside>
        </div>
      </div>
    )
  }

  const receiptAction = (
    <ReceiptButton
      label="Descargar comprobante"
      isDownloading={download.isPending && download.variables?.id === shown.id}
      onDownload={() => download.mutate(shown)}
    />
  )

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      {header}
      {download.isError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-button border border-danger-line bg-danger-bg px-4 py-2 text-sm text-danger">
          <span>No pudimos descargar el comprobante.</span>
          <Button variant="secondary" onClick={() => download.mutate(download.variables)}>
            Reintentar
          </Button>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <SettlementCard
            key={shown.id}
            settlement={shown}
            money={money}
            otherOpenCount={data.otherOpenCount}
            receiptAction={receiptAction}
            isUpdating={Boolean(selectedId) && selected.isFetching && !selected.data}
          >
            {canReplace && (
              <button
                type="button"
                aria-expanded={isReplacing}
                onClick={() => setReplacingId(isReplacing ? null : shown.id)}
                className="inline-flex min-h-11 cursor-pointer items-center self-start text-sm font-semibold text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
              >
                Reemplazar factura
              </button>
            )}
            {canUpload && (WAITING_INVOICE.has(shown.status) || isReplacing) && (
              <InvoiceUpload
                affiliateId={affiliateId}
                settlement={shown}
                money={money}
                isPayoutPending={isPayoutPending}
                onUploaded={() => setReplacingId(null)}
              />
            )}
          </SettlementCard>
        </div>

        <aside className="flex min-w-0 flex-col gap-5 rounded-card border border-line bg-white p-5 md:p-6">
          {shown.billingData && (
            <>
              <BillingData billingData={shown.billingData} money={money} />
              <hr className="border-line" />
            </>
          )}
          {payoutAccount}
        </aside>
      </div>

      <section
        ref={historyRef}
        aria-labelledby="history-title"
        className="flex scroll-mt-4 flex-col overflow-hidden rounded-card border border-line bg-white"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-4 md:px-5">
          <h2 id="history-title" className="text-lg font-bold">
            Historial
          </h2>
          <p className="text-sm text-ink-muted">
            Cobrado en {data.year}:{' '}
            <span className="font-bold text-ink">{formatPaymentAmount(data.collectedThisYear, money, 'history')}</span>
          </p>
        </div>

        {settlements.isError ? (
          <LoadError
            title="No pudimos cargar el historial"
            onRetry={() => settlements.refetch()}
            isRetrying={settlements.isFetching}
          />
        ) : (
          <div
            aria-busy={settlements.isShowingPrevious || undefined}
            className={settlements.isShowingPrevious ? 'opacity-60' : ''}
          >
            <SettlementsHistory
              items={data.items}
              money={money}
              shownId={shown.id}
              downloadingId={download.isPending ? download.variables?.id : undefined}
              onSelect={showSettlement}
              onDownload={(row) => download.mutate(row)}
              titleRef={tableTitleRef}
            />
            <SettlementsCards
              items={data.items}
              money={money}
              shownId={shown.id}
              downloadingId={download.isPending ? download.variables?.id : undefined}
              onSelect={showSettlement}
              onDownload={(row) => download.mutate(row)}
              titleRef={cardsTitleRef}
            />
          </div>
        )}
        <div className="px-4 pb-4 md:px-5 empty:hidden">
          <Pagination
            label="Páginas del historial"
            page={page}
            pageSize={data.pageSize}
            totalRows={data.totalRows}
            country={country}
            onPageChange={goToPage}
          />
        </div>
      </section>
    </div>
  )
}
