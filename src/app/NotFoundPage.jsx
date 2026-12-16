import { Link } from 'react-router'
import { Button } from '@/components/Button'
import { StatusCard } from '@/components/StatusCard'
import { CenteredLayout } from '@/layouts/CenteredLayout'

export default function NotFoundPage() {
  return (
    <CenteredLayout>
      <StatusCard
        title="No encontramos esta página"
        description="Puede que el enlace esté incompleto o que la página ya no exista."
      >
        <Button as={Link} to="/">
          Ir al inicio
        </Button>
      </StatusCard>
    </CenteredLayout>
  )
}
