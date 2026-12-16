// VITE_USE_MOCKS no se expone aquí: cada archivo de api/ lo compara directamente
// para que los mocks no entren en la versión final.
export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? '',
  /** País de esta publicación; vite.config.js comprueba que sea válido. */
  country: import.meta.env.VITE_COUNTRY || 'mx',
}
