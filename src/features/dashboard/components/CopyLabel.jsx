/**
 * Texto del botón que cambia a «¡Copiado!» sin cambiar de ancho: los dos textos ocupan la misma celda y
 * el que no corresponde queda invisible (y fuera del nombre accesible).
 * @param {{ label: import('react').ReactNode, isCopied: boolean }} props
 */
export function CopyLabel({ label, isCopied }) {
  return (
    <span className="grid">
      <span className={`col-start-1 row-start-1 ${isCopied ? 'invisible' : ''}`}>{label}</span>
      <span className={`col-start-1 row-start-1 ${isCopied ? '' : 'invisible'}`}>¡Copiado!</span>
    </span>
  )
}
