import { StatusCard } from '@/components/StatusCard'

/**
 * Aviso único para links vencidos, revocados, reemplazados o inexistentes: no dice el motivo ni de
 * qué afiliado era.
 * @param {{ headingRef?: import('react').Ref<HTMLHeadingElement> }} props
 */
export function UnavailableNotice({ headingRef }) {
  return (
    <div className="m-auto flex w-full justify-center">
      <StatusCard
        showLogo={false}
        headingRef={headingRef}
        title="Este link ya no está disponible"
        description="Pedile a quien te lo compartió uno nuevo."
      />
    </div>
  )
}
