import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { toApiError } from '@/lib/api-error'
import { PinForm } from '../components/PinForm'
import { ResultsView } from '../components/ResultsView'
import { SharedViewLayout } from '../components/SharedViewLayout'
import { UnavailableNotice } from '../components/UnavailableNotice'
import { useSharedAccess } from '../hooks/useSharedAccess'
import { useSharedResults } from '../hooks/useSharedResults'
import { useRequirePin, useSharedView } from '../hooks/useSharedView'
import { useVerifyPin } from '../hooks/useVerifyPin'

/** Lleva el foco al título cuando una vista reemplaza a otra, pero no al abrir la página. */
function useHeadingFocus() {
  const lastHeading = useRef(null)

  return useCallback((heading) => {
    if (!heading || heading === lastHeading.current) return
    if (lastHeading.current) heading.focus()
    lastHeading.current = heading
  }, [])
}

/**
 * Decide qué se muestra. El orden de las condiciones es el de la tabla "Qué vista se muestra" de
 * specs/002-shared-results-view/plan.md.
 * @param {{ token: string }} props
 */
function SharedView({ token }) {
  const [isUnavailable, setIsUnavailable] = useState(false)
  const sharedView = useSharedView(token, { isEnabled: !isUnavailable })
  const { access, saveAccess, clearAccess } = useSharedAccess(token)
  const requirePin = useRequirePin(token)
  const verifyPin = useVerifyPin()
  const headingRef = useHeadingFocus()
  const requiresPin = isUnavailable ? undefined : sharedView.data?.requiresPin
  const results = useSharedResults({ token, requiresPin, accessToken: access?.accessToken })

  // Es definitivo: se deja de consultar y se descartan las cifras y el permiso.
  const isUnavailableNow = [sharedView, results, verifyPin].some(
    ({ error }) => error?.code === 'SHARED_VIEW_UNAVAILABLE',
  )
  if (isUnavailableNow && !isUnavailable) setIsUnavailable(true)
  useEffect(() => {
    if (isUnavailable) clearAccess()
  }, [isUnavailable, clearAccess])

  // El PIN se regeneró, el permiso venció o el link público pasó a pedir PIN.
  const isAccessRejected = results.error?.code === 'PIN_REQUIRED'
  useEffect(() => {
    if (!isAccessRejected) return
    clearAccess()
    requirePin()
  }, [isAccessRejected, clearAccess, requirePin])

  if (isUnavailable) return <UnavailableNotice headingRef={headingRef} />

  const needsPin = isAccessRejected || (requiresPin && !access)

  // Con datos previos, una actualización fallida no los tapa. No se usa isError porque al reintentar
  // vuelve a falso, y la tarjeta desaparecería con el foco.
  const failedQuery = !needsPin && [sharedView, results].find(
    ({ data, errorUpdateCount }) => !data && errorUpdateCount > 0,
  )
  if (failedQuery) {
    return (
      <div role="alert" className="m-auto flex w-full justify-center">
        <StatusCard
          showLogo={false}
          headingRef={headingRef}
          title="No pudimos conectarnos"
          description="Probá de nuevo."
        >
          <Button onClick={() => failedQuery.refetch()} isLoading={failedQuery.isFetching}>
            Reintentar
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (needsPin) {
    return (
      <PinForm
        headingRef={headingRef}
        affiliateName={sharedView.data.affiliateName}
        onSubmit={async ({ pin }) => saveAccess(await verifyPin.mutateAsync({ token, pin }))}
        errorCode={verifyPin.error ? toApiError(verifyPin.error).code : undefined}
        onDismissError={verifyPin.reset}
      />
    )
  }

  if (results.data) return <ResultsView results={results.data} headingRef={headingRef} />

  return <Spinner className="flex-1" />
}

export default function SharedViewPage() {
  const { token } = useParams()

  return (
    <SharedViewLayout>
      {/* Con otro link, la página empieza de cero. */}
      <SharedView key={token} token={token} />
    </SharedViewLayout>
  )
}
