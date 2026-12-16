import { StatusCard } from '@/components/StatusCard'

/**
 * Aviso provisional para pantallas que esperan su diseño. Cuando llega, se reemplaza.
 * @param {{ title?: string, description?: string, children?: import('react').ReactNode }} props
 */
export function PendingDesignNotice({
  title = 'Estamos preparando esta pantalla',
  description = 'Todavía no está disponible.',
  children,
}) {
  return (
    <StatusCard title={title} description={description}>
      {children}
    </StatusCard>
  )
}
