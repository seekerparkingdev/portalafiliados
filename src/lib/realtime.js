import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'

/**
 * Escucha los avisos en tiempo real de un usuario (Reverb: canal privado `usuarios.{id}`, evento
 * `notificacion`). El canal trae avisos de todo el sistema: cada feature valida el suyo e ignora el resto.
 * Las librerías se descargan recién acá para no sumar peso a la carga (spec 004, D16).
 * @param {{
 *   userId: number,
 *   signal: AbortSignal,
 *   onSubscribed: () => void,
 *   onNotification: (notification: unknown) => void,
 *   onError: (error: unknown) => void,
 * }} options `signal` cierra la conexión. `onSubscribed` se llama también al reconectar: lo que se avisó
 * mientras tanto se perdió.
 */
export async function listenToNotifications({ userId, signal, onSubscribed, onNotification, onError }) {
  try {
    if (!env.reverbKey) throw new Error('Falta VITE_REVERB_APP_KEY')

    const [{ default: Echo }, { default: Pusher }] = await Promise.all([import('laravel-echo'), import('pusher-js')])
    if (signal.aborted) return

    // Reverb está en el mismo dominio que la API, en /app.
    const { protocol, hostname, port } = new URL(env.apiUrl, window.location.origin)
    const isSecure = protocol === 'https:'
    const echo = new Echo({
      broadcaster: 'reverb',
      Pusher,
      key: env.reverbKey,
      wsHost: hostname,
      wsPort: Number(port) || 80,
      wssPort: Number(port) || 443,
      forceTLS: isSecure,
      enabledTransports: ['ws', 'wss'],
      channelAuthorization: {
        customHandler: ({ socketId, channelName }, callback) => {
          apiClient
            .post('/broadcasting/auth', { socket_id: socketId, channel_name: channelName })
            .then(({ data }) => callback(null, data))
            .catch((error) => callback(error, null))
        },
      },
    })
    signal.addEventListener('abort', () => echo.disconnect(), { once: true })

    // El punto inicial es de Echo: el evento tiene nombre propio, sin el namespace de Laravel.
    echo
      .private(`usuarios.${userId}`)
      .subscribed(onSubscribed)
      .error(onError)
      .listen('.notificacion', onNotification)
  } catch (error) {
    onError(error)
  }
}
