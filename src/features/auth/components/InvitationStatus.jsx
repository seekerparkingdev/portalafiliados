import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { StatusCard } from '@/components/StatusCard'
import { RenewalConfirmation } from './RenewalConfirmation'

const MESSAGES = {
  expired: {
    title: 'Esta invitación venció',
    description: 'Las invitaciones duran 7 días. Pedí una nueva y te llega por email.',
  },
  used: {
    title: 'Esta invitación ya se utilizó',
    description: 'Tu cuenta ya está activa. Ingresá con tu email y contraseña.',
  },
  invalid: {
    title: 'Este enlace no es válido',
    description: 'Revisá que esté completo, tal como te llegó por email.',
  },
}

/**
 * Explica por qué un enlace no sirve y cómo seguir. No muestra datos del afiliado ni del correo.
 * @param {{
 *   status: 'expired' | 'used' | 'invalid',
 *   onRenew: () => void,
 *   isRenewing: boolean,
 *   isRenewed: boolean,
 *   isRenewalBlocked?: boolean,
 *   renewalErrorMessage?: string,
 * }} props `isRenewalBlocked`: ya se pidió hace poco y hay que esperar (FR-021).
 */
export function InvitationStatus({ status, onRenew, isRenewing, isRenewed, isRenewalBlocked = false, renewalErrorMessage }) {
  const { title, description } = MESSAGES[status]

  if (status !== 'expired') {
    return (
      <StatusCard title={title} description={description}>
        <Button as={Link} to="/ingresar">
          Ir al ingreso
        </Button>
      </StatusCard>
    )
  }

  return (
    <StatusCard title={title} description={description}>
      {renewalErrorMessage && <Alert>{renewalErrorMessage}</Alert>}
      {isRenewed ? (
        <RenewalConfirmation />
      ) : (
        <Button onClick={onRenew} isLoading={isRenewing} isDisabled={isRenewalBlocked} loadingLabel="Pidiendo…">
          Pedir nueva invitación
        </Button>
      )}
    </StatusCard>
  )
}
