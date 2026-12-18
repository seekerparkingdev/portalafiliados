import { formatMoney, formatMoneyShort } from '@/utils/results-format'

/**
 * Monto abreviado desde un millón ("$1.68M"), con el completo al pasar el mouse y para lectores de
 * pantalla. Lo usan Resumen de eventos (spec 005 D10) y Ventas (spec 006).
 * @param {{ amount: number, country: 'mx' | 'ar', currency: string }} props
 */
export function ShortMoney({ amount, country, currency }) {
  const full = formatMoney(amount, { country, currency })
  const short = formatMoneyShort(amount, { country, currency })
  if (short === full) return full

  return (
    <span title={full}>
      <span aria-hidden="true">{short}</span>
      <span className="sr-only">{full}</span>
    </span>
  )
}
