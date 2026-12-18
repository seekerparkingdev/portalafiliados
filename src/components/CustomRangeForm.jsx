import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/Button'
import { TextField } from '@/components/TextField'
import { createCustomRangeSchema } from '@/utils/period'

/**
 * Rango de "Personalizado" de Mi panel (spec 003 A3, FR-010) y Ventas (spec 006). Los resultados
 * cambian recién al aplicar.
 * @param {{
 *   today: string,
 *   defaultValues: import('@/utils/period').CustomRange,
 *   onApply: (range: import('@/utils/period').CustomRange) => void,
 * }} props `today` es AAAA-MM-DD en la zona horaria del país.
 */
export function CustomRangeForm({ today, defaultValues, onApply }) {
  const schema = useMemo(() => createCustomRangeSchema(today), [today])
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues })

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onApply)}
      aria-label="Período personalizado"
      className="flex flex-wrap items-start gap-3"
    >
      <div className="min-w-0 flex-1 basis-36 sm:max-w-48 sm:flex-none sm:basis-48">
        <TextField type="date" label="Desde" max={today} error={errors.dateFrom?.message} {...register('dateFrom')} />
      </div>
      <div className="min-w-0 flex-1 basis-36 sm:max-w-48 sm:flex-none sm:basis-48">
        <TextField type="date" label="Hasta" max={today} error={errors.dateTo?.message} {...register('dateTo')} />
      </div>
      {/* Alineado con los campos: la etiqueta ocupa el mismo alto arriba. */}
      <Button type="submit" className="max-sm:w-full sm:mt-5.5">
        Aplicar
      </Button>
    </form>
  )
}
