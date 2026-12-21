import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveFile } from '@/utils/download-file'
import { getLinkFile } from '../api/links.api'
import { getAffiliateLinksKey } from './useAffiliateLinks'

const FILE_NAMES = {
  'qr-png': (slug) => `qr-${slug}.png`,
  'qr-svg': (slug) => `qr-${slug}.svg`,
  story: (slug) => `historia-${slug}.png`,
}

/**
 * El link venció o se pausó (o el afiliado se pausó) mientras la página estaba abierta. Con un archivo
 * de por medio, la API real puede no traer el código en el cuerpo: alcanza con el 410.
 * @param {unknown} error
 */
export const isLinkUnavailable = (error) => error?.code === 'LINK_UNAVAILABLE' || error?.status === 410

/**
 * Descarga el QR o la historia de un link y lo guarda con un nombre que lo identifica (D6, FR-015,
 * FR-019). Si el link ya no se puede compartir, vuelve a consultar la lista para mostrar su estado.
 * @param {number} affiliateId
 */
export function useDownloadLinkFile(affiliateId) {
  const queryClient = useQueryClient()

  return useMutation({
    /** @param {{ link: import('../schemas/links.schema').AffiliateLink, file: import('../schemas/links.schema').LinkFile }} request */
    mutationFn: async ({ link, file }) => {
      const blob = await getLinkFile({ affiliateId, linkId: link.id, file })
      saveFile(blob, FILE_NAMES[file](link.slug))
    },
    onError: (error) => {
      if (isLinkUnavailable(error)) queryClient.invalidateQueries({ queryKey: getAffiliateLinksKey(affiliateId) })
    },
  })
}
