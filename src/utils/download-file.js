/**
 * Guarda en el equipo un archivo ya descargado, con el nombre indicado (spec 004 D6). Lo usan las
 * descargas de QR e historias, y servirá para las facturas de Pagos.
 * @param {Blob} blob
 * @param {string} fileName
 */
export function saveFile(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.hidden = true
  document.body.append(link)
  link.click()
  link.remove()
  // Algunos navegadores leen la dirección después del clic: se libera un poco más tarde.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
