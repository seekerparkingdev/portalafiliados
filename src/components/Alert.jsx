const VARIANTS = {
  error: { role: 'alert', classes: 'border-danger-line bg-danger-bg text-danger' },
  warning: { role: 'status', classes: 'border-warning-line bg-warning-bg text-warning' },
  success: { role: 'status', classes: 'border-dropzone-line bg-dropzone text-brand' },
}

/** @param {{ variant?: 'error' | 'warning' | 'success', children: import('react').ReactNode }} props */
export function Alert({ variant = 'error', children }) {
  const { role, classes } = VARIANTS[variant]

  return (
    <div role={role} className={`rounded-button border px-4 py-3 text-sm wrap-anywhere ${classes}`}>
      {children}
    </div>
  )
}
