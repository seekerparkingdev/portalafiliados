/**
 * Condición frente al IVA en Argentina. Los códigos son una propuesta, a confirmar con el backend.
 * @type {{ code: string, name: string }[]}
 */
export const VAT_CONDITIONS = [
  { code: 'registered', name: 'Responsable inscripto' },
  { code: 'monotributo', name: 'Monotributo' },
  { code: 'exempt', name: 'Exento' },
]
