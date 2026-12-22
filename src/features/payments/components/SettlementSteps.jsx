const STEPS_WITH_INVOICE = ['Liquidado', 'Subí la factura', 'Revisión de Seeker', 'Pagado']
const STEPS_WITHOUT_INVOICE = ['Liquidado', 'Pagado']

/** Paso actual por estado; con `paid`, todos completos. */
const CURRENT_WITH_INVOICE = { awaiting_invoice: 1, rejected: 1, in_review: 2, ready: 3, paid: 4 }
const CURRENT_WITHOUT_INVOICE = { ready: 1, paid: 2 }

const BAR = {
  done: 'bg-brand',
  current: 'bg-chart-registrations',
  pending: 'bg-step-idle',
}

/**
 * Avance de la liquidación: "Liquidado → Subí la factura → Revisión de Seeker → Pagado" o, sin factura
 * obligatoria, "Liquidado → Pagado". No se muestra con `accumulated` (FR-006, FR-031).
 * @param {{ status: import('../schemas/settlements.schema').SettlementStatus, requiresInvoice: boolean }} props
 */
export function SettlementSteps({ status, requiresInvoice }) {
  if (status === 'accumulated') return null
  const steps = requiresInvoice ? STEPS_WITH_INVOICE : STEPS_WITHOUT_INVOICE
  const currentIndex = (requiresInvoice ? CURRENT_WITH_INVOICE : CURRENT_WITHOUT_INVOICE)[status] ?? 0

  return (
    <ol aria-label="Avance de la liquidación" className="flex gap-2">
      {steps.map((label, index) => {
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'pending'
        return (
          <li
            key={label}
            aria-current={state === 'current' ? 'step' : undefined}
            className="flex min-w-0 flex-1 flex-col gap-2"
          >
            <span aria-hidden="true" className={`h-1.5 rounded-full ${BAR[state]}`} />
            <span
              className={`text-xs leading-tight ${state === 'pending' ? 'text-ink-muted' : 'font-semibold text-ink'}`}
            >
              {label}
              {state === 'done' && <span className="sr-only"> (listo)</span>}
              {state === 'current' && <span className="sr-only"> (paso actual)</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
