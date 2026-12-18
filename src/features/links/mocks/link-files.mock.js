// Archivos de prueba para los mocks (D7). NO son QR reales: dibujan una grilla fija con el link escrito
// debajo, para probar descargas, nombres de archivo y errores sin agregar dependencias. Los QR y las
// historias reales los genera el sistema de Seeker (FR-015, FR-019).

const MODULES = 25
const FINDER = 7
// Colores de la plantilla 4.3b. Se dibujan en un archivo, no en la pantalla: no son clases de Tailwind.
const STORY_BLUE = '#3b4a8f'
const STORY_IMAGE_BLUE = '#2c3770'
const STORY_SEAL_GREEN = '#1fd18a'
const INK = '#1a1a1a'
const WHITE = '#ffffff'
const STORY_WIDTH = 1080
const STORY_HEIGHT = 1920

/** @param {string} url */
const withoutProtocol = (url) => url.replace(/^https?:\/\//, '')

/**
 * Número estable a partir de un texto, para que cada link tenga su propia grilla.
 * @param {string} text
 */
function hash(text) {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0), 16777619)
  return value >>> 0
}

/**
 * Módulos oscuros de la grilla: los tres cuadrados de las esquinas y un relleno fijo según el link.
 * @param {string} url
 * @returns {boolean[][]}
 */
function getModules(url) {
  let seed = hash(url)
  const next = () => {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0
    return seed / 4294967296
  }
  const inFinder = (row, col, top, left) =>
    row >= top && row < top + FINDER && col >= left && col < left + FINDER
  const finderModule = (row, col, top, left) => {
    const r = row - top
    const c = col - left
    const ring = Math.min(r, c, FINDER - 1 - r, FINDER - 1 - c)
    return ring !== 1
  }
  const corners = [
    [0, 0],
    [0, MODULES - FINDER],
    [MODULES - FINDER, 0],
  ]

  return Array.from({ length: MODULES }, (_, row) =>
    Array.from({ length: MODULES }, (_, col) => {
      const corner = corners.find(([top, left]) => inFinder(row, col, top, left))
      if (corner) return finderModule(row, col, ...corner)
      // Separación blanca alrededor de los cuadrados de las esquinas.
      const nearCorner = corners.some(([top, left]) => inFinder(row, col, top - 1, left - 1) || inFinder(row, col, top + 1, left + 1))
      if (nearCorner) return false
      return next() < 0.45
    }),
  )
}

/**
 * @param {CanvasRenderingContext2D} context
 * @param {{ url: string, x: number, y: number, size: number }} options
 */
function drawQr(context, { url, x, y, size }) {
  const cell = size / MODULES
  context.fillStyle = INK
  getModules(url).forEach((row, rowIndex) =>
    row.forEach((isDark, colIndex) => {
      if (isDark) context.fillRect(x + colIndex * cell, y + rowIndex * cell, Math.ceil(cell), Math.ceil(cell))
    }),
  )
}

/**
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<Blob>}
 */
const toPngBlob = (canvas) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo crear el PNG'))), 'image/png'),
  )

/** @param {number} width @param {number} height */
function createCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, context: canvas.getContext('2d') }
}

/**
 * Divide un texto en líneas que entran en el ancho dado.
 * @param {CanvasRenderingContext2D} context
 * @param {string} text
 * @param {number} maxWidth
 */
function wrapText(context, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const candidate = line ? `${line} ${word}` : word
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * QR de prueba en SVG, con el link escrito debajo.
 * @param {string} url
 * @returns {Blob}
 */
export function createQrSvg(url) {
  const size = MODULES * 10
  const textHeight = 40
  const squares = getModules(url)
    .flatMap((row, rowIndex) =>
      row.map((isDark, colIndex) =>
        isDark ? `<rect x="${colIndex * 10 + 20}" y="${rowIndex * 10 + 20}" width="10" height="10"/>` : '',
      ),
    )
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size + 40}" height="${size + 40 + textHeight}" viewBox="0 0 ${size + 40} ${size + 40 + textHeight}">
<rect width="100%" height="100%" fill="${WHITE}"/>
<g fill="${INK}">${squares}</g>
<text x="50%" y="${size + 55}" text-anchor="middle" font-family="Inter, sans-serif" font-size="18" font-weight="700" fill="${INK}">${withoutProtocol(url)}</text>
</svg>`
  return new Blob([svg], { type: 'image/svg+xml' })
}

/**
 * QR de prueba en PNG, con el link escrito debajo.
 * @param {string} url
 * @returns {Promise<Blob>}
 */
export function createQrPng(url) {
  const size = 500
  const padding = 40
  const { canvas, context } = createCanvas(size + padding * 2, size + padding * 2 + 60)
  context.fillStyle = WHITE
  context.fillRect(0, 0, canvas.width, canvas.height)
  drawQr(context, { url, x: padding, y: padding, size })
  context.fillStyle = INK
  context.font = '700 32px Inter, sans-serif'
  context.textAlign = 'center'
  context.fillText(withoutProtocol(url), canvas.width / 2, size + padding + 60)
  return toPngBlob(canvas)
}

/**
 * Historia de prueba de 1080 × 1920 px con la plantilla 4.3b.
 * @param {{ title: string, subtitle: string, discountText?: string, url: string }} content
 * `discountText`: "10 % OFF en tu estacionamiento", solo si el link tiene descuento.
 * @returns {Promise<Blob>}
 */
export function createStoryPng({ title, subtitle, discountText, url }) {
  const { canvas, context } = createCanvas(STORY_WIDTH, STORY_HEIGHT)
  const center = STORY_WIDTH / 2
  const contentWidth = STORY_WIDTH - 240

  context.fillStyle = STORY_BLUE
  context.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  // Lugar de la imagen del evento o del venue.
  context.fillStyle = STORY_IMAGE_BLUE
  context.beginPath()
  context.roundRect(120, 180, contentWidth, 520, 40)
  context.fill()

  context.textAlign = 'center'
  context.fillStyle = WHITE
  context.font = '700 84px Inter, sans-serif'
  let y = 840
  for (const line of wrapText(context, title, contentWidth)) {
    context.fillText(line, center, y)
    y += 100
  }

  context.globalAlpha = 0.85
  context.font = '500 44px Inter, sans-serif'
  context.fillText(subtitle, center, y + 10)
  context.globalAlpha = 1
  y += 90

  if (discountText) {
    context.font = '700 44px Inter, sans-serif'
    const sealWidth = context.measureText(discountText).width + 100
    context.fillStyle = STORY_SEAL_GREEN
    context.beginPath()
    context.roundRect(center - sealWidth / 2, y, sealWidth, 100, 50)
    context.fill()
    context.fillStyle = INK
    context.fillText(discountText, center, y + 66)
    y += 150
  }

  // El recuadro blanco se ensancha si el link corto no entra.
  const qrBox = 440
  context.font = '700 36px Inter, sans-serif'
  const boxWidth = Math.max(qrBox, context.measureText(withoutProtocol(url)).width + 80)
  context.fillStyle = WHITE
  context.beginPath()
  context.roundRect(center - boxWidth / 2, y, boxWidth, qrBox + 80, 36)
  context.fill()
  drawQr(context, { url, x: center - 170, y: y + 40, size: 340 })
  context.fillStyle = INK
  context.fillText(withoutProtocol(url), center, y + qrBox + 40)

  context.fillStyle = WHITE
  context.font = '700 64px Inter, sans-serif'
  context.fillText('Seeker', center, y + qrBox + 200)

  return toPngBlob(canvas)
}
