import { Alert } from '@/components/Alert'
import { useUpdateNotificationPreference } from '../hooks/useUpdateNotificationPreference'
import { AccountCard, CardLoadError, CardLoading } from './AccountCard'
import { NotificationSwitch } from './NotificationSwitch'

/** Los tres avisos del diseño (FR-028). */
const NOTIFICATIONS = [
  { key: 'weekly_summary', label: 'Resumen semanal de resultados', description: 'Los lunes por email.' },
  { key: 'payment_alerts', label: 'Avisos de pagos y facturas' },
  { key: 'expiring_links', label: 'Links por vencer', description: '7 días antes.' },
]

/**
 * Error que nombra el aviso que no se guardó (FR-029).
 * @param {Record<string, boolean> | undefined} change
 */
function getSaveErrorMessage(change) {
  const failed = NOTIFICATIONS.find(({ key }) => change && key in change)
  return failed ? `No pudimos guardar «${failed.label}». Probá de nuevo.` : 'No pudimos guardar tus avisos. Probá de nuevo.'
}

/**
 * "Notificaciones" para los tres roles (US5): cada interruptor se guarda al momento (FR-029).
 * @param {{
 *   affiliateId: number,
 *   preferences: import('@tanstack/react-query').UseQueryResult<import('../schemas/account.schema').NotificationPreferences>,
 * }} props
 */
export function NotificationsCard({ affiliateId, preferences }) {
  const update = useUpdateNotificationPreference(affiliateId)

  let content
  if (preferences.isPending) {
    content = <CardLoading />
  } else if (preferences.isError) {
    content = (
      <CardLoadError
        title="No pudimos cargar tus avisos"
        onRetry={() => preferences.refetch()}
        isRetrying={preferences.isFetching}
      />
    )
  } else {
    // Mientras se guarda, el interruptor muestra el valor nuevo; si falla, el que tenía (FR-029).
    const saving = update.isPending ? update.variables : {}
    content = (
      <div className="flex flex-col divide-y divide-line">
        {NOTIFICATIONS.map(({ key, label, description }) => (
          <NotificationSwitch
            key={key}
            label={label}
            description={description}
            isOn={saving[key] ?? preferences.data[key]}
            isDisabled={update.isPending}
            onChange={(isOn) => update.mutate({ [key]: isOn })}
          />
        ))}
      </div>
    )
  }

  return (
    <AccountCard titleId="notifications-title" title="Notificaciones">
      {update.isError && <Alert>{getSaveErrorMessage(update.variables)}</Alert>}
      {content}
    </AccountCard>
  )
}
