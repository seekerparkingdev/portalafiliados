/**
 * Regímenes fiscales de México que acepta el backend (`config/afiliados.php`, `condiciones_iva.MX`), con sus nombres.
 * @type {{ code: string, name: string }[]}
 */
export const TAX_REGIMES = [
  { code: '601', name: 'General de Ley Personas Morales' },
  { code: '603', name: 'Personas Morales con Fines no Lucrativos' },
  { code: '605', name: 'Sueldos y Salarios e Ingresos Asimilados a Salarios' },
  { code: '606', name: 'Arrendamiento' },
  { code: '612', name: 'Personas Físicas con Actividades Empresariales y Profesionales' },
  { code: '616', name: 'Sin obligaciones fiscales' },
  { code: '621', name: 'Incorporación Fiscal' },
  { code: '625', name: 'Actividades Empresariales a través de Plataformas Tecnológicas' },
  { code: '626', name: 'Régimen Simplificado de Confianza' },
]
