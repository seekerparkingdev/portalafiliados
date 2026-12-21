import { useState } from 'react'
import { useLocation, useOutletContext } from 'react-router'
import { Alert } from '@/components/Alert'
import { CompanyCard } from '../components/CompanyCard'
import { NotificationsCard } from '../components/NotificationsCard'
import { TeamCard } from '../components/TeamCard'
import { useCompany } from '../hooks/useCompany'
import { useNotificationPreferences } from '../hooks/useNotificationPreferences'
import { useTeam } from '../hooks/useTeam'

/**
 * Cuenta y equipo (4.8): los datos de la empresa, el equipo (solo Admin) y los avisos. Qué se muestra y
 * dónde: tablas "Qué se muestra" y "Ubicación" del plan.
 */
export default function AccountPage() {
  const { affiliateId } = useOutletContext()
  // Al cambiar de afiliado, la página se vuelve a crear: nada del anterior queda a la vista.
  return <Account key={affiliateId} />
}

function Account() {
  const { affiliateId, affiliateName, country, sections, role } = useOutletContext()
  const location = useLocation()
  // Si Seeker rechaza una acción por permiso, el aviso queda a la vista aunque cambie lo que se muestra.
  const [hasLostPermission, setHasLostPermission] = useState(false)
  const isAdmin = role === 'admin'
  const showsCompany = sections.payments
  // Finanzas y Lectura nunca piden el equipo (FR-002).
  const company = useCompany(affiliateId, showsCompany)
  const team = useTeam(affiliateId, isAdmin)
  const preferences = useNotificationPreferences(affiliateId)

  const companyCard = showsCompany && (
    <CompanyCard
      company={company}
      country={country}
      canManage={role === 'admin' || role === 'finance'}
      hasSaved={Boolean(location.state?.payoutDataSaved)}
    />
  )
  const notificationsCard = <NotificationsCard affiliateId={affiliateId} preferences={preferences} />
  // El elemento principal (2/3) es el equipo; sin él, los datos de la empresa; sin ninguno, los avisos (FR-004).
  const main = isAdmin ? (
    <TeamCard
      affiliateId={affiliateId}
      affiliateName={affiliateName}
      team={team}
      onPermissionLost={() => setHasLostPermission(true)}
    />
  ) : (
    companyCard || notificationsCard
  )
  const side = isAdmin ? [companyCard, notificationsCard] : [companyCard && notificationsCard]

  return (
    <div className="flex flex-1 flex-col gap-5">
      <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Cuenta y equipo</h1>
      {hasLostPermission && <Alert>No tenés permiso para hacer esto.</Alert>}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">{main}</div>
        {side.some(Boolean) && (
          <div className="flex min-w-0 flex-col gap-5">
            {side.map((card, index) => card && <div key={index}>{card}</div>)}
          </div>
        )}
      </div>
    </div>
  )
}
