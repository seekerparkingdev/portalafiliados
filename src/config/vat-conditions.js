/**
 * Condición frente al IVA en Argentina, con los códigos del backend (`config/afiliados.php`, `condiciones_iva.AR`).
 * @type {{ code: string, name: string }[]}
 */
export const VAT_CONDITIONS = [
  { code: 'registered', name: 'Responsable inscripto' },
  { code: 'monotax', name: 'Monotributo' },
  { code: 'exempt', name: 'Exento' },
  { code: 'final_consumer', name: 'Consumidor final' },
]
