# Contrato propuesto: API de Mis links

**Estado**: propuesta del frontend para construir los mocks. **No está acordada.** Se ajusta junto con las specs 001 a 003 cuando el backend cierre. El documento funcional (`Seeker_V2_Afiliados_v3.md`) nombra la historia como `GET /api/partners/links/:id/story.png`.

Los datos están definidos en [data-model.md](../data-model.md) y el formato de error es el de la spec 001.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Links | `GET /affiliates/:id/links` | | `AffiliateLinks` | `AFFILIATE_FORBIDDEN` (403), `SECTION_DISABLED` (403) |
| QR | `GET /affiliates/:id/links/:linkId/qr` | `format`: `png` \| `svg` | Archivo | `SECTION_DISABLED` (403), `NOT_FOUND` (404), `LINK_UNAVAILABLE` (410, vencido o pausado) |
| Historia | `GET /affiliates/:id/links/:linkId/story.png` | | Archivo PNG de 1080 × 1920 px | `SECTION_DISABLED` (403), `NOT_FOUND` (404), `LINK_UNAVAILABLE` (410), `STORY_FAILED` (500) |

Reglas:

- Si el afiliado no comparte links o la sección está apagada, nada responde con datos: `SECTION_DISABLED` (FR-027).
- Con el afiliado en pausa, la lista responde con las cifras y sin descuentos; QR e historia responden `LINK_UNAVAILABLE`.
- La lista ya viene ordenada (FR-008) y recortada al afiliado.
- `attribution` llega para todos los afiliados, vean o no su comisión (FR-029).

## Qué hace la pantalla con cada error

| Error | Dónde | Qué ve la persona |
|-------|-------|-------------------|
| `SECTION_DISABLED` | Lista | Se vuelve a consultar la configuración; `AffiliateAccessGate` lleva a `/panel` |
| `AFFILIATE_FORBIDDEN` | Lista | Como en la spec 003: se vuelve a consultar la persona |
| Conexión u otro | Lista | "No pudimos cargar tus links", con "Reintentar" |
| `LINK_UNAVAILABLE` | QR o historia | "Este link ya no está disponible para compartir." y se vuelve a consultar la lista para mostrar su estado |
| `STORY_FAILED`, conexión u otro | QR o historia | "No pudimos descargar el QR." o "No pudimos generar la historia.", con "Probá de nuevo." |

## Pedidos al backend

1. La lista con todos los campos de `AffiliateLink`, incluidos `status`, `attribution`, `registrations` y `shareMessage`.
2. `status` calculado en el servidor, con "vence pronto" a 7 días o menos.
3. El QR en PNG y SVG, y la historia generada con la plantilla fija (contenido en FR-019 de la spec). Para el link principal, sin venue ni fecha: el nombre del afiliado y "Todos tus venues" (a confirmar).
4. Errores 403 con la sección apagada y 410 con el link vencido o pausado, con un código que permita distinguirlos.
5. `updatedAt` de las cifras.

## Equivalencia con el backend

Se completa cuando el backend publique el contrato de Mis links.
