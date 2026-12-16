const VARIANTS = {
  primary: 'border-action bg-action text-white hover:border-action-hover hover:bg-action-hover',
  secondary: 'border-secondary-line bg-white text-secondary hover:bg-dropzone',
}

const SIZES = {
  md: 'min-h-11 text-sm',
  lg: 'min-h-12 text-15',
}

/**
 * Botón de la app. Con `as={Link}` se comporta como enlace.
 * @param {{
 *   as?: import('react').ElementType,
 *   variant?: 'primary' | 'secondary',
 *   size?: 'md' | 'lg',
 *   isLoading?: boolean,
 *   loadingLabel?: string,
 *   className?: string,
 *   children: import('react').ReactNode,
 * } & Record<string, unknown>} props
 */
export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  loadingLabel = 'Procesando…',
  className = '',
  onClick,
  children,
  ...props
}) {
  // Se usa aria-disabled en lugar de disabled para no perder el foco del teclado.
  const handleClick = (event) => {
    if (isLoading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <Component
      {...(Component === 'button' ? { type: 'button' } : {})}
      {...props}
      onClick={handleClick}
      aria-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      className={`inline-flex items-center justify-center rounded-button border px-4 py-2 text-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action aria-disabled:cursor-progress aria-disabled:opacity-70 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    >
      {isLoading ? loadingLabel : children}
    </Component>
  )
}
