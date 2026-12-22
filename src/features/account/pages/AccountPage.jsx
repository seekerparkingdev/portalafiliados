import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router'
import { Alert } from '@/components/Alert'
import { CompanyCard } from '../components/CompanyCard'
import { NotificationsCard } from '../components/NotificationsCard'
import { TeamCard } from '../components/TeamCard'
import { useCompany } from '../hooks/useCompany'
import { useNotificationPreferences } from '../hooks/useNotificationPreferences'
import { useTeam } from '../hooks/useTeam'

/** De menos a más permisos. */
const ROLE_RANK = { read: 0, finance: 1, admin: 2 }

/**
 * Cuenta y equipo (4.8): los datos de la empresa, el equipo (solo Admin) y los avisos. Qué se muestra y
 * dónde: tablas "Qué se muestra" y "Ubicación" del plan.
 */
export default function AccountPage() {
  const { id: affiliateId } = useOutletContext().affiliate
  // Al cambiar de afiliado, la página se vuelve a crear: nada del anterior queda a la vista.
  return <Account key={affiliateId} />
}

function Account() {
  const { affiliate, country, sections, role, user, sees_billing_data: canManageCompany } = useOutletContext()
  const { id: affiliateId, name: affiliateName } = affiliate
  const location = useLocation()
  const navigate = useNavigate()
  // "Guardamos tus datos" se muestra una sola vez: se toma al entrar y se borra del historial, para que no
  // vuelva al recargar ni al volver atrás (FR-011).
  const [hasSaved] = useState(() => Boolean(location.state?.payoutDataSaved))
  useEffect(() => {
    if (location.state?.payoutDataSaved) navigate(location.pathname, { replace: true, state: null })
  }, [location.state, location.pathname, navigate])
  // Si Seeker rechaza una acción por permiso, el aviso queda a la vista aunque cambie lo que se muestra;
  // se va si la persona recupera permisos (caso límite "Rol cambiado").
  const [hasLostPermission, setHasLostPermission] = useState(false)
  const isAdmin = role === 'admin'
  const [previousRole, setPreviousRole] = useState(role)
  if (previousRole !== role) {
    setPreviousRole(role)
    if (ROLE_RANK[role] > ROLE_RANK[previousRole]) setHasLostPermission(false)
  }
  const handlePermissionLost = () => setHasLostPermission(true)
  const showsCompany = sections.payments
  // Finanzas y Lectura nunca piden el equipo (FR-002).
  const company = useCompany(affiliateId, showsCompany)
  const team = useTeam(affiliateId, user.id, isAdmin)
  const preferences = useNotificationPreferences(affiliateId)

  const companyCard = showsCompany && (
    <CompanyCard
      affiliateId={affiliateId}
      company={company}
      country={country}
      canManage={canManageCompany}
      hasSaved={hasSaved}
      onPermissionLost={handlePermissionLost}
    />
  )
  const notificationsCard = <NotificationsCard affiliateId={affiliateId} preferences={preferences} />
  // El elemento principal (2/3) es el equipo; sin él, los datos de la empresa; sin ninguno, los avisos (FR-004).
  const main = isAdmin ? (
    <TeamCard
      affiliateId={affiliateId}
      affiliateName={affiliateName}
      team={team}
      onPermissionLost={handlePermissionLost}
    />
  ) : (
    companyCard || notificationsCard
  )
  const side = isAdmin
    ? [
        ['company', companyCard],
        ['notifications', notificationsCard],
      ]
    : [['notifications', companyCard && notificationsCard]]

  return (
    <div className="flex flex-1 flex-col gap-5">
      <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Cuenta y equipo</h1>
      {hasLostPermission && <Alert>No tenés permiso para hacer esto.</Alert>}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">{main}</div>
        {side.some(([, card]) => card) && (
          <div className="flex min-w-0 flex-col gap-5">
            {side.map(([key, card]) => card && <div key={key}>{card}</div>)}
          </div>
        )}
      </div>
    </div>
  )
}
