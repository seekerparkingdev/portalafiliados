# Contrato: API de Mis links

**Estado**: contrato real del backend (rama `feature-portal-afiliados`), con los ajustes del 2026-12-22 (sus Phases 19 y 27). Fuente: `specs/001-portal-afiliado/contracts/portal-api.md` de `backoffice-backend`. Datos en [data-model.md](../data-model.md).

Toda respuesta JSON viene como `{ status, data, codigo }`.

## Operaciones

| Operación | Método y ruta | Envía | Recibe (`data`) |
|-----------|---------------|-------|-----------------|
| Links | `GET /portal-afiliados/{id}/links` | | Lista de `AffiliateLink`, ya ordenada (FR-008) |
| QR | `GET /portal-afiliados/{id}/links/{id_link}/qr` | `format`: `png` \| `svg` | Archivo |
| Historia | `GET /portal-afiliados/{id}/links/{id_link}/historia` | | 200: PNG de 1080 × 1920 px. 202: se está generando |

## Historia en segundo plano

La primera vez, o si cambió su contenido (nombre, fecha, imagen, descuento, link o plantilla), `historia` responde 202 con `{ status, data: "<texto>", codigo: null }`. Como se pide con `responseType: 'blob'`, primero se mira el estado HTTP. Pedirla de nuevo mientras se genera responde otra vez 202, sin generarla dos veces.

El aviso llega por Reverb: canal privado `usuarios.{id del usuario}`, evento `notificacion`, `{ tipo, titulo, mensaje, nivel, datos, fecha }`.

| `tipo` | `datos` | Qué hace el portal |
|--------|---------|--------------------|
| `portal_story.completed` | `id_afiliado`, `id_link`, `nombre_archivo`, `descarga` | Vuelve a pedir `historia` y guarda el PNG |
| `portal_story.failed` | `id_afiliado`, `id_link` | Aviso de falla y vuelve a consultar la lista: el link pudo dejar de estar disponible |

El mismo canal trae otros avisos (p. ej. las exportaciones): se ignoran.

- **Conexión**: WebSocket al mismo dominio de la API, en `/app` (`wss` si la API es `https`), con la clave pública `REVERB_APP_KEY` del backend en `VITE_REVERB_APP_KEY`.
- **Permiso del canal**: `POST /broadcasting/auth` con `socket_id` y `channel_name` y el token de la sesión.

## Qué hace la pantalla con cada error

| Error | Dónde | Qué ve la persona |
|-------|-------|-------------------|
| 403 `19028` (sin acceso) o `19029` (sección apagada) | Lista | Se vuelve a consultar la configuración; `AffiliateAccessGate` resuelve |
| Conexión u otro | Lista | "No pudimos cargar tus links", con "Reintentar" |
| 409 (vencido, pausado, cancelado o afiliado en pausa; `codigo` 19031) o 404 (ya no existe) | QR o historia | "Este link ya no está disponible para compartir." y se vuelve a consultar la lista |
| 403 | QR o historia | El aviso de descarga fallida y se vuelve a consultar la configuración |
| `portal_story.failed`, sin aviso en 2 minutos o sin conexión con Reverb | Historia | "No pudimos generar la historia. Probá de nuevo." |
| Conexión u otro | QR o historia | "No pudimos descargar el QR." o "No pudimos generar la historia.", con "Probá de nuevo." |

En las descargas el error llega como archivo, sin `codigo` legible: se decide por el estado HTTP.

## Notas

- `is_main` marca el link principal, el mismo de Mi panel. Como mucho uno, y puede no haber ninguno.
- `discount` llega en `null` si el link no se puede compartir, y en ese caso `share_message` tampoco lo nombra.
- La respuesta no trae la hora de las cifras: "actualizado hace…" cuenta desde que llegaron (spec 003, D11).
- Sin acortador, `url` es la dirección completa del sitio con `afi` y `afi_link`. Cuando exista, cambia solo el valor.
