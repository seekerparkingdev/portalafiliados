import { useEffect, useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api-error'
import { listenToNotifications } from '@/lib/realtime'
import { saveFile } from '@/utils/download-file'
import { normalizeText } from '@/utils/normalize-text'
import { getLinkFile } from '../api/links.api'
import { storyNotificationSchema } from '../schemas/links.schema'
import { getAffiliateLinksKey } from './useAffiliateLinks'

const MAX_STORY_WAIT_MS = 2 * 60_000
const STORY_FAILED = 'STORY_FAILED'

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
 * Espera la historia que el servidor genera aparte y la descarga (D16).
 * @param {{ affiliateId: number, linkId: number, userId: number, signal: AbortSignal }} request
 * @returns {Promise<Blob | null>} `null` si se dejó de esperar.
 */
async function waitForStory({ affiliateId, linkId, userId, signal }) {
  if (signal.aborted) return null
  const connection = new AbortController()
  let timeoutId

  try {
    return await new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => resolve(null), { once: true })
      timeoutId = setTimeout(() => reject(new Error('La historia tardó demasiado')), MAX_STORY_WAIT_MS)

      const download = () =>
        getLinkFile({ affiliateId, linkId, file: 'story' }).then((file) => file && resolve(file), reject)

      listenToNotifications({
        userId,
        signal: connection.signal,
        // Pudo terminar antes de empezar a escuchar.
        onSubscribed: download,
        onNotification: (notification) => {
          const { success, data } = storyNotificationSchema.safeParse(notification)
          if (!success || data.datos.id_afiliado !== affiliateId || data.datos.id_link !== linkId) return
          if (data.tipo === 'portal_story.completed') download()
          else reject(new ApiError({ code: STORY_FAILED }))
        },
        onError: reject,
      })
    })
  } finally {
    clearTimeout(timeoutId)
    connection.abort()
  }
}

/**
 * Descarga el QR o la historia de un link y lo guarda con un nombre que lo identifica (D6, FR-015,
 * FR-019). Si el link ya no se puede compartir, vuelve a consultar la lista para mostrar su estado; si se
 * perdió el acceso o la sección, la configuración. La historia puede tardar: se espera hasta que esté
 * lista, salvo que se salga de la página.
 * @param {number} affiliateId
 * @param {number} userId A quién le llega el aviso de la historia.
 */
export function useDownloadLinkFile(affiliateId, userId) {
  const queryClient = useQueryClient()
  const controllerRef = useRef(/** @type {AbortController | null} */ (null))
  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    return () => controller.abort()
  }, [])

  return useMutation({
    /** @param {{ linkId: number, linkName: string, file: import('../schemas/links.schema').LinkFile }} request */
    mutationFn: async ({ linkId, linkName, file }) => {
      const { signal } = controllerRef.current
      const blob =
        (await getLinkFile({ affiliateId, linkId, file })) ??
        (await waitForStory({ affiliateId, linkId, userId, signal }))
      if (!blob) return
      saveFile(blob, FILE_NAMES[file](getFileName(linkName, linkId)))
    },
    onError: (error) => {
      // Si falló la historia, el link pudo dejar de estar disponible mientras se generaba.
      if (isLinkUnavailable(error) || error?.code === STORY_FAILED)
        queryClient.invalidateQueries({ queryKey: getAffiliateLinksKey(affiliateId) })
      if (error?.status === 403) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
    },
  })
}
