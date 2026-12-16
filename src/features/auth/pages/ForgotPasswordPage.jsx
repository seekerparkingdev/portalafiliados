import { Link } from 'react-router'
import { Button } from '@/components/Button'
import { PendingDesignNotice } from '@/components/PendingDesignNotice'
import { CenteredLayout } from '@/layouts/CenteredLayout'

// Provisional: se reemplaza cuando llegue el diseño (FR-006).
export default function ForgotPasswordPage() {
  return (
    <CenteredLayout>
      <PendingDesignNotice
        title="Recuperar contraseña"
        description="Estamos preparando esta pantalla. Todavía no está disponible."
      >
        <Button as={Link} to="/ingresar">
          Volver al ingreso
        </Button>
      </PendingDesignNotice>
    </CenteredLayout>
  )
}
