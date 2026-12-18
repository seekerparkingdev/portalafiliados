import { useId } from 'react'

/**
 * Aviso de cuenta en pausa (FR-026).
 * @param {{ showsPayments: boolean, showsLinkCommission: boolean }} props `showsPayments`: ve "Tus
 * pagos". `showsLinkCommission`: comparte links y ve su comisión.
 */
export function PausedNotice({ showsPayments, showsLinkCommission }) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-1 rounded-card border border-warning-line bg-warning-bg px-4 py-3 text-warning"
    >
      <h2 id={titleId} className="text-15 font-bold">
        Tu cuenta está en pausa
      </h2>
      <p className="text-sm">
        Podés ver tu historial{showsPayments && ' y cobrar lo pendiente'}.
        {showsLinkCommission && ' Tus links no generan comisiones nuevas.'}
      </p>
    </section>
  )
}
