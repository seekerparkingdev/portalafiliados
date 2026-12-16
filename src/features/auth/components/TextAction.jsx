const TONES = { action: 'text-action', muted: 'text-ink-muted' }

/**
 * Acción secundaria con aspecto de enlace. Con `as={Link}` navega.
 * @param {{
 *   as?: import('react').ElementType,
 *   tone?: 'action' | 'muted',
 *   children: import('react').ReactNode,
 * } & Record<string, unknown>} props
 */
export function TextAction({ as: Component = 'button', tone = 'action', children, ...props }) {
  return (
    <Component
      {...(Component === 'button' ? { type: 'button' } : {})}
      {...props}
      className={`cursor-pointer self-center rounded-field py-1 text-13 font-semibold ${TONES[tone]} hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action aria-disabled:cursor-progress`}
    >
      {children}
    </Component>
  )
}
