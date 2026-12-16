import { useEffect, useRef } from 'react'
import { Alert } from '@/components/Alert'

/** Reemplaza al botón de pedir otra invitación, así que recibe el foco para no perderlo. */
export function RenewalConfirmation() {
  const container = useRef(null)

  useEffect(() => {
    container.current?.focus()
  }, [])

  return (
    <div ref={container} tabIndex={-1} className="w-full outline-none">
      <Alert variant="success">Listo. Te enviamos una nueva invitación por email.</Alert>
    </div>
  )
}
