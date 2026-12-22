# Contrato: API de Mis links

**Estado**: contrato real del backend (rama `feature-portal-afiliados`), con los ajustes del 2026-12-22 (su Phase 19). Fuente: `specs/001-portal-afiliado/contracts/portal-api.md` de `backoffice-backend`. Datos en [data-model.md](../data-model.md).

Toda respuesta JSON viene como `{ status, data, codigo }`.

## Operaciones

| Operación | Método y ruta | Envía | Recibe (`data`) |
|-----------|---------------|-------|-----------------|
| Links | `GET /portal-afiliados/{id}/links` | | Lista de `AffiliateLink`, ya ordenada (FR-008) |
| QR | `GET /portal-afiliados/{id}/links/{id_link}/qr` | `format`: `png` \| `svg` | Archivo |
| Historia | `GET /portal-afiliados/{id}/links/{id_link}/historia` | | PNG de 1080 × 1920 px |

## Qué hace la pantalla con cada error

| Error | Dónde | Qué ve la persona |
|-------|-------|-------------------|
| 403 `19028` (sin acceso) o `19029` (sección apagada) | Lista | Se vuelve a consultar la configuración; `AffiliateAccessGate` resuelve |
| Conexión u otro | Lista | "No pudimos cargar tus links", con "Reintentar" |
| 409 (vencido, pausado, cancelado o afiliado en pausa; `codigo` 19031) o 404 (ya no existe) | QR o historia | "Este link ya no está disponible para compartir." y se vuelve a consultar la lista |
| 403 | QR o historia | El aviso de descarga fallida y se vuelve a consultar la configuración |
| Conexión u otro | QR o historia | "No pudimos descargar el QR." o "No pudimos generar la historia.", con "Probá de nuevo." |

En las descargas el error llega como archivo, sin `codigo` legible: se decide por el estado HTTP.

## Notas

- `is_main` marca el link principal, el mismo de Mi panel. Como mucho uno, y puede no haber ninguno.
- `discount` llega en `null` si el link no se puede compartir, y en ese caso `share_message` tampoco lo nombra.
- La respuesta no trae la hora de las cifras: "actualizado hace…" cuenta desde que llegaron (spec 003, D11).
- Sin acortador, `url` es la dirección completa del sitio con `afi` y `afi_link`. Cuando exista, cambia solo el valor.
