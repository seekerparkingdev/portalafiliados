import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveFile } from '@/utils/download-file'
import { normalizeText } from '@/utils/normalize-text'
import { getLinkFile } from '../api/links.api'
import { getAffiliateLinksKey } from './useAffiliateLinks'

const FILE_NAMES = {
  'qr-png': (name) => `qr-${name}.png`,
  'qr-svg': (name) => `qr-${name}.svg`,
  story: (name) => `historia-${name}.png`,
}

/**
 * "Vibra Liverpool Fest" con id 31 → "vibra-liverpool-fest-31". El id distingue links con el mismo nombre.
 * @param {string} linkName
 * @param {number} linkId
 */
const getFileName = (linkName, linkId) =>
  [...normalizeText(linkName).split(/[^a-z0-9]+/), linkId].filter(Boolean).join('-')

/**
 * El link dejó de estar disponible mientras la página estaba abierta: 409 si venció, se pausó o se canceló
 * su evento (o se pausó el afiliado), 404 si ya no existe. El cuerpo del error llega como archivo y no se lee.
 * @param {unknown} error
 */
export const isLinkUnavailable = (error) => error?.status === 409 || error?.status === 404

/**
 * Descarga el QR o la historia de un link y lo guarda con un nombre que lo identifica (D6, FR-015,
 * FR-019). Si el link ya no se puede compartir, vuelve a consultar la lista para mostrar su estado; si se
 * perdió el acceso o la sección, la configuración.
 * @param {number} affiliateId
 */
export function useDownloadLinkFile(affiliateId) {
  const queryClient = useQueryClient()

  return useMutation({
    /** @param {{ linkId: number, linkName: string, file: import('../schemas/links.schema').LinkFile }} request */
    mutationFn: async ({ linkId, linkName, file }) => {
      const blob = await getLinkFile({ affiliateId, linkId, file })
      saveFile(blob, FILE_NAMES[file](getFileName(linkName, linkId)))
    },
    onError: (error) => {
      if (isLinkUnavailable(error)) queryClient.invalidateQueries({ queryKey: getAffiliateLinksKey(affiliateId) })
      if (error?.status === 403) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
    },
  })
}
