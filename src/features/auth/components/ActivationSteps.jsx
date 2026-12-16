/**
 * Indicador de progreso de la activación.
 * @param {{ steps: { id: string, label: string }[], currentId: string }} props
 */
export function ActivationSteps({ steps, currentId }) {
  const currentIndex = steps.findIndex(({ id }) => id === currentId)

  return (
    <ol aria-label="Pasos de la activación" className="flex gap-2.5">
      {steps.map(({ id, label }, index) => (
        <li
          key={id}
          aria-current={id === currentId ? 'step' : undefined}
          className={`flex flex-1 flex-col gap-2 text-13 leading-tight font-bold ${id === currentId ? 'text-ink' : 'text-ink-muted'}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 rounded-full ${index <= currentIndex ? 'bg-action' : 'bg-step-idle'}`}
          />
          {index + 1}. {label}
        </li>
      ))}
    </ol>
  )
}
