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
import { useSharedView } from '../hooks/useSharedView'
import { useVerifyPin } from '../hooks/useVerifyPin'
import { NOT_AVAILABLE_CODE } from '../schemas/shared-view.schema'

/** Lleva el foco al título cuando una vista reemplaza a otra, pero no al abrir la página. */
function useHeadingFocus() {
  const lastHeading = useRef(null)

  return useCallback((heading) => {
    if (!heading || heading === lastHeading.current) return
    if (lastHeading.current) heading.focus()
    lastHeading.current = heading
  }, [])
}

/** @param {unknown} error */
const isNotAvailable = (error) => {
  if (!error) return false
  const { status, codigo } = toApiError(error)
  return status === 404 && codigo === NOT_AVAILABLE_CODE
}

/**
 * Decide qué se muestra. El orden de las condiciones es el de la tabla "Qué vista se muestra" de
 * specs/002-shared-results-view/plan.md.
 * @param {{ token: string }} props
 */
function SharedView({ token }) {
  const [isUnavailable, setIsUnavailable] = useState(false)
  const { access, saveAccess, clearAccess, forgetAccess } = useSharedAccess(token)
  const sharedView = useSharedView({ token, access, isEnabled: !isUnavailable })
  const verifyPin = useVerifyPin()
  const headingRef = useHeadingFocus()

  // Es definitivo: se deja de consultar y se descartan las cifras y el permiso.
  const isUnavailableNow = isNotAvailable(sharedView.error) || isNotAvailable(verifyPin.error)
  if (isUnavailableNow && !isUnavailable) setIsUnavailable(true)
  useEffect(() => {
    if (isUnavailable) clearAccess()
  }, [isUnavailable, clearAccess])

  // El permiso venció, el PIN se regeneró o el link público pasó a pedir PIN.
  const requiresPin = sharedView.data?.requiresPin === true
  useEffect(() => {
    if (requiresPin) forgetAccess()
  }, [requiresPin, forgetAccess])

  if (isUnavailable) return <UnavailableNotice headingRef={headingRef} />

  // Con datos previos, una actualización fallida no los tapa. No se usa isError porque al reintentar
  // vuelve a falso, y la tarjeta desaparecería con el foco.
  if (!sharedView.data && sharedView.errorUpdateCount > 0) {
    return (
      <div role="alert" className="m-auto flex w-full justify-center">
        <StatusCard
          showLogo={false}
          headingRef={headingRef}
          title="No pudimos conectarnos"
          description="Probá de nuevo."
        >
          <Button onClick={() => sharedView.refetch()} isLoading={sharedView.isFetching}>
            Reintentar
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (requiresPin) {
    return (
      <PinForm
        headingRef={headingRef}
        affiliateName={sharedView.data.affiliate.name}
        onSubmit={async ({ pin }) => {
          const { access: newAccess } = await verifyPin.mutateAsync({ token, pin })
          // Sin permiso, el link ya no pide PIN: se consulta de nuevo.
          if (newAccess) saveAccess(newAccess)
          else sharedView.refetch()
        }}
        error={verifyPin.error ? toApiError(verifyPin.error) : undefined}
        onDismissError={verifyPin.reset}
      />
    )
  }

  if (sharedView.data) {
    return (
      <ResultsView
        results={sharedView.data.results}
        receivedAt={sharedView.dataUpdatedAt}
        headingRef={headingRef}
      />
    )
  }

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
